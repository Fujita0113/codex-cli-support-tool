# 技術要件テンプレート（プロジェクト専用に記入）

## 1. ターゲット環境
- OS: [ ] Windows 11 + WSL2(Ubuntu 22.04+) / [ ] Linux (ディストリ・バージョン)
- アーキテクチャ: [ ] x86_64 / [ ] ARM64
- シェル: [ ] bash / [ ] zsh / [ ] fish
- 端末: [ ] wezterm / [ ] gnome-terminal / [ ] Windows Terminal / [ ] その他

## 2. 言語/ランタイム
- メイン言語: ____ （例: TypeScript, C#, Rust, Python）
- ランタイム/SDK: ____ （例: Node.js 20.x / .NET 8 / Python 3.11 / Rust 1.80）
- ビルドツール: ____ （例: pnpm / cargo / dotnet / tox）

## 3. パッケージ管理
- ツール: ____（例: pnpm 9 / pipx + uv / cargo）
- プライベートレジストリ: 有/無（URL: ____）

## 4. リポジトリ構成
- ルート: ____
- サブディレクトリ: ____
- 作業ツリー: `.wt/{branch}` を使用（REQ-27）

## 5. 品質/開発体験
- フォーマッタ: ____（例: biome/prettier, black, rustfmt, dotnet-format）
- Linter: ____（例: eslint, ruff, clippy, analyzers）
- テスト: ____（例: vitest, pytest, xUnit, cargo test）
- 推奨IDE: ____（拡張機能: ____）

## 6. コマンド/スクリプト
- セットアップ: `...`
- ビルド: `...`
- テスト: `...`
- 走らせ方（ローカル）: `...`

## 7. 外部サービス/シークレット
- GitHub: ghトークン（スコープ: repo, read:org）
- Codex CLI: ____（運用前提/設定事項があれば記載）

## 8. 互換性要件（REQ-33）
- git >= 2.40, gh >= 2.50, WSL2(Ubuntu 22.04+) もしくは Linux 5.15+
- 端末エミュレータ: wezterm 202402+ / gnome-terminal 3.44+ / Windows Terminal 1.20+（いずれか）

## 9. リスク/トレードオフ
- 例: Electronサイズ増、ネイティブUIとの比較、ツール出力のばらつき、ビルド時間 等

## 10. 決定事項（DRIと日付）
- DRI: ____  日付: ____
