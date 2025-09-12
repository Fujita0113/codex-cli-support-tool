# AGENTS.md（本プロジェクト用）

## 目的
- 要件/設計に基づき、生成・実装・レビュー各フェーズでのエージェント運用を定義する。
- 全工程自動承認（REQ-34）下でも安全に進行するためのガードレールを明文化する。

## ロール
- Generator: 要件/AGENTS/技術要件/手順/Issue本文/スモーク手順の文書生成。
- Implementer: 割当Issueの受け入れ条件を満たす範囲での実装・修正。
- Reviewer: `STATUS: APPROVED|CHANGES_REQUESTED` を出力して機械判定可能なレビュー。

## パーミッション
- 自動承認/自動実行: 有効（全工程・全操作）。ユーザー承認は不要。
- 実行可能コマンド: `git`, `gh`, 端末ランチャー, シェル内ビルド/テスト（docs/design/security.md の許可引数に従う）。
- 作業パス: リポジトリ配下/作業ワークツリーのみ。
- 保護ブランチ: `main`/`master`/`release/*` への直接push・強制操作は禁止。

## ポリシー（UX優先・個人利用）
- 本アプリは「個人利用」を前提とし、セキュリティよりもUX（止まらない体験）を優先する。
- MVP方針: UX-first 固定（セーフティモード切替はMVP範囲外。将来の拡張として Balanced/Strict を検討）。
  - 非sudoのネットワーク操作を許可し、依存取得（pnpm/pip）をCodexが自動実行してよい。
  - pnpm: `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store`（必要に応じて `--ignore-scripts` に自動切替可）
  - pip: 作業ツリー内 `.venv` を作成し `pip install -r requirements.txt --no-deps`（`PIP_NO_INPUT=1` を付与）
  - 失敗時は1回リトライし、それでも不可なら docs/order に自動フォールバック。
- 不変のガードレール（モードに関わらず適用）
  - `sudo`禁止（特権操作は docs/order に分離しユーザーが実行）。
  - `curl | bash -` 等のパイプ実行は禁止。外部レポジトリ追加はユーザー手順のみ。
  - 危険操作は「条件AND」を満たす場合に限る（レビューAPPROVED/未pushなし/保護ブランチ禁止/CI緑/差分検証）。

## 自動実行/ガード方針（統一）
- 全工程は自動で実行する。高リスク操作も「条件AND」を機械的に判定し、満たす場合に限り自動実行する。逸脱時は即停止し、理由と回避策をログに出力する。
  - 条件AND（例: `git push`/`git merge`/`gh pr merge` など）
    - レビュー結果が `STATUS: APPROVED`（自動レビューの判定）
    - 未pushなし/作業ツリーがクリーン（自動検査）
    - 保護ブランチ禁止（対象ブランチが保護外であることを自動検査）
    - CIチェックが緑（DoDの一部として常時必須。API/CLIで自動確認）
    - 差分検証に意図外が無い（`git diff`/PR差分の自動検査）
- 実コマンドはツールが自動で実行する（人手承認は不要）。
- 重要操作は事前に自動検証結果（差分/CI/レビュー判定）をログに記録し、監査可能にする。

## コンテキスト/リセット
- フェーズ切替時はプロセス再起動で文脈をリセットし、必要文書（requirements.md, AGENTS.md, tech_requirements.md など）を最小限共有。
- 大量ログの貼付は禁止。必要箇所の抜粋・要約のみ。

## 出力規約
- 言語: すべての成果物・出力は日本語で記述する（固定トークン `STATUS: APPROVED|CHANGES_REQUESTED` などの英字はこの限りではない）。
- レビュー: 最終行に `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED` を必ず含める。
- Issue: ghコマンドでそのまま使えるタイトル/本文（YAMLフロントマターは不要）。
- 手順: 初心者向けの手順＋コピペ可能なコマンド＋検証ステップのチェックリスト。
 - 出力形式: JSONなどの構造化出力は不要。人間が読める要約・箇条書き・コードブロック中心で記述する。

## DoD（Definition of Done）
- すべての実装タスクはDoD充足時のみ「完了」とみなす。未充足は `STATUS: CHANGES_REQUESTED`。
- 本プロジェクト（Electron + TypeScript）における既定DoD:
  - `pnpm test` がグリーン（vitest）
  - コード品質: `biome check` または `eslint` がエラー0
  - `pnpm build` が成功（Electronパッケージ/レンダラを含む）
  - CIチェックがグリーン（常時必須）
  - 変更をコミットし、保護外ブランチへプッシュ済みである（危険操作の条件ANDを満たす場合に限る）
  - フォーマット: `biome format --write` 実施済み、または同等の整形が適用済み
  - 変更範囲に対する最小限のテスト/スモーク確認項目がIssueの受け入れ条件を満たす
- Python/Rust/.NET等の追加コンポーネントを含む場合は、各スタックのDoDも満たすこと（例）:
  - Python: `pytest` グリーン、`ruff` エラー0
  - Rust: `cargo test` グリーン、`cargo clippy -- -D warnings`、`cargo fmt -- --check`
  - .NET: `dotnet test` グリーン、`dotnet format --verify-no-changes`

## 実装フェーズ
- `git worktree add` による作業ブランチ作成から端末起動・実装・テスト/ビルドまで、すべて自動実行する。
- `gh issue view` による割当Issueの読込、受け入れ条件の確認、実装・修正ループは自動で行う。
- 危険操作（破壊的変更/依存未解決の大規模改変）は自動で中止し、提案のみログに残す。
- 依存取得の扱い（MVP）: UX-first方針に従い、`pnpm install`/`pip install` を非sudoで自動実行（失敗時はorderへフォールバック）。
- 完了前にDoDコマンドを自動実行し、失敗があれば自動でリトライ/修正ループを行う。

### 依存エラー時の挙動（レシピ単一MD/ユーザー許可なし）
- 依存取得は安全側（`--ignore-scripts`）で行い、その後 Script Plan を生成して分類（Auto/Deferred/Order）。
- Auto（非sudo・安全）は即時サイレント実行（ドキュメント化不要）。
- Deferred（非sudo・注意が必要）は `docs/install/recipes.md` に一括記載し、依存エラー検知時に自動適用（ユーザー許可不要）。
- Order（sudo等が必要）は `docs/order/*` に直接出力（Codexは実行しないが、ユーザー判断を仰ぐ旨は記載しない）。

## レビューフェーズ
- 差分の安全性（スコープ逸脱/秘匿情報流出/保護ブランチ操作）を自動チェックする。
- DoD充足を自動確認し、不足時は `STATUS: CHANGES_REQUESTED` を返して自動的に再実装フェーズへループする。
- 結論として `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED` を必ず出力し、DoD証跡の要約（実行コマンド/要点/結果の抜粋）をログへ記録する。

## ログ/監査
- すべての外部コマンドI/Oと要約をNDJSONに記録（ジョブID/トレースID付与）。
