import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { normalizeRepoPath } from "./pathUtil.js";

describe("normalizeRepoPath", () => {
	const repo = resolve(".");

	it("allows relative file under repo", () => {
		const res = normalizeRepoPath(repo, "docs/requirements.md");
		expect(res.ok).toBe(true);
		expect(res.path).toBeTruthy();
	});

	it("blocks path escape outside repo", () => {
		const res = normalizeRepoPath(repo, "../outside.txt");
		expect(res.ok).toBe(false);
	});

	it("passes through flags", () => {
		const res = normalizeRepoPath(repo, "--flag");
		expect(res.ok).toBe(true);
		expect(res.path).toBe("--flag");
	});
});
