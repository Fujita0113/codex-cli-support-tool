import { describe, expect, it } from "vitest";
import { findSpec, isHighRisk, validateAgainstSpec } from "./policy.js";

describe("policy validation", () => {
	it("allows safe git subcommands and denies forbidden flags", () => {
		const spec = findSpec("git");
		if (!spec) throw new Error("spec not found");
		const ok1 = validateAgainstSpec(spec, ["git", "status"]);
		expect(ok1.ok).toBe(true);

		const ok2 = validateAgainstSpec(spec, ["git", "diff", "--", "README.md"]);
		expect(ok2.ok).toBe(true);

		const bad = validateAgainstSpec(spec, ["git", "-C", "..", "status"]);
		expect(bad.ok).toBe(false);
	});

	it("allows gh issue create but flags high-risk merge", () => {
		const spec = findSpec("gh");
		if (!spec) throw new Error("spec not found");
		const ok = validateAgainstSpec(spec, [
			"gh",
			"issue",
			"create",
			"-t",
			"x",
			"-b",
			"y",
		]);
		expect(ok.ok).toBe(true);
		expect(isHighRisk("gh", "gh pr merge")).toBe(true);
	});

	it("permits pnpm install with safe flags and denies unsafe ones", () => {
		const spec = findSpec("pnpm");
		if (!spec) throw new Error("spec not found");

		const ok = validateAgainstSpec(spec, [
			"pnpm",
			"install",
			"--frozen-lockfile",
			"--prefer-offline",
			"--ignore-scripts",
			"--store-dir",
			".pnpm-store",
		]);
		expect(ok.ok).toBe(true);

		const ok2 = validateAgainstSpec(spec, [
			"pnpm",
			"-C",
			"apps/desktop",
			"test",
		]);
		expect(ok2.ok).toBe(true);

		const bad = validateAgainstSpec(spec, ["pnpm", "install", "--unsafe-perm"]);
		expect(bad.ok).toBe(false);
	});
});
