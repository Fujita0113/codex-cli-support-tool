# 実装開始（内部プロンプト）

前提
- 入力参照: 割当Issue番号、`AGENTS.md`, `docs/tech_requirements.md`, `docs/design/security.md`
- 作業: 作業ブランチ/ワークツリーの作成と実装着手

プロンプト（そのまま送信）
このブランチに割り当てられているissueをghコマンドで確認し、ワークフローに従って実装を開始してください。
追加制約:
- ブランチ規約: `feature/iss-{issue_number}-{slug}`。`git worktree add .wt/{branch} -b {branch}` を使用。
- DoDに合格するまで修正を繰り返し、進捗と結果を要約すること。
- 許可コマンド/作業パス制限を遵守。保護ブランチに直接操作しない。
出力:
- 実装要約、実行した主コマンド、DoDの実行結果要約。
