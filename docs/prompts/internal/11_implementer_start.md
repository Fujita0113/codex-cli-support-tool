# 実装開始（内部プロンプト）

前提
- 入力参照: 割当Issue番号（単体モード）または `.wt/*` の既存ワークツリー（自動再開モード）、`AGENTS.md`, `docs/tech_requirements.md`, `docs/design/security.md`
- 作業: 作業ブランチ/ワークツリーの作成と実装着手（単体/自動再開の両対応）

プロンプト（そのまま送信）
あなたは実装用Codexです。以下の2モードに対応して実装を開始してください。

モードA: 単体開始（Issue指定）
1) `gh issue view <issue_number> --json number,title,url` で割当Issueを確認。
2) ブランチ名を `feature/iss-{issue_number}-{slug}` で生成。`git worktree add .wt/{branch} -b {branch}`。
3) 実装を開始し、DoDに合格するまで修正ループ（`pnpm test`/`biome check`/`pnpm build`）。

モードB: 自動再開（起動時スキャン + アプリ側ゲーティング）
1) `.wt/*` を走査し、`feature/iss-<number>-<slug>` から Issue 番号を解決（見つからない場合はスキップ）。
2) 起動条件はアプリ側が管理（UIの完了ボタン等で依存が解除されたもののみ起動対象）。
3) 同時実行上限（既定4、外部から与えられる）に従い、起動対象のみ空きスロット数だけ並行起動。残りは待機。
4) 各ワークツリー直下で実装を再開し、`gh issue view` でコンテキストを同期。
5) 成功/失敗/保留のステータスを要約し、完了したものはレビュー段階へ通知。

追加制約:
- ブランチ規約: `feature/iss-{issue_number}-{slug}`。ワークツリーパスは `.wt/{branch}`。
- 許可コマンド/作業パス制限を遵守。保護ブランチに直接操作しない。
- DoD合格まで修正を反復。失敗時は要約に原因と次アクションを記載。

出力:
- 実装要約、実行した主コマンド、DoDの実行結果（pass/fail）と次アクション。
