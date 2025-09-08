# フェーズ状態遷移（ドラフト）

## 状態一覧
- Idle
- 要件取り込み
- AGENTS生成
- 技術要件決定
- 環境手順（待機）
- タスク生成
- 作業開始
- レビュー
- スモーク（待機）
- マージ/クリーンアップ
- 次タスクへ

## 遷移（条件）
- Idle → 要件取り込み: ユーザーが要件を貼付
- 要件取り込み → AGENTS生成: docs/requirements.md 生成成功
- AGENTS生成 → 技術要件決定: AGENTS.md 生成成功
- 技術要件決定 → 環境手順（待機）: tech_requirements.md 生成成功
- 環境手順（待機） → タスク生成: ユーザー「完了」押下 ∧ 整合チェックPass（不足あればorder連番）
- タスク生成 → 作業開始: Issue群作成成功（未解決依存はTrackingにPending）
- 作業開始 → レビュー: 実装タスク完了
- レビュー → スモーク（待機）: STATUS: APPROVED
- レビュー → 作業開始: STATUS: CHANGES_REQUESTED（再実装）
- スモーク（待機） → マージ/クリーンアップ: ユーザー「完了」押下
- マージ/クリーンアップ → 次タスクへ: Issue Close/PR Merge/WT cleanup 成功
- 次タスクへ → Idle: すべての実装Issueがクローズ

## エラー分岐
- いずれの状態でも: Retry / Skip / Abort を提供。
- ネットワーク断: GH操作を保留、UIに保留表示。
- ループ上限（order連番など）到達時: ユーザー判断へフォールバック。

