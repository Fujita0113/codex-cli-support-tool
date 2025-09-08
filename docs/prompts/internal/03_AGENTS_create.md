# AGENTS.md 生成（内部プロンプト）

前提
- 入力参照: `docs/requirements.md`, `docs/templates/AGENTS.template.md`
- 出力先: `AGENTS.md`
- 必須: DoDを明示（Electron+TS 既定: `pnpm test`/`biome or eslint`/`pnpm build`/整形）。

プロンプト（そのまま送信）
以下のサンプルを参考にしてこのプロジェクト専用のAGENTS.mdを作成してください。
制約:
- DoDを必ず含めること（Electron+TSの既定、および他言語併記がある場合はそれも）。
- ロール/パーミッション/コンテキスト/出力規約/実装・レビュー動作/ログを簡潔に記述すること。
- 文章のみ（Markdown本文）。
入力:
- 要件: docs/requirements.md
- サンプル: docs/templates/AGENTS.template.md
出力:
- AGENTS.md の全文
