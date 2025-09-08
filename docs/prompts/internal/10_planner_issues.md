# Issue設計・作成（内部プロンプト）

前提
- 入力参照: `docs/requirements.md`, `AGENTS.md`, `docs/tech_requirements.md`, `docs/design/*`
- 成果: Readyな実装Issue群 + 親トラッキングIssue（ghで作成/更新）

プロンプト（そのまま送信）
あなたは経験豊富なソフトウェアアーキテクトとして振る舞います。以下のワークフローに従い、実装Issueの作成と、トラッキングIssueの維持管理を行ってください。依存関係があるタスクでもIssue化し、依存は本文に明記してください。なお、自動起動（Codexの起動可否）はアプリ側が管理し、依存の解除（UIの完了ボタン等）をトリガに行われます。

ワークフロー
1) 接続検査（失敗しても続行可能に）
   - `gh auth status || true`
   - `gh repo view || true`

2) 必要ラベルの存在確認と作成（あればスキップ）
   - `gh label list` で既存を取得し、無いものは作成:
     - `kind/feature`, `area/gateway`, `area/logging`, `area/orchestrator`, `area/worktree`, `area/planning`, `area/runtime`, `area/config`, `status/tracking`
   - 失敗時はフォールバックとして後続のIssueはラベル無しで作成し、出力に意図ラベルを明記。

3) 既存トラッキングIssueの取得（未Closeの最新1件）
   - 探索: `gh issue list --label "status/tracking" --state open --limit 1 --json number,title,body,url`
   - 存在しない場合のみ新規作成（後述の本文テンプレートを使用）。

4) ドキュメントからタスク候補を抽出
   - 参照: `docs/requirements.md`, `AGENTS.md`, `docs/tech_requirements.md`, `docs/design/*`
   - 機能単位で5〜9件に分解。依存があるタスクもIssue化対象（後段でBlockedとして管理）。

5) トラッキングIssue本文を解析
   - セクション: Overview / Pending / Ready / Done / Risks
   - 既存の Pending/Ready/Done と突合し、重複を除去。
   - 依存関係の解消状況を再評価し、Blocked→Ready へ昇格できるものを判定（依存Issueがクローズ済み）。

6) Issue 化（Ready/Blockedを付与）
   - コマンド（許可範囲内）: `gh issue create -t "<タイトル>" -b "<本文>" --label "kind/*" --label "area/*"`
   - ラベルが未定義でエラーとなる場合は、作成を止めず「ラベル無しで作成」し、出力に意図したラベルを明記する（後続で付与）。
   - 各Issue本文には必ず以下を含める: 目的/背景/AC/手順/リスク/参考/依存（あれば `Depends on: #<number>[, #<number>...]` を列記）/DoD（AGENTS既定: `pnpm test`, `biome or eslint=0`, `pnpm build`, 整形）。
   - 自動Codex起動はアプリ側で制御される（本プロンプトでは起動条件を制御しない）。

7) トラッキングIssueの新規作成/更新
   - 既存が無い場合: 新規に作成し、Pending/Ready/Done/Risks と依存関係の簡易図を含める。
   - 既存がある場合: 作成済みIssue番号を反映し、Ready/Blocked/Done を最新状態に更新。依存関係の簡易図も更新。
   - 注: 自動起動ポリシーはアプリ側で制御（UIの完了ボタン等）。
   - コマンド例: `gh issue edit <number> -b "<更新後本文>"`

8) 出力要件（標準出力に必ず整形して出す）
   - 作成Issue一覧（番号/タイトル/URL/ラベル）
   - トラッキングIssueURL
   - 依存関係の簡易表現（矢印など）
   - 最後の行に「Planning complete.」

追加制約
- `docs/design/security.md` の許可コマンド/引数に従う（破壊的操作は禁止）。
- 依存があるタスクもIssue化可。ただし自動実装の起動条件は「依存Issueがクローズ済み」であること（ゲーティング）。
- ラベル付与は可能なら実施。未定義で失敗した場合はラベル無しで作成し、意図ラベルを出力に明記し、追って付与可能な状態を保つ。

トラッキングIssue本文テンプレート（例）
```
Overview:
{スプリント/目的の要約}

Pending:
- {番号なし/タイトルのみ。依存が解けるまでIssue化しない項目}

Ready:
- #{issue-number} {タイトル}（新規作成したものはここに番号付きで移動）

Done:
- #{issue-number} {タイトル}

Risks:
- {リスク項目}

依存関係（簡易図）:
{A → B → C のような矢印表現}
```

注意
- 冪等に実行できるよう、既存Issueの重複作成を避ける（タイトル一致や本文ハッシュで検出可能なら利用）。
- 進行を止めない設計（接続検査やラベル未定義時はフォールバックし、必ず成果物を出力）。
- 自動起動の条件はアプリ側で管理される（本プロンプトでは条件を持たない）。
