import { existsSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";

export function normalizeRepoPath(
	repoRoot: string,
	maybePath: string,
): { ok: boolean; path?: string } {
	// Pass through flags
	if (maybePath.startsWith("-") || maybePath.startsWith("--"))
		return { ok: true, path: maybePath };

	const rootAbs = resolve(repoRoot);
	const abs = resolve(rootAbs, maybePath);

	// Resolve symlinks if path exists
	let candidate = abs;
	try {
		if (existsSync(abs)) {
			candidate = realpathSync(abs);
		}
	} catch {
		// ignore and keep candidate as computed abs
	}

	// Within-repo check using relative path (handles Windows case-insensitive filesystems more robustly)
	const rel = relative(rootAbs, candidate);
	if (rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))) {
		return { ok: true, path: candidate };
	}
	return { ok: false };
}

export function maskArgs(args: string[]): string[] {
	// Simple PII masking: tokens that look like tokens or emails
	const email = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/u;
	const token =
		/\b(ghp|gho|ghs|ghu|github_pat|pat|token|Bearer)[:_\-A-Za-z0-9]+\b/u;
	return args.map((a) => {
		if (email.test(a)) return a.replace(email, "<email>");
		if (token.test(a)) return a.replace(token, "<secret>");
		return a;
	});
}
