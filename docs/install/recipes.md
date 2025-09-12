# 依存インストール レシピ（自動参照・非sudo限定）

このファイルは Codex が依存エラーやpostinstall不足を検知した際に“自動で参照し、自動で実行”するためのレシピ集です。ユーザーの許可は不要です。sudoなどパスワード入力が必要なものはここには含めず、`docs/order/*` に直接出力します。

---

## エラーメッセージ → レシピタグ マッピング（例）

- /prisma\s+generate|Cannot find module\s+'.*\.prisma\/client'|PrismaClientInitializationError/: prisma, generate
- /husky|cannot\s+run\s+\.husky\//: husky, git-hooks
- /Chromium\s+executable\s+doesn't\s+exist|Could not find Chromium|Browser is not downloaded/: puppeteer, chromium
- /Looks like you need to install Playwright|BrowserType\.launch.*Executable doesn't exist/: playwright, browsers
- /gyp\s+ERR!|node-gyp\s+rebuild|Cannot\s+find\s+module\s+'sharp'/: sharp, node-gyp
- /esbuild.*failed to install correctly|esbuild.*command not found/: esbuild, binary
- /Failed to load SWC binary|@next\/swc/: next, swc
- /Cypress is not installed|cypress: command not found/: cypress, browsers

注: 実装側は上記の正規表現にマッチしたら、対応する Tags を用いて該当レシピの Commands を順に試行してください（非sudo・許可コマンドに限定）。

書式（各レシピ共通）
- Category: Auto|Deferred （いずれも非sudo。Autoは即時サイレント、Deferredはエラー時に自動適用）
- Tags: 識別子（マッチングに使用）
- Requires: none|network
- Commands: 実行コマンド（許可コマンド/引数のみ）
- Notes: 補足

---

Category: Auto
Tags: husky, git-hooks
Requires: none
## Husky のインストール
Commands:
```bash
pnpm exec husky install
```
Notes:
- 非対話・非sudo。フックを有効化。

---

Category: Auto
Tags: prisma, generate
Requires: none
## Prisma のコード生成
Commands:
```bash
pnpm exec prisma generate
```
Notes:
- `schema.prisma` が存在する場合に適用。ネットワーク不要。

---

Category: Deferred
Tags: electron, electron-builder, native, binaries
Requires: network
## Electron 関連バイナリ/依存の取得
Commands:
```bash
pnpm exec electron-builder install-app-deps
pnpm exec electron-rebuild || true
```
Notes:
- ネットワークを使用（サイズ大の可能性）。非sudo。

---

Category: Deferred
Tags: puppeteer, chromium, browsers
Requires: network
## Puppeteer のブラウザ取得
Commands:
```bash
pnpm exec puppeteer install
```
Notes:
- ブラウザをダウンロード。非sudo。

---

Category: Deferred
Tags: playwright, browsers
Requires: network
## Playwright のブラウザ取得
Commands:
```bash
pnpm exec playwright install
```
Notes:
- `--with-deps` は使わない（OS依存でsudoが必要になり得る）。

---

Category: Deferred
Tags: sharp, native, node-gyp
Requires: network
## sharp の再ビルド/プリビルト取得
Commands:
```bash
pnpm rebuild sharp || true
pnpm exec node-gyp rebuild || true
```
Notes:
- ネットワークやネイティブビルドを伴う可能性。非sudo。

---

Category: Deferred
Tags: esbuild, binary
Requires: network
## esbuild バイナリの取得/再構成
Commands:
```bash
pnpm rebuild esbuild || true
```
Notes:
- インストールスクリプト無効化時にバイナリが無い場合があります。rebuildで取得/再構成します。

---

Category: Deferred
Tags: next, swc
Requires: network
## Next.js SWC バイナリの取得
Commands:
```bash
pnpm rebuild "@next/swc-*" || true
pnpm exec next --version >/dev/null 2>&1 || true
```
Notes:
- 環境に応じた SWC バイナリをダウンロードします。再ビルドまたは初回実行時に取得されます。

---

Category: Deferred
Tags: cypress, browsers
Requires: network
## Cypress のバイナリ取得
Commands:
```bash
pnpm exec cypress install
```
Notes:
- Cypress 実行に必要なバイナリをダウンロードします。
