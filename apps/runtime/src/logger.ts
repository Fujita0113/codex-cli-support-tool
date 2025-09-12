import { createHash } from "node:crypto";
import {
	appendFileSync,
	mkdirSync,
	renameSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

export type AuditEntry = {
	ts: string;
	phase?: string;
	jobId?: string;
	cmd: string;
	argsMasked: string[];
	cwd: string;
	exitCode: number;
	durationMs: number;
	stdoutHash?: string;
	stderrHash?: string;
	sample?: { stdout?: string; stderr?: string };
};

export class NdjsonLogger {
	constructor(
		private filePath: string,
		private maxBytes = 50 * 1024 * 1024,
	) {
		mkdirSync(dirname(filePath), { recursive: true });
	}

	private rotateIfNeeded() {
		try {
			const st = statSync(this.filePath);
			if (st.size >= this.maxBytes) {
				const rotated = this.filePath.replace(
					/\.ndjson$/u,
					`-${Date.now()}.ndjson`,
				);
				renameSync(this.filePath, rotated);
				writeFileSync(this.filePath, "");
			}
		} catch {
			// file may not exist yet — ignore
		}
	}

	write(entry: AuditEntry) {
		this.rotateIfNeeded();
		appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`);
	}
}

export function hash(text: string): string {
	const h = createHash("sha256");
	h.update(text);
	return h.digest("hex");
}

export function maskText(text: string): string {
	// Minimal masking for stdout/stderr samples
	const email = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/gu;
	const token = /\b(ghp|gho|ghs|ghu|github_pat|pat|token|Bearer)[^\s]+/gu;
	// redact query values: key=value or key: value
	const queryVal = /(\?|&|#|\b)([A-Za-z0-9_\-]+)=(?:[^&#\s]+)/gu;
	// Windows username in path (heuristic) and WSL home
	const winUser = /[A-Za-z]:\\Users\\[A-Za-z0-9._-]+/gu;
	const wslHome = /\b\/home\/[A-Za-z0-9._-]+\//gu;

	return text
		.replace(email, "<email>")
		.replace(token, "<secret>")
		.replace(queryVal, "$1$2=<redacted>")
		.replace(winUser, "<userpath>")
		.replace(wslHome, "/home/<user>/");
}

export function sample(text: string, max = 200): string {
	const trimmed = text.split("\n").slice(0, 3).join("\n").slice(0, max);
	return maskText(trimmed);
}

export function defaultLogger(repoRoot: string): NdjsonLogger {
	return new NdjsonLogger(join(repoRoot, ".logs", "actions.ndjson"));
}
