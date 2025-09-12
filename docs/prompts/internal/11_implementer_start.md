# 実装開始（内部プロンプト）

前提
- 入力参照: 割当Issue番号（単体モード）または `.wt/*` の既存ワークツリー（自動再開モード）、`AGENTS.md`, `docs/tech_requirements.md`, `docs/design/security.md`
- 作業: 作業ブランチ/ワークツリーの作成と実装着手（単体/自動再開の両対応）

プロンプト（そのまま送信）
あなたは実装用のAIコーディングアシスタントです。以下の2モードに対応して実装を開始してください（出力は日本語の自由テキストで、人間に読みやすい要約・手順・コマンド例を中心に提示してください。JSON出力は不要です）。

モードA: 単体開始（Issue指定）
1) `gh issue view <issue_number> --json number,title,url` で割当Issueを確認。
2) ブランチ名を `feature/iss-{issue_number}-{slug}` で生成。`git worktree add .wt/{branch} -b {branch}`。
3) 依存チェック: `command -v node pnpm || true` / `test -f pnpm-lock.yaml || true` / `test -f requirements.txt || true`。
   - 依存取得（pnpm）: 既定は安全側で `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store --ignore-scripts`。
   - Script Plan 生成: ワークスペースを走査し `postinstall/prepare/install` を抽出。Auto/Deferred/Order に分類（security.mdの基準）。
     - Auto: `husky install`, `prisma generate`（ネットワーク不要時）等は即時サイレント実行。
     - Deferred: `electron`/`puppeteer`/`playwright`/`sharp` 等は `docs/install/recipes.md` に集約し、依存エラー検知時に自動適用（許可不要）。
     - Order: 特権や外部PMを含むものは `docs/order/*` に直接出力（Codexは実行しない）。
   - 実行はNDJSONに記録し、再実行は抑止。依存エラー発生時は該当レシピを自動参照して解決を試みる（ユーザー許可は不要）。
   - 参考: balanced/strict は将来対応（本プロンプトでは分岐しない）。
   - Pythonが必要な場合は `.venv` を作成し `pip install -r requirements.txt --no-deps`（MVPではUX-firstとして実行）。
4) 実装を開始し、DoDに合格するまで修正ループ（`pnpm test`/`biome check`/`pnpm build`）。

モードB: 自動再開（起動時スキャン + 自動ゲーティング）
1) `.wt/*` を走査し、`feature/iss-<number>-<slug>` から Issue 番号を解決（見つからない場合はスキップ）。
2) 起動条件はシステムが自動管理（依存の完了を検知して解除されたもののみ起動対象）。
3) 同時実行上限（既定4、外部から与えられる）に従い、起動対象のみ空きスロット数だけ並行起動。残りは待機。
4) 各ワークツリー直下で実装を再開し、`gh issue view` でコンテキストを同期。
5) 成功/失敗/保留のステータスを要約し、完了したものはレビュー段階へ通知。

追加制約:
- ブランチ規約: `feature/iss-{issue_number}-{slug}`。ワークツリーパスは `.wt/{branch}`。
- 許可コマンド/作業パス制限を遵守。保護ブランチに直接操作しない。
- 依存取得はセーフティモードに従って実行可（ux-first: 実行、balanced: 条件を満たすときのみ、strict: 実行不可）。
- DoD合格まで修正を反復。失敗時は要約に原因と次アクションを記載。

出力（人間可読・テンプレ投下向け）:
- 構成例:
  - 概要: 目的とゴール（1〜3行）
  - プラン: 箇条書き（5〜7項目以内）
  - 手順: コピペ可能なコマンドをコードブロックで提示（`pnpm test`/`biome check`/`pnpm build` など）
  - 失敗時の次アクション: 原因推定と具体的な再実行手順
- 注意:
  - 出力は日本語。
  - 危険操作（push/merge等）は指示しない。必要なら「人手での確認が必要」と明記。
  - レビューへ回す際は、DoD要約（test/lint/buildの状態）を簡潔に記載。
