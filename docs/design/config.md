# 設定（config.json）

例:

```
{
  "repoRoot": "/home/user/dev/myproj",
  "maxConcurrentJobs": 4,
  "timeouts": { "defaultMs": 60000, "codexMs": 180000 },
  "paths": { "worktrees": ".wt" },
  "codex": { "binary": "codex", "autoApprove": true },
  "terminal": { "type": "wt", "args": ["-d", "{path}"] },
  "shell": { "program": "/bin/bash", "wslDistro": "Ubuntu-22.04" },
  "github": { "owner": "user", "repo": "name", "labels": ["auto", "vk"] },
  "naming": { "branch": "feature/iss-{number}-{slug}" }
}
```

- シークレットは資格情報ストア（REQ-24）、ここには保持しない。
- 上書きはUIから編集、再起動なしで反映（ホットリロード）。
