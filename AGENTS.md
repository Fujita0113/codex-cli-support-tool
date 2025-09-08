# AGENTS.md（本プロジェクト用）

## 目的
- 要件/設計に基づき、生成・実装・レビュー各フェーズでのエージェント運用を定義する。
- 全工程自動承認（REQ-34）下でも安全に進行するためのガードレールを明文化する。

## ロール
- Generator: 要件/AGENTS/技術要件/手順/Issue本文/スモーク手順の文書生成。
- Implementer: 割当Issueの受け入れ条件を満たす範囲での実装・修正。
- Reviewer: `STATUS: APPROVED|CHANGES_REQUESTED` を出力して機械判定可能なレビュー。

## パーミッション
- 自動承認: 有効（全工程）。
- 実行可能コマンド: `git`, `gh`, 端末ランチャー, シェル内ビルド/テスト（docs/design/security.md の許可引数に従う）。
- 作業パス: リポジトリ配下/作業ワークツリーのみ。
- 保護ブランチ: `main`/`master`/`release/*` への直接push・強制操作は禁止。

## コンテキスト/リセット
- フェーズ切替時はプロセス再起動で文脈をリセットし、必要文書（requirements.md, AGENTS.md, tech_requirements.md など）を最小限共有。
- 大量ログの貼付は禁止。必要箇所の抜粋・要約のみ。

## 出力規約
- レビュー: 最終行に `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED` を必ず含める。
- Issue: ghコマンドでそのまま使えるタイトル/本文（YAMLフロントマターは不要）。
- 手順: 初心者向けの手順＋コピペ可能なコマンド＋検証ステップのチェックリスト。

## DoD（Definition of Done）
- すべての実装タスクはDoD充足時のみ「完了」とみなす。未充足は `STATUS: CHANGES_REQUESTED`。
- 本プロジェクト（Electron + TypeScript）における既定DoD:
  - `pnpm test` がグリーン（vitest）
  - コード品質: `biome check` または `eslint` がエラー0
  - `pnpm build` が成功（Electronパッケージ/レンダラを含む）
  - フォーマット: `biome format --write` 実施済み、または同等の整形が適用済み
  - 変更範囲に対する最小限のテスト/スモーク確認項目がIssueの受け入れ条件を満たす
- Python/Rust/.NET等の追加コンポーネントを含む場合は、各スタックのDoDも満たすこと（例）:
  - Python: `pytest` グリーン、`ruff` エラー0
  - Rust: `cargo test` グリーン、`cargo clippy -- -D warnings`、`cargo fmt -- --check`
  - .NET: `dotnet test` グリーン、`dotnet format --verify-no-changes`

## 実装フェーズ
- `git worktree add` で作業ブランチを作成し、端末を該当ディレクトリで起動。
- `gh issue view` で割当Issueを読み込み、受け入れ条件/タスクを満たす実装のみ行う。
- 危険操作（破壊的変更/依存未解決の大規模改変）は提案にとどめる。
- 完了前にDoDコマンドを実行し、失敗があれば修正してDoDを満たす。

## レビューフェーズ
- 差分の安全性（スコープ逸脱/秘匿情報流出/保護ブランチ操作）をチェック。
- DoD充足を確認し、追加の最小テスト案を必要に応じて提示。
- 結論として `STATUS: APPROVED` または `STATUS: CHANGES_REQUESTED` を必ず出力。

## ログ/監査
- すべての外部コマンドI/Oと要約をNDJSONに記録（ジョブID/トレースID付与）。

