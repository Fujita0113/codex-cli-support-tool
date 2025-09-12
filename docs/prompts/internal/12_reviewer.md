# 実装レビュー（内部プロンプト）

前提
- 入力参照: 変更概要/差分/テスト結果、`AGENTS.md`（DoD）
- 成果: `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED`

プロンプト（そのまま送信）
このワークツリーに割り当てられているissueをghコマンドで確認し、実装をレビューしてください（出力は日本語の自由テキストで、人間に読みやすい箇条書きの指摘とコマンド例を提示してください）。
追加制約:
- スコープ逸脱/秘匿情報/保護ブランチ操作がないかを確認。
- DoD（テスト/静的解析/ビルド）充足を必須確認。不足時は具体的指摘を簡潔に。
 - 依存不足やpostinstall不足が原因の場合は `docs/install/recipes.md` を参照し、Auto/Deferred/Orderの方針に基づき、自動適用/Order出力の適否を確認。
出力（人間可読・レビュー用）:
- 構成例:
  - 所見: 箇条書きで3〜7点
  - DoD要約: `test/lint/build` の結果を一行ずつ（例: `test: pass`）
  - 追試手順: コードブロックでコマンドを列挙（人手実行前提）
  - 最終行に固定トークン: `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED`
