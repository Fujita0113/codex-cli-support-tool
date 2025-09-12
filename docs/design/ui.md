# UI設計（概要・自動実行）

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

- ユーザー承認は不要。フェーズ遷移はシステムが自動判定して実行する。
  - 依存解除: 依存元タスクの完了をシステムが検知し、依存先タスクのblocked=falseへ更新して自動起動対象に昇格。
- 自動再開トグル: ONで起動時スキャンを有効化、OFFで手動起動のみ（REQ-12a）。
- 同時実行上限の設定: 1〜4の範囲で調整、即時適用（REQ-35）。
- エラー時は詳細＋自動再試行/必要に応じたスキップを実行（REQ-25）。
- フェーズ遷移時にトースト通知、ジョブIDを常時表示（REQ-30）。

## アクセシビリティ/国際化

- ショートカット: Esc=中断、F5=再試行（監視・介入用）。
- 日本語UIを既定、英語リソースは将来対応。
