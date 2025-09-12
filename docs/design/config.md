# 設定（config.json）

例:

```
{
 "repoRoot": "/home/user/dev/myproj",
 "maxConcurrentJobs": 4,
 "timeouts": { "defaultMs": 60000, "codexMs": 180000 },
 "paths": { "worktrees": ".wt" },
 "codex": { "binary": "codex", "autoApprove": true },
  "safetyMode": "ux-first", // ux-first | balanced | strict
  "install": {
    "pnpmArgs": [
      "install",
      "--frozen-lockfile",
      "--prefer-offline",
      "--store-dir", ".pnpm-store",
      "--ignore-scripts"
    ],
    "pipArgs": ["install", "-r", "requirements.txt", "--no-deps"],
    "allowScripts": false,
    "scriptPolicy": "safe+ask", // safe | ask | deny の組合せ
    "safeScripts": [
      "^husky\\s+install$",
      "^prisma\\s+generate(\\s|$)"
    ],
    "riskyPackages": ["electron", "puppeteer", "playwright", "sharp", "node-gyp"],
    "recipesFile": "docs/install/recipes.md",
    "autoUseRecipes": true,
    "timeoutMs": 600000,
    "retries": 1,
    "venvPath": ".venv"
  },
  "terminal": { "type": "wt", "args": ["-d", "{path}"] },
  "shell": { "program": "/bin/bash", "wslDistro": "Ubuntu-22.04" },
  "github": { "owner": "user", "repo": "name", "labels": ["auto", "vk"] },
  "naming": { "branch": "feature/iss-{number}-{slug}" }
}
```

- シークレットは資格情報ストア（REQ-24）、ここには保持しない。
- 上書きはUIから編集、再起動なしで反映（ホットリロード）。
- 注意: 上記の絶対パスは例示であり、外部入力からの絶対パス指定は許可しない。Runnerは入力を正規化し、`repoRoot` 基準の相対パスに限定して扱う。

## セーフティモード
- `safetyMode`: 依存取得やネットワークの扱いを切り替える。
  - MVPでは `ux-first` に固定（UIでの切替は将来対応）。
  - 参考（将来）
    - `ux-first`: 非sudoの依存取得（pnpm/pip）を自動実行。
    - `balanced`: 再現性条件（pnpm-lock、pipのハッシュ/venv）を満たす場合のみ実行。
    - `strict`: Codexは依存取得を実行せず、常に docs/order に手順を出力。

## 依存取得の設定
- `install.pnpmArgs`: 既定のインストール引数（既定で `--ignore-scripts` を付与）。
- `install.pipArgs`: 既定のインストール引数（venv内で実行）。
- `install.allowScripts`: 既定は false（postinstall 等は機械判定の上で限定実行）。
- `install.scriptPolicy`: Script Planの扱い（`safe` 自動 / `ask` ワンクリック / `deny` orderへ分離）。
- `install.safeScripts`: 自動実行を許可するスクリプトの正規表現リスト。
- `install.riskyPackages`: Ask/Deny分類のヒントとなるパッケージ名。
- `install.recipesFile`: レシピ（Markdown, 単一ファイル）のパス。既定は `docs/install/recipes.md`。
- `install.autoUseRecipes`: 依存エラー時にレシピを自動参照して非sudoの範囲で自動実行する。
- `install.timeoutMs`/`install.retries`: 依存取得のタイムアウト/リトライ。
- `install.venvPath`: Python仮想環境の作成先。
