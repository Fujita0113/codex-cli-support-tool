import { spawn } from "node:child_process";
import { defaultLogger, hash, sample } from "./logger.js";
import { maskArgs, normalizeRepoPath } from "./pathUtil.js";
import { findSpec, isHighRisk, validateAgainstSpec } from "./policy.js";

export type RunOptions = {
	repoRoot: string;
	cwd?: string;
	timeoutMs?: number;
	phase?: string;
	jobId?: string;
	// When true, allow commands that match high-risk patterns to pass (upper gate must have validated conditions-AND)
	allowHighRisk?: boolean;
};

export type RunResult = {
	stdout: string;
	stderr: string;
	code: number;
	durationMs: number;
};

export async function safeRun(
	cmd: string,
	args: string[],
	options: RunOptions,
): Promise<RunResult> {
	const start = Date.now();
	const repoRoot = options.repoRoot;
	const cwd = options.cwd ?? repoRoot;
	const fullTokens = [cmd, ...args];
	const full = fullTokens.join(" ");

	// High risk guard: block unless explicitly allowed by upper gate
	if (isHighRisk(cmd, full) && !options.allowHighRisk) {
		throw new Error(`High-risk command blocked by policy: ${full}`);
	}

	const spec = findSpec(cmd);
	if (!spec) throw new Error(`Command not allowed: ${cmd}`);
	const ok = validateAgainstSpec(spec, fullTokens);
	if (!ok.ok)
		throw new Error(`Command not allowed by policy: ${ok.reason ?? "unknown"}`);

	// Normalize path-like args to ensure they stay within repo
	const normalizedArgs = args.map((a) => {
		// heuristics: treat as path if it contains "/" or begins with "." and not a flag
		if (!a.startsWith("-") && (a.includes("/") || a.startsWith("."))) {
			const res = normalizeRepoPath(repoRoot, a);
			if (!res.ok || !res.path)
				throw new Error(`Path escapes repoRoot or invalid: ${a}`);
			return res.path;
		}
		return a;
	});

	const logger = defaultLogger(repoRoot);

	const result = await spawnPromise(cmd, normalizedArgs, {
		cwd,
		timeoutMs: options.timeoutMs ?? 60_000,
	});

	logger.write({
		ts: new Date().toISOString(),
		phase: options.phase,
		jobId: options.jobId,
		cmd,
		argsMasked: maskArgs(normalizedArgs),
		cwd,
		exitCode: result.code,
		durationMs: result.durationMs,
		stdoutHash: result.stdout ? hash(result.stdout) : undefined,
		stderrHash: result.stderr ? hash(result.stderr) : undefined,
		sample: { stdout: sample(result.stdout), stderr: sample(result.stderr) },
	});

	return result;
}

function spawnPromise(
	cmd: string,
	args: string[],
	opts: { cwd: string; timeoutMs: number },
): Promise<RunResult> {
	return new Promise((resolve, reject) => {
		const t0 = Date.now();
		const child = spawn(cmd, args, { cwd: opts.cwd, shell: false });
		let out = "";
		let err = "";
		let finished = false;
		const timer = setTimeout(() => {
			if (!finished) {
				finished = true;
				try {
					child.kill("SIGKILL");
				} catch {}
				reject(new Error(`Command timed out after ${opts.timeoutMs}ms`));
			}
		}, opts.timeoutMs);

		child.stdout.on("data", (d) => {
			out += String(d);
		});
		child.stderr.on("data", (d) => {
			err += String(d);
		});
		child.on("error", (e) => {
			if (finished) return;
			finished = true;
			clearTimeout(timer);
			reject(e);
		});
		child.on("close", (code) => {
			if (finished) return;
			finished = true;
			clearTimeout(timer);
			resolve({
				stdout: out,
				stderr: err,
				code: code ?? 0,
				durationMs: Date.now() - t0,
			});
		});
	});
}
