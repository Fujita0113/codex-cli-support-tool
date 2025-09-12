# 環境構築手順（001）

対象: Windows 11 + WSL2 (Ubuntu 22.04) を既定、ネイティブLinuxは読み替えて実施。
目的: tech_requirements.md の要件を満たす最小環境を整える。

注記（この文書のスコープ）:
- 本ドキュメントには「ユーザーの介入が不可欠な最小限の操作（例: sudoパスワード入力やGUI操作）」のみを記載します。
- 自動実行可能な作業はツールが実施済みのため記載しません。必要に応じて「自動実行済み」と注記します。

---

## この手順のDoD（先に実行）
以下のコマンド/確認が「想定出力」に一致すれば、その項目は完了です。完了している項目は以降の該当ステップをスキップできます。

Windows 側（PowerShell）
- OS種別/バージョン（Windows 11）
  - GUI: 設定 → システム → バージョン情報 → Windows の仕様 に「Windows 11」と表示される
  - または PowerShell:
    ```powershell
    Get-ComputerInfo | Select-Object OsName,OsVersion
    ```
    想定出力例: `OsName : Microsoft Windows 11 ...`
- Windows Terminal
  ```powershell
  wt -v
  ```
  想定: バージョンが表示（例: `Windows Terminal 1.20.x`）
- WSL/ディストリ
  ```powershell
  wsl -l -v
  ```
  想定: `Ubuntu-22.04` が `VERSION 2`

WSL（Ubuntu 22.04）側
```bash
lsb_release -d        # 想定: Description: Ubuntu 22.04 LTS
git --version         # 想定: 2.40 以上
gh --version          # 想定: 2.50 以上
node -v               # 想定: v20.x
pnpm -v               # 想定: 9.x
```

DoDチェック結果
- [ ] Windows 11 確認済み
- [ ] Windows Terminal インストール済み
- [ ] WSL2 + Ubuntu-22.04 準備済み
- [ ] git >= 2.40 / gh >= 2.50
- [ ] node v20.x / pnpm 9.x

以降の手順は、上記チェックで×の項目のみ実施してください。

---

## 0. Windows 側の前提確認（必要な場合のみ）
1) Windows 11 の確認方法（どちらか）
- GUI: 設定 → システム → バージョン情報 → Windows の仕様 に「Windows 11」と表示
- PowerShell: `Get-ComputerInfo | Select-Object OsName,OsVersion` → OsName に Windows 11 を含む

2) Windows Terminal が未インストールの場合（PowerShell 管理者）
```powershell
winget install --id Microsoft.WindowsTerminal -e
```

3) WSL2 が未有効の場合（PowerShell 管理者）
```powershell
wsl --install -d Ubuntu-22.04
```
インストール後、Ubuntu 初回起動でユーザー作成まで完了させる。

---

## 1. WSL（Ubuntu 22.04）初期化（必要な場合のみ）
Ubuntu で次を実行:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential ca-certificates gnupg
```

---

## 2. GitHub CLI (gh) の導入（必要な場合のみ）
リポジトリ登録とインストール:
```bash
sudo mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | \
  sudo dd of=/etc/apt/keyrings/githubcli-archive-keyring.gpg
sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | \
  sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update && sudo apt install -y gh
```
認証（ブラウザ連携）:
```bash
gh auth login -s 'repo,read:org' -w
```

---

## 3. Node.js 20.x + pnpm 9 の導入（必要な場合のみ・手動）
この手順は`sudo`を使用します。Codexは自動実行しません（セキュリティ方針により特権操作はdocs/orderに分離）。

（推奨）署名付きレポジトリを追加してNode 20 LTSを導入（pipe-to-shell禁止）:
```bash
# 1) NodeSource GPGキーをキーリングへ登録（署名検証用）
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
  | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg

# 2) ソースリストを追加（signed-by指定）
echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" \
  | sudo tee /etc/apt/sources.list.d/nodesource.list > /dev/null

# 3) インストール
sudo apt update && sudo apt install -y nodejs
```

corepack/pnpm を有効化（こちらは非特権でOK）:
```bash
corepack enable
corepack prepare pnpm@9 --activate
```

---

## 4. リポジトリの配置（未クローンの場合のみ）
```bash
cd ~
mkdir -p ~/dev && cd ~/dev
# 例: 自身のフォーク/対象リポジトリ
# git clone https://github.com/<you>/codex-cli-support-tool.git
cd codex-cli-support-tool
```

---

## 5. Windows Terminal でワークツリーを開く（任意の手動確認）
アプリ実装後は自動で `wt -d {path}` を起動します。手動確認したい場合（Windows 側 PowerShell）:
```powershell
wt -d \\wsl$\Ubuntu-22.04\home\<あなたのユーザー名>\dev\codex-cli-support-tool
```
想定: 指定ディレクトリで Windows Terminal が開く。

---

## 6. GitHub 認証・接続確認（必要に応じて）
```bash
# 認証状態
gh auth status
# リポジトリ到達性（必要に応じて）
gh repo view --web || true
```

---

## 完了方法
DoD の全チェックが満たされたら「完了」です。

UIが未実装の場合の完了シグナル（CLI代替）
方法A: マーカーファイルを作成（推奨）
```bash
mkdir -p docs/order/_status
cat > docs/order/_status/tech_requirements_order_001.done.json <<'JSON'
{
  "done": true,
  "checklist": {
    "windows11": true,
    "terminal": true,
    "wsl2": true,
    "git_gh": true,
    "node_pnpm": true
  },
  "timestamp": "$(date -Iseconds)"
}
JSON
```
方法B: このチャットで「環境構築完了」と伝える（暫定）

次のステップ: 技術要件との照合を行い、不足があれば tech_requirements_order_002.md を作成します。
