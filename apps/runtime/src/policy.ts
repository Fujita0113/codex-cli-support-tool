export type CommandSpec = {
	cmd: string;
	subcommands?: RegExp[]; // Allowed subcommand patterns. Matches token[1], or token[1..2] joined by space (e.g., "issue create").
	args?: RegExp[]; // Allowed long-flag/value patterns. Applied per-token; for "--flag=value" both sides are validated (flag and value).
	denyArgs?: RegExp[]; // Explicitly denied tokens (matched per-token)
};

export type Policy = {
	allowed: CommandSpec[];
	// commands that are considered high risk and must be blocked here unless a higher gate authorizes them
	highRisk: { cmd: string; pattern: RegExp }[];
};

// Default policy derived from docs/design/security.md (safe subset)
export const defaultPolicy: Policy = {
	allowed: [
		// git: safe subset only
		{
			cmd: "git",
			subcommands: [
				/^status$/u,
				/^diff$/u,
				/^(add|restore)$/u,
				/^(checkout|switch)$/u,
				/^worktree$/u,
				/^commit$/u,
				/^pull$/u,
			],
			denyArgs: [/^-C$/u, /^--git-dir$/u, /^--work-tree$/u],
		},
		// gh: safe subset (no merge)
		{
			cmd: "gh",
			subcommands: [
				/^auth\s+(status|token)$/u,
				/^repo\s+view$/u,
				/^issue\s+(create|edit|list|view|close)$/u,
				/^pr\s+(create|view|list|comment)$/u,
				/^label\s+(list|create|edit)$/u,
			],
			denyArgs: [/^--repo(=|$)/u, /^--hostname(=|$)/u],
		},
		// pnpm: install/test/lint/build/typecheck (safe flags only)
		{
			cmd: "pnpm",
			subcommands: [
				/^install(\s|$)/u,
				/^test(\s|$)/u,
				/^lint(\s|$)/u,
				/^build(\s|$)/u,
				/^typecheck(\s|$)/u,
				/^-C\s+[^\s]+\s+(test|lint|build|typecheck)/u,
			],
			args: [
				/^--frozen-lockfile$/u,
				/^--prefer-offline$/u,
				/^--ignore-scripts$/u,
				/^--store-dir$/u,
				/^\.pnpm-store$/u,
			],
			denyArgs: [/^--filter(=|$)/u, /^-g$/u, /^--global$/u, /^--unsafe-perm$/u],
		},
	],
	highRisk: [
		{ cmd: "git", pattern: /\b(push|merge|rebase|reset|clean)\b/u },
		{ cmd: "gh", pattern: /\bpr\s+merge\b/u },
	],
};

export function isHighRisk(cmd: string, full: string): boolean {
	return defaultPolicy.highRisk.some(
		(r) => r.cmd === cmd && r.pattern.test(full),
	);
}

export function findSpec(cmd: string): CommandSpec | undefined {
	return defaultPolicy.allowed.find((s) => s.cmd === cmd);
}

export function validateAgainstSpec(
	spec: CommandSpec,
	tokens: string[],
): { ok: boolean; reason?: string } {
	// 1) Deny-list gate (per token)
	if (spec.denyArgs && spec.denyArgs.length > 0) {
		for (const t of tokens.slice(1)) {
			if (spec.denyArgs.some((re) => re.test(t))) {
				return { ok: false, reason: `Denied argument matched: ${t}` };
			}
		}
	}

	// 2) Subcommand allow gate
	if (spec.subcommands && spec.subcommands.length > 0) {
		const t1 = tokens[1] ?? "";
		const t12 = t1 && tokens[2] ? `${t1} ${tokens[2]}` : t1;
		const t123 = t12 && tokens[3] ? `${t12} ${tokens[3]}` : t12;
		const any = spec.subcommands.some(
			(re) => re.test(t1) || re.test(t12) || re.test(t123),
		);
		if (!any) return { ok: false, reason: "Subcommand not allowed by policy" };
	}

	// 3) Long-flag allowlist gate (per token)
	if (spec.args && spec.args.length > 0) {
		for (let i = 1; i < tokens.length; i++) {
			const t = tokens[i];
			if (t.startsWith("--")) {
				// Support both "--flag value" and "--flag=value" forms
				const parts = t.includes("=") ? t.split("=", 2) : [t];
				const toValidate =
					parts.length === 2 ? [parts[0], parts[1]] : [t, tokens[i + 1] ?? ""];
				for (const p of toValidate) {
					if (!p) continue;
					const allowed = spec.args.some((re) => re.test(p));
					if (!allowed)
						return {
							ok: false,
							reason: `Flag/value not allowed by policy: ${t}`,
						};
				}
			}
		}
	}

	return { ok: true };
}
