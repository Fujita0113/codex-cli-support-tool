# インストールレシピ（自動参照・単一ファイル）

- 目的: 依存エラーやpostinstall不足を Codex が“ユーザー許可なし”で自動解決するための手順を、単一のMarkdownに集約して管理します。
- 配置: `docs/install/recipes.md`（この1ファイルのみ）
- 実行ポリシー（非sudo限定）:
  - Auto: 非sudo・安全なものは即時サイレント実行（ドキュメント記載不要）
  - Deferred: 非sudo・注意が必要なものは recipes.md に記載し、依存エラー時に自動適用（ユーザー許可不要）
- 特権が必要なもの（sudo等）は recipes.md には載せず、`docs/order/*` に直接出力（Codexは実行しない）

書式（recipes.md 内の各セクション）
- `Category: Auto|Deferred`
- `Tags:` 識別子（エラー→レシピの自動マッピングに使用）
- `Requires: none|network`
- `Commands:` 実行コマンド（許可コマンド/引数のみ）
- `Notes:` 補足

Codexは依存エラー（例: prisma未生成、husky未導入、Electron/Chromiumバイナリ不足、sharp/node-gypのビルド失敗）発生時に、recipes.mdのタグ/キーワードから該当エントリを特定し、自動適用します。
