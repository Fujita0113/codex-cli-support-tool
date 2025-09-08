# UI設計（概要）

## ビュー

- Dashboard: 現在フェーズ、進行度、ジョブログサマリ、緊急停止（REQ-26）。
- Order Preview: `docs/order/*.md` の最新/履歴、差分表示（REQ-26）。
- Terminal Launcher: ワークツリー直下で起動（REQ-18）。
- Scheduler Panel: 自動再開ON/OFF、同時実行上限（既定4）の設定、実行中/待機キューの可視化（REQ-26, REQ-35）。
  - 依存可視化: blocked/ready ステータスと依存先/依存元の簡易表示。
- Logs: NDJSONの検索/絞込/マスキング確認（REQ-30）。

## コンポーネント

- PhaseHeader: フェーズ名と状態（Idle/Running/Waiting/Error）。
- ActionBar: 完了/中断/スキップ/再試行ボタン（権限に応じて活性化）。
- MarkdownPane: Chromium WebView（Electron等） + markdown-it。
- DiffPane: 最新order vs 直前order の差分。

## インタラクション

- 「完了」押下でガード付き確認 → Orchestratorへ通知（REQ-08/19）。
  - 依存解除: 依存元タスクでの「完了」押下により、依存先タスクのblocked=falseへ遷移し、自動起動対象に昇格。
- 自動再開トグル: ONで起動時スキャンを有効化、OFFで手動起動のみ（REQ-12a）。
- 同時実行上限の設定: 1〜4の範囲で調整、即時適用（REQ-35）。
- エラー時は詳細＋再試行/スキップを提示（REQ-25）。
- フェーズ遷移時にトースト通知、ジョブIDを常時表示（REQ-30）。

## アクセシビリティ/国際化

- ショートカット: Enter=完了、Esc=中断、F5=再試行。
- 日本語UIを既定、英語リソースは将来対応。
