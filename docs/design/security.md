# セキュリティ/安全設計

- コマンドホワイトリスト（REQ-23）
  - git: add, commit, checkout, worktree, status, diff, merge, pull, push（限定条件付）
  - gh: issue create/edit/close, pr create/merge/comment（対話/TTY無効）
  - 端末ランチャー: wezterm/gnome-terminal/Windows Terminal 等の許可された起動のみ（安全な引数に限定）
  - codex: 全工程自動承認。危険操作はポリシーチェック（レビューAPPROVED、未pushなし、保護ブランチ不可、作業パス制限 等）を満たす場合のみ実行（REQ-34）
- 引数バリデーション
  - パスはリポジトリ配下のみ（正規化して検証）
  - ブランチ名/タグ名の禁止文字を除去（REQ-27）
  - ラベル名は許可パターンに限定（例: `^(kind|area|status)\/[-a-z0-9]+$`）。色は `^[0-9a-fA-F]{6}$`。
  - ラベル作成は冪等（既存の場合は成功扱い、必要に応じてeditにフォールバック）
- 権限管理（REQ-24）
  - 資格情報: OSの資格情報ストア（Windows Credential Manager / libsecret(GNOME Keyring) / pass 等）を参照、config.jsonはキー名のみ
  - スコープ最小化: repo, read:org
- 監査ログ（REQ-30）
  - I/OをNDJSONで記録、PIIマスキング、ログローテーション
- タイムアウト/キャンセル（REQ-32）
  - 子プロセス: 既定60s、Codex 180s、再試行3回＋指数バックオフ
- フェイルセーフ
  - 危険操作は条件AND（例: マージ= レビューAPPROVED ∧ 未pushなし ∧ ユーザー完了）

## 許可コマンド仕様（ドラフト）

記法: 角括弧は任意、`|` は選択、`...` は繰り返し。パスはすべてリポジトリ配下に正規化すること。

git:
- `git status [--porcelain]`
- `git diff [<path>...]`
- `git add <path>...`
- `git commit -m <message> [--no-verify]`
- `git checkout -b <branch>` | `git switch -c <branch>`
- `git worktree add <worktreesRoot>/<branch> <branch>`
- `git pull [--ff-only]`
- `git push [--set-upstream origin <branch>]`
- `git merge --no-ff <branch>`（保護ブランチ禁止、作業ツリー内のみ）
- `git rev-parse --abbrev-ref HEAD`

gh:
- `gh issue create -t <title> -b <body> [--label <label>...]`
- `gh issue view <number> [--json <fields>]`
- `gh issue close <number> -c <comment>`
- `gh pr create [-t <title>] [-b <body>] [-B main] [-H <branch>]`
- `gh pr merge <number> --merge`（保護ブランチポリシーに従う）

ラベル管理（安全サブセット）:
- `gh label list`
- `gh label create <name> [--color <hex>] [--description <text>]`
- `gh label edit <name> [--color <hex>] [--name <newName>] [--description <text>]`（必要時のみ、管理者権限）
  注: `gh label delete` は破壊的操作のため既定で禁止（人手オペのみ可）

端末ランチャー（設定依存）:
- wezterm: `wezterm start --cwd {path}`
- gnome-terminal: `gnome-terminal --working-directory={path}`
- Windows Terminal: `wt -d {path}`（WSL側から起動する場合は注意）

ビルド/テスト（プロジェクト定義のスクリプトのみ）:
- 例: `pnpm install` / `pnpm build` / `pnpm test`
- 例: `dotnet build` / `dotnet test`
- 例: `cargo build` / `cargo test`

禁止事項:
- 絶対パスや親ディレクトリ参照（`..`）を含む操作
- `git reset --hard`, `git push --force` 等の破壊的操作
- 任意のネットワークコマンド/スクリプトダウンロード実行
 - `gh label delete`（自動処理では禁止。必要時は人手確認の上で実施）
