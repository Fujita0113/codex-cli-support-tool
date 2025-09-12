# 環境構築手順 生成（内部プロンプト）

前提
- 入力参照: `docs/tech_requirements.md`
- 出力先: `docs/order/tech_requirements_order_001.md`（初回）

プロンプト（そのまま送信）
技術要件を参考に、初心者でも迷わない環境構築手順を docs/order/tech_requirements_order_001.md に作成してください。
制約:
- DoDを先頭に置き、検証コマンド（Windows/WSLの両方）と「想定出力/スキップ条件/不足時の対処」を明記すること。
- DoDの各項目が合致していれば該当ステップはスキップできるという旨をはっきり記すこと。
- Windows 11 + WSL2(Ubuntu 22.04) を既定、ネイティブLinuxは読み替え注記を付けること。
- Windows 11 の確認方法はGUIパス（設定→システム→バージョン情報→Windowsの仕様）と PowerShell 例（Get-ComputerInfo）を併記すること。
- 文章のみ（Markdown本文）。
 - このドキュメントには「ユーザーの介入が不可欠な最小限の手順（例: パスワード入力が必要なsudo/GUI操作）」のみを記載すること。自動実行可能な作業は記載せず、必要なら「自動実行済み」と注記すること。
出力:
- docs/order/tech_requirements_order_001.md の全文
