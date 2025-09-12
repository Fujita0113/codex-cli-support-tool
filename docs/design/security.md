# セキュリティ/安全設計（自動実行前提）

- コマンドホワイトリスト（推奨）
  - git: add, commit, checkout, worktree, status, diff, merge, pull, push（限定条件付）
  - gh: issue create/edit/close, pr create/merge/comment（対話/TTY無効）
  - 端末ランチャー: wezterm/gnome-terminal/Windows Terminal 等の許可された起動のみ（安全な引数に限定）
- codex: 全工程を自動実行する。危険操作は人手確認を不要とし、以下の機械判定ガード（条件AND）を満たす場合にのみ自動実行する（レビューAPPROVED、未pushなし、保護ブランチ不可、作業パス制限 等）。
- 引数バリデーション
  - パスはリポジトリ配下のみ（正規化して検証）
  - ブランチ名/タグ名の禁止文字を除去（REQ-27）
  - ラベル名は許可パターンに限定（例: `^(kind|area|status)\/[-a-z0-9]+$`）。色は `^[0-9a-fA-F]{6}$`。
  - ラベル作成は冪等（既存の場合は成功扱い、必要に応じてeditにフォールバック）
  - 禁止フラグ（逸脱リスクのある引数は一律禁止）:
    - git: `-C`, `--git-dir`, `--work-tree`
    - gh: `--repo`, `--hostname`
    - pnpm: `--filter`（値の有無/表記ゆれ含む）, `-g`, `--global`, `--unsafe-perm`
- 権限管理（REQ-24）
  - 資格情報: OSの資格情報ストア（Windows Credential Manager / libsecret(GNOME Keyring) / pass 等）を参照、config.jsonはキー名のみ
  - スコープ最小化: repo, read:org
- 監査ログ（REQ-30）
  - I/OをNDJSONで記録、PIIマスキング、ログローテーション
- タイムアウト/キャンセル（REQ-32）
  - 子プロセス: 既定60s、Codex 180s、再試行3回＋指数バックオフ
- フェイルセーフ
  - 危険操作は条件AND（例: マージ= レビューAPPROVED ∧ 未pushなし ∧ ユーザー完了）

## 危険操作の条件AND（詳細・統一方針・自動判定）

対象例: `git push`, `git merge --no-ff`, `gh pr merge`, ラベル編集（管理操作）

必須条件（すべて満たす場合のみ自動実行）:
- レビュー結果が `STATUS: APPROVED`（自動レビューの判定）
- 未pushなし（作業ツリー/インデックスがクリーンであることを自動検査）
- 作業パスがリポジトリ配下（`realpath` による自動検証）
- 保護ブランチ禁止（`main`/`master`/`release/*` 直接操作不可を自動検査）
- CIチェックが緑（DoDの一部として常時必須。API/CLIで自動確認）

逸脱時は実行を中止し、理由と回避策を提示する。

## セーフティモードとネットワーク実行（UX-first既定）

MVP注記: 本プロジェクトのMVPではセーフティモードはUX-firstに固定し、切替は将来対応とする。

モード（既定は UX-first）:
- UX-first: 非sudoのネットワーク操作を許可。pnpm/pip の依存取得をCodexが自動実行可。致命的な落とし穴（sudo/pipe実行等）のみ禁止。
- Balanced: 非sudoのみ許可しつつ、ロック/ハッシュ等の再現性条件を満たす場合に限り依存取得を実行。満たさない場合は docs/order へフォールバック。
- Strict: GH API 等の最小限のみ許可。ダウンロード/インストール/依存取得は全て docs/order に分離。

不変の原則（全モード共通）:
- Codexは`sudo`を実行しない（Privilege Boundary）。特権が必要な操作は docs/order に分離してユーザー実行。
- `curl | bash -` 等のパイプ実行は一律禁止。署名/キーリング未設定での外部レポジトリ追加も禁止。

UX-firstで許可される例（自動実行）:
- `gh api`/`gh issue *` 等のGitHub API呼び出し（認証済み・非特権）
- ローカル`git`操作（許可引数内）
- pnpm: `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store`（必要に応じて`--ignore-scripts`へ自動切替可）
- pip: 作業ツリー内venv作成後に `pip install -r requirements.txt --no-deps`（`PIP_NO_INPUT=1`/`PIP_DISABLE_PIP_VERSION_CHECK=1`付与）

スクリプト実行の既定:
- `install.allowScripts=false` を既定とし、postinstall/prepare 等は機械判定で自動処理する。非sudoで安全（Auto）なものは即時サイレント実行、非sudoだが注意が必要（Deferred）のものはレシピ単一MDに記録し、エラー時に自動適用、sudoが必要（Order）のものは order へ出力する（後述ポリシー）。

Balancedでの追加条件（いずれも満たす場合のみ自動実行）:
- pnpm: `pnpm-lock.yaml` がコミット済み。既定は `--ignore-scripts`、必要時に order へ分離。
- pip: `requirements.txt` がハッシュ固定（`--require-hashes`互換）であること。仮想環境を `.venv` に作成し、その中で実行。

ユーザー手順に分離する例（全モード共通・docs/order 側で手動実行）:
- OS/パッケージマネージャの導入/設定（例: レポジトリ追加→`apt install`）
- 端末エミュレータの導入、WSLの有効化などGUI/特権が必要な作業

## 許可コマンド仕様（ガイド・自動実行）

記法: 角括弧は任意、`|` は選択、`...` は繰り返し。パスはすべてリポジトリ配下に正規化すること。

git:
- `git status [--porcelain]`
- `git diff [<path>...]`
- `git add <path>...`
- `git commit -m <message> [--no-verify]`
- `git checkout -b <branch>` | `git switch -c <branch>`
- `git worktree add <worktreesRoot>/<branch> <branch>`
- `git worktree remove <worktreesRoot>/<branch>`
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

端末ランチャー（設定依存・自動起動）:
- wezterm: `wezterm start --cwd {path}`
- gnome-terminal: `gnome-terminal --working-directory={path}`
- Windows Terminal: `wt -d {path}`（WSL側から起動する場合は注意）

ビルド/テスト（プロジェクト定義のスクリプトのみ）:
- 例: `pnpm install` / `pnpm build` / `pnpm test`
- 例: `dotnet build` / `dotnet test`
- 例: `cargo build` / `cargo test`

禁止事項（自動実行でも適用）:
- 絶対パスや親ディレクトリ参照（`..`）を含む操作
- `git reset --hard`, `git push --force` 等の破壊的操作
- 署名/許可リスト外のネットワーク取得やスクリプト実行
  - `gh label delete`（自動処理では禁止。必要時は人手確認の上で実施）

### 明示的に禁止するコマンド例（Codex実行不可）
- `curl`, `wget`（pipe実行含む）
- パッケージマネージャ（sudo前提）: `apt/apt-get`, `dnf`, `yum`, `pacman`, `brew`, `choco`, `winget`（全てのサブコマンド）
- 言語ごとの依存取得（Strictでは禁止、Balanced/UX-firstでは条件付き許可）: `npm ci/install`, `yarn install`, `uv sync`, `pipx install`, `cargo fetch/install`, `dotnet restore`, `go get`/`go mod download`

## タイムアウト/リトライ（依存取得の推奨設定）

- 依存取得（pnpm/pip）: 既定タイムアウト10分、最大リトライ1回（指数バックオフ）。
- ログ/監査: レジストリURL/トークン/クエリ値はマスクして記録。

## 権限境界（Privilege Boundary）

- Codexは`sudo`を実行しない。特権を要する操作は「ユーザーの介入が不可欠な最小手順」として `docs/order/*` にのみ記載し、手動で実行してもらう。
- Codexは不足検知・差分提示・DoD再検証を担当する。

## 実行責務と安全ガイド

- コマンドはツールが自動で実行する（人手承認は不要）。
- 上記の許可サブセット（ガイド）に従い、破壊的操作は原則禁止。高リスク操作は条件ANDを機械判定し、満たす場合のみ自動実行する。
- 実行前に差分と影響範囲を機械的に検査し、結果を監査ログに記録する。

## パス/リンク検証（推奨）

- すべての入出力パスを正規化（`realpath`）し、`repoRoot` 配下のみ許可。
- シンボリックリンク経由の外部脱出を拒否。

## PII/機微情報マスキング（既定）

- 既定マスク対象の例: メールアドレス、アクセストークン/キー、URLクエリの値、Windowsユーザー名を含むパス、WSLのホームディレクトリ
- ログ書き込み時にパターンでマスクし、原文を保持しない。

## ポストインストール実行ポリシー（機械判定・ユーザー許可不要）

目的: `install.allowScripts=false` を既定にしつつ、UXを損ねない範囲で“安全に機械実行できるものだけ”を自動実行する。

基本動作（pnpm想定）:
- 依存取得は既定で `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store --ignore-scripts` を使用。
- 直後にワークスペースを走査して Script Plan を生成（`package.json` の `scripts.postinstall/prepare/install` 等）。
- 各スクリプト/依存不足を「Auto / Deferred / Order」に分類し、処理する。

分類基準（例）:
- Auto（即時自動）: 非sudo・非対話・許可コマンド内・ローカル生成系（ネットワーク無し/最小）。例: `husky install`, `prisma generate`（ネットワーク不要）
- Deferred（レシピ自動適用）: 非sudo・非対話だがサイズ/時間/失敗率の観点で注意が必要。レシピ単一MD（`docs/install/recipes.md`）に記録し、依存エラーを検知したとき自動適用。例: `electron`/`puppeteer`/`playwright` の取得、`sharp`/`node-gyp` のビルド
- Order（特権・OS管理）: `sudo` 等の特権/OSパッケージ導入を伴うもの。Codexは実行せず、`docs/order/*` に直接必要手順として出力（ユーザー判断を求めない）。

機械判定の実装ガイド:
- `install.safeScripts` に許可パターン（正規表現）を定義し、Auto は完全一致のみ即時実行（記録はNDJSON）。
- `install.riskyPackages` 等の手掛かりで Deferred を抽出し、`docs/install/recipes.md` に追記・参照。エラーシグネチャ（例: "Chromium is not downloaded"）とレシピをマッピングして自動適用。
- 実行は常にリポジトリ配下、許可引数のみ、`sudo`/外部PM起動禁止を強制。

監査とフォールバック:
- すべてNDJSONへ "分類/コマンド/結果/マスク済み引数" を記録。
- Deferred は `docs/install/recipes.md` に集約し、依存エラー時にCodexが自動適用（ユーザー許可は不要）。
- Order は `docs/order/*` に直接出力（特権が必要なためCodexは実行しない）。

注意:
- 既定を安全側（allowScripts=false）に置くが、機械判定により UX を確保する。
- 予測不能/不透明なスクリプトは必ず order 側でユーザー明示の上で実行。
