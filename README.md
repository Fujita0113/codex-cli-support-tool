# codex-cli-support-tool

VK Assistant（Codex CLI サポートツール）の最小ワークスペースです。Electron + TypeScript を用いたデスクトップアプリ雛形と、DoDに沿った test/lint/build の実行環境を含みます。

## 前提
- Node.js 20.x（LTS 推奨）
- pnpm 9（Corepack推奨）

セットアップ例（初回のみ）
```bash
corepack enable
pnpm -v            # 9.x であることを確認
pnpm install       # 依存取得（必要なら --prefer-offline/--store-dir などを併用）
```

補足（ポリシー準拠のインストール例）
```bash
pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store
# 必要に応じて --ignore-scripts を付け、postinstall は Script Plan で扱う
```

## よく使うコマンド（ルート）
- テスト: `pnpm test`
- Lint: `pnpm lint`
- ビルド: `pnpm build`
- フォーマット: `pnpm format`

いずれも `apps/desktop` 配下に委譲されます。

## 開発モード（dev起動）
ホットリロードに近い体験で開発するモードです。

```bash
pnpm -C apps/desktop dev
```

内部で以下を並行実行します。
- `vite`（レンダラの開発サーバ: http://localhost:5173）
- `tsc -w`（メイン/プリロードを監視ビルド）
- `electron .`（サーバ到達＆ビルド生成後に起動、`VITE_DEV_SERVER_URL` を読み取って loadURL）

終了はターミナルで `Ctrl+C`。

## 本番ビルド（レンダラ）
```bash
pnpm -C apps/desktop build
```
出力先: `apps/desktop/dist/renderer`（メイン/プリロードは `apps/desktop/dist/main`）。

## ワークスペース構成
- `apps/desktop`: Electron + TypeScript（最小雛形）
  - `src/main.ts`: Electron メイン
  - `src/preload.ts`: Preload（contextBridge）
  - `renderer/`: Vite でビルドされるレンダラ
  - `src/util.test.ts`: サンプルテスト（Vitest）
- `apps/runtime`: ランタイム共通（CLI/デーモン想定）
  - `src/gateway.ts`: コマンドガード（許可サブセット/パス正規化/高リスク遮断）
  - `src/logger.ts`: NDJSON監査ログ（50MBローテーション/PII簡易マスク/ハッシュ）
  - `src/policy.ts`: 許可コマンドの最小ポリシー（git/gh/pnpmのサブセット）
  - 備考: 現時点ではライブラリのみ。将来 Orchestrator から利用する前提。

## 補足
- Biome（formatter/linter）を採用。`pnpm lint` は `src` と `renderer` のみを対象にし、`dist/**` はチェック対象外。
- `.wt/`, `.logs/`, `.pnpm-store/` は `.gitignore` 済み。

詳細な運用/ポリシーは `AGENTS.md` と `docs/design/*` を参照してください。
