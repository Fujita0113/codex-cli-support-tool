# Issue設計・作成（内部プロンプト）

前提
- 入力参照: `docs/requirements.md`, `AGENTS.md`, `docs/tech_requirements.md`, `docs/design/*`
- 成果: Readyな実装Issue群 + 親トラッキングIssue（ghで作成）

プロンプト（そのまま送信）
あなたは、経験豊富なソフトウェアアーキテクトとして振る舞ってください。あなたのタスクは、提示された要件と既存のコードベースを分析し、必要な作業用ディレクトリ（worktree）をセットアップした上で、ジュニアエンジニアでも迷わず実装に着手できる、詳細かつ安全なGitHub Issueをghコマンドで任意の数作成することです。なお、未実装のタスクに依存するタスクはトラッキングissueにのみ記載の上、今回はissue化しないでください。最終的に、すべての実装タスクを管理するための親となる「トラッキングIssue」を1つghコマンドで作成してください。
追加制約:
- `docs/design/security.md` の許可コマンド/引数に従う。破壊的操作は禁止。
- 各Issue本文に「目的/背景/AC/手順/リスク/参考/DoD（AGENTS既定）」を含める。
- ラベル: `kind/*`, `area/*`, `status/tracking` を適切に付与。
出力:
- 作成したIssue番号/URL一覧と、親トラッキングIssueURL、依存簡易グラフ。最後に `Planning complete.` を記載。
