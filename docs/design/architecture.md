# アーキテクチャ概要

- 目的: REQ-01〜REQ-35 を満たす半自動オーケストレーションを安全に提供する。

## コンポーネント

- UI (Web/Electron等):
  - フェーズ/ステータス表示、orderプレビュー、完了/中断/スキップ、ターミナル起動。
- Orchestrator:
  - フェーズ状態機械、ジョブ管理、連番ドキュメント生成、ループ制御（REQ-29）。
- Scheduler/Worktree Scanner:
  - `.wt/*` の走査と自動再開（REQ-12a/12b）、同時実行上限とキュー管理（REQ-35）。
  - 依存ゲーティング: アプリ内部の依存フラグ（blocked）を解釈し、blocked=true は起動対象から除外して待機。UIの完了ボタン押下で解除。
- Codex Runner:
  - 全工程自動承認（REQ-34）。用途切替で文脈リセット。プロンプト生成/プロセス管理/タイムアウト（REQ-32）。
- Git/GitHub Gateway:
  - ホワイトリスト実装（REQ-23）、ghコマンド実行と結果の構造化。
- Worktree Manager:
  - 分岐/命名規約（REQ-27）、端末エミュレータ起動（REQ-12）。
- Persistence:
  - SQLite（ジョブ/ステップ/ドキュメント索引）、config.json、資格情報参照（REQ-24）。
- Logging/Audit:
  - NDJSON、ローテーション、マスキング（REQ-30）。

## フェーズ状態機械（概念）

Idle → 要件取り込み → AGENTS生成 → 技術要件 → 環境手順（待機） → タスク生成 → 作業開始 → レビュー → スモーク（待機） → マージ/クリーンアップ → 次タスク → Idle

- 各遷移でエラーは Retry/Skip/Abort の分岐（REQ-25/32）。
- 起動時フック: Idle に入った直後に Scheduler が `.wt/*` を走査し、未完了ワークツリーを同時実行上限内で「作業開始」へ投入（REQ-12a, REQ-35）。
 - 依存ゲート: blocked のワークツリーは投入せず、UIの完了押下イベントで unblocked（blocked=false）になったものを投入。

## シーケンス（例）: タスク生成〜実装開始

1. Orchestrator: Codex(生成)を起動しIssue本文を生成（REQ-09）。
2. GH Gateway: `gh issue create` でIssue登録（REQ-09/10）。
3. Worktree: `git worktree add` で作業ツリー作成（REQ-12/27）。
4. UI: 設定済み端末エミュレータで該当ディレクトリを起動（REQ-12）。
5. Codex(実装): ghで割当Issueを取得し実装開始（REQ-13）。

## シーケンス（例）: 自動再開（起動時）

1. 起動: Orchestrator が Idle に遷移。
2. Scheduler: `.wt/*` を走査し、`feature/iss-<number>-<slug>` から Issue 番号を解決（REQ-27）。
3. Scheduler: blocked=false のみを実行キューへ。同時実行上限（既定4、REQ-35）に従って先頭N件を投入。blocked=true は保留キュー。
4. Runner: 各ワークツリー直下で Codex(実装) を起動し、ghからIssue参照して再開（REQ-12a/13）。
5. UI: 自動再開のON/OFFと上限設定、キューの可視化（REQ-26）。

## シーケンス（例）: 依存解除→自動起動

1. ユーザー: 依存元タスクで「完了」ボタン押下。
2. Orchestrator: 該当タスクに依存しているタスクの blocked を false に更新。
3. Scheduler: 空きスロットがあれば該当タスクを実行キューへ投入し、Codex(実装) を自動起動。

## 依存関係

- UIはOrchestratorの状態を監視し、操作イベントを送信。
- OrchestratorはGateway/Runner/Managerへ命令、結果をログ記録。

## 非機能の落とし込み

- 並列実行: キュー＋セマフォ（最大4）（REQ-35）。
- タイムアウト: 子プロセスごとに既定値＋上書き可（REQ-32）。
- リカバリ: 起動時に最後のジョブを再開（要idempotent実装）。
