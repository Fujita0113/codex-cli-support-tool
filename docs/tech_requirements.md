# 技術要件（初版）

## 1. ターゲット環境
- OS: Windows 11 + WSL2 (Ubuntu 22.04)
- 互換: ネイティブLinux (Ubuntu 22.04+) でも動作可能
- アーキテクチャ: x86_64（将来 ARM64 検討）
- シェル: bash
- 端末: Windows Terminal（既定）

## 2. 言語/ランタイム
- メイン言語: TypeScript（Electron + Node.js）
- ランタイム/SDK: Node.js 20.x（LTS）
- UIスタック: Electron 29+ / Chromium WebView / markdown-it
- バックエンド実行: 子プロセスで `git`/`gh`/`codex`/シェルコマンド

## 3. パッケージ管理
- ツール: pnpm 9（corepackで管理）
- レジストリ: 既定（npmjs）／プライベートは現時点なし

## 4. リポジトリ構成
- ルート: 本リポジトリ直下にElectronアプリ（`apps/desktop` を想定）
- サブディレクトリ（予定）:
  - `apps/desktop`: Electron + TS（UI/オーケストレータ）
  - `packages/cli-gateway`: CLIゲートウェイ（git/gh/codex 呼び出し）
  - `packages/shared`: 型/ユーティリティ
- 作業ツリー: `.wt/{branch}` を使用（REQ-27）

## 5. 品質/開発体験
- フォーマッタ: biome（formatter + linter 統合）、設定ファイル `.biomerc` を採用
- Linter: biome（必要に応じてeslintへ切替可能）
- テスト: vitest（ユニット）
- 推奨IDE: VS Code（拡張: ESLint/Biome, Vitest, GitHub Copilot など）

## 6. コマンド/スクリプト（暫定）
- セットアップ:
  - `corepack enable`（初回のみ）
  - `corepack use pnpm@9`（必要に応じて）
  - `pnpm install`
- ビルド: `pnpm -C apps/desktop build`
- テスト: `pnpm -C apps/desktop test`
- 起動（開発）: `pnpm -C apps/desktop dev`

## 7. 外部サービス/シークレット
- GitHub: ghトークン（スコープ: repo, read:org）
- LLM/API: 必要に応じて設定（最小権限/取得方法/保存場所は OS 資格情報ストアに準拠）

## 8. 互換性要件（REQ-33）
- git >= 2.40, gh >= 2.50
- WSL2(Ubuntu 22.04+) または Linux 5.15+
- 端末: Windows Terminal 1.20+（既定）／代替: wezterm 202402+ / gnome-terminal 3.44+

## 9. リスク/トレードオフ
- Electron配布サイズ・更新の重量化
- LLM応答にばらつきが出る可能性（プロンプト設計で緩和）
- WSL/Windows 跨ぎのパス解決（端末やgitの実行位置を明確化する実装が必要）

## 10. 決定事項（DRIと日付）
- DRI: 未定  日付: 未定

