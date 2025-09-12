# 環境構築の照合・更新（内部プロンプト）

前提
- 入力参照: `docs/tech_requirements.md`, 直近の `docs/order/tech_requirements_order_*.md`
- 出力先: 不足があれば次連番の `docs/order/tech_requirements_order_XXX.md`

プロンプト（そのまま送信）
環境構築が完了したようなので、完了しているかどうかを技術要件書と照らし合わせながら確認してください。もし完了していない場合はdocs/order/tech_requirements_order_XXX.mdを新しい指示書に更新してください。
制約:
- 直前版との差分を明示し、追加/修正の理由と再チェックDoDを記載すること。
- DoDの検証コマンドと「想定出力/スキップ条件/不足時の対処」を冒頭に再掲し、改善後のチェックがしやすい体裁にすること。
 - 追加するのは「ユーザーの介入が不可欠な最小限の手順」に限ること。自動実行可能な作業は追加しない（必要なら自動実行済みと明記）。
 - ネットワーク/インストール手順は署名/検証必須、`curl | bash -` 等のpipe実行は禁止。特権を要する操作は必ずdocs/orderに分離（Codexは実行しない）。
 - 文章のみ（Markdown本文）。
出力:
- 更新が必要なら docs/order/tech_requirements_order_XXX.md の全文
