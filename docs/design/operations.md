# 運用/オブザーバビリティ（自動実行フロー）

- ログ: NDJSON（パス: `.logs/*.ndjson`）、1ファイル50MBでローテーション（REQ-30）。
- メトリクス: フェーズ所要時間、Codex応答時間、失敗率、再試行回数。
  - スケジューラ: 実行中ジョブ数、待機キュー長、起動時スキャン所要時間（REQ-35/12a）。
- アラート（将来）: 失敗連続・タイムアウト超過・ループ上限（REQ-29/32）。
- バックアップ: `docs/` と設定はZipでエクスポート。
- リカバリ: 途中フェーズからの再実行（idempotent設計）。
  - 起動時再開: `.wt/*` スキャンで未完了ワークツリーを自動投入、冪等に再実行（REQ-12a）。

## 権限境界と前処理（Preflight）

- Codexは`sudo`を使用しない。特権を要する操作（レポジトリ追加/apt install/OS設定変更等）は `docs/order/*` にユーザー手順としてのみ記載し、ユーザーが実行する。
- Preflight検査: 実行前に`command -v git/gh/node/pnpm`等で不足を検出し、不足があれば order 連番を生成/更新してユーザーに提示。完了後にDoD再チェックを自動実行する。
- ネットワーク実行: 署名付き配布元・許可リスト内のみ。`curl | bash -`は禁止（security.md参照）。

## Script Plan（postinstall安全化の運用）

流れ（pnpm想定）:
1) 依存取得: `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store --ignore-scripts`
2) 走査: ワークスペースの `package.json` から `scripts.postinstall/prepare/install` を抽出して Script Plan を生成
3) 分類: Safe / Ask / Deny（security.md の基準に従う）
4) 実行:
   - Auto: 非sudo・安全なものは即時自動実行（NDJSONに記録）。
   - Deferred: 非sudo・注意が必要なものは `docs/install/recipes.md` に集約し、依存エラー時に自動適用（許可不要）。
   - Order: `sudo` 等が必要なものは `docs/order/*` に直接出力（Codexは実行しない）。
5) 検証: DoDコマンド（test/lint/build）で再チェック、未達は提案を表示

NDJSONスキーマ（最小）:
- 必須: `ts, jobId, phase, cmd, argsMasked, cwd, exitCode, durationMs`
- 任意: `stdoutHash, stderrHash, sample`
  - 大量出力はハッシュ化し、冒頭数行のみサンプル保存

### エラーパターン照合とレシピ適用

- 依存エラー検知時は、標準出力/標準エラーから既知のエラーパターン（正規表現）を抽出し、`docs/install/recipes.md` 冒頭のマッピングに基づき Tags を解決する。
- 解決した Tags に一致するレシピの `Commands` を上から順に実行（非sudo・許可コマンドに限定）。
- 成功/失敗はNDJSONへ記録し、失敗時は次の候補を試行。候補が尽きたら最小限の提案をログに残す。

## セーフティモード運用（UX-first既定）

MVP注記: 本MVPではUX-first固定で運用する（モード切替は将来対応）。

- UX-first: 非sudoの依存取得（pnpm/pip）をCodexが自動実行。失敗時や条件不備は1回リトライ後、docs/orderへフォールバック。
- Balanced: 再現性条件（pnpm-lock.yaml、pipのハッシュ固定、venv）を満たす場合のみ実行。満たさない場合はdocs/orderへ。
- Strict: 依存取得は実行せず、必ずdocs/orderへ分離。

推奨コマンド（自動実行時）
- pnpm: `pnpm install --frozen-lockfile --prefer-offline --store-dir .pnpm-store`（必要に応じて `--ignore-scripts`）
- pip: `python -m venv .venv && . .venv/bin/activate && PIP_NO_INPUT=1 PIP_DISABLE_PIP_VERSION_CHECK=1 pip install -r requirements.txt --no-deps`

タイムアウト/リトライ
- 依存取得: 既定10分/最大1回リトライ（指数バックオフ）。それでも失敗したら order に落として手動へ。

## エンドツーエンドフロー

1) 要件入力と保存
   - ユーザーがUIに要件定義を貼り付け → `docs/requirements.md` を自動生成（そのままコピペ保存）。

2) AGENTS作成プロンプトの投下
   - 「サンプルを参考に本プロジェクト専用のAGENTS.mdを作成してください」を自動でAIツールに送信。
   - AIツールは常に“許可自動承認”オプションで起動（対話なし）。

3) 技術要件の策定
   - 「技術要件を選定して `docs/tech_requirements.md` に記載してください」を自動送信。

4) 環境構築手順の生成
   - 「技術要件を参考に初心者向けの手順を `docs/order/tech_requirements_order_001.md` に作成してください」を自動送信。
   - 注: `_order` を含むMarkdownはUIのユーザータスク欄にプレビュー表示される。`docs/order/*` には「ユーザーの介入が不可欠な最小限の手順」のみを記載し、自動実行可能な作業は記載しない（必要に応じて自動実行済みの注記を付ける）。

5) 自動実行（環境）
   - 手順は提示するが、可能な範囲は自動で実施し、検証も自動実行。人手は不要（権限やOS制約で自動化不可の箇所は警告を出してスキップ/再試行方針を提示）。

6) 検証・更新ループ
   - 完了ボタン押下後、「技術要件と照合して未完があれば `docs/order/tech_requirements_order_XXX.md` に更新してください」を自動送信。
   - 版管理ポリシー: 追記でも新規連番作成でも可（設定で選択）。UIは“最新のみ”または“新規のみ”を表示。

7) 設計/Issue生成フェーズ（自動）
   - コンテキストをクリア（新セッション）。
   - 「アーキテクトとして要件とコードを分析し、必要な作業用worktreeをセットアップしつつ、ジュニアでも迷わない詳細・安全なIssue群を gh で作成。未解決依存はトラッキングIssueにのみ記載。親トラッキングIssueを1つ作成。」を自動送信。

8) 実装フェーズの起動（自動）
   - 新規に作成された各ワークツリーへ移動し、タブを自動で開き、AIツールを自動起動。
   - 「割り当てIssueを gh で確認し、ワークフローに従い実装を開始」を自動送信し、自動実行。

9) レビュー→リワークの反復
   - 実装完了後にセッションをリセットして「実装をレビューしてください」を送信。
   - 不合格なら「修正方針を立ててください」→「その方針で実装してください」を自動連携し、再レビュー。
   - 合格判定は最終行トークン `STATUS: APPROVED|CHANGES_REQUESTED` を機械判定（UI）。

10) スモークテスト手順の作成
   - 合格後、「自分でもテストしたいので、`docs/order/smoke_test_{branch}.md` に作成してください」を自動送信。
   - `_order`/`smoke_test_*` はUIにプレビュー表示される。内容は「ユーザーの介入が不可欠な最小限の操作」に限定し、機械的に検証可能なチェックは自動実行前提とする。ターミナルを開くボタンは対象ワークツリーで起動。

11) スモークの自動評価
   - スモーク手順に基づく自動チェックを実行し、合否を自動判定。問題があれば自動で再実装/再試行または提案を生成。

12) 完了後の後処理（自動）
   - `gh issue close`（対象Issue群）
   - トラッキングIssue本文の更新
   - PRがある場合は `gh pr merge --merge`（保護ブランチ禁止条件などの前提を満たす場合）
    - `git worktree remove .wt/{branch}`（後片付け）

13) 繰り返し
   - 全タスク完了後、必要に応じて再びタスク作成フェーズへ。

補足:
- すべてのAI出力は日本語の自由テキスト（要約/箇条書き/コードブロック）で、人間可読を優先。
- UIは“_order を含むMarkdown”をユーザータスクとして扱い、最新・新規表示ポリシーは設定可能。
 - 各フェーズ間でAIセッション（コンテキスト）をリセットし、誤継承を防止。
