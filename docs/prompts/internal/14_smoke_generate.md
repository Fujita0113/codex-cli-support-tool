# スモークテスト手順 生成（内部プロンプト）

前提
- 入力参照: 対象ブランチ `{branch}`、変更概要、受け入れ条件/DoD
- 出力先: `docs/order/smoke_test_{branch}.md`

プロンプト（そのまま送信）
自分でもテストをしたいので、スモークテストの実行手順を初心者でもわかるようにdocs/order/smoke_test_{branch}.mdに作成をしてください。
制約:
- 前提/準備/実行手順/確認観点/想定結果/トラブルシュート/完了チェック（チェックボックス）を含める。
- 文章のみ（Markdown本文）。
出力:
- docs/order/smoke_test_{branch}.md の全文
