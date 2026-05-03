# 🚀 完整部署指南：從虛擬環境到正式上線

本指南將帶領您從頭開始，使用 Node.js 版本管理工具建立虛擬環境，一直到成功部署到 Vercel。

---

## 📋 目錄

1. [環境準備](#1-環境準備)
2. [Node.js 虛擬環境設定](#2-nodejs-虛擬環境設定)
3. [安裝專案相依套件](#3-安裝專案相依套件)
4. [Firebase 設定](#4-firebase-設定)
5. [本地開發與測試](#5-本地開發與測試)
6. [部署到 Vercel](#6-部署到-vercel)
7. [常見問題排解](#7-常見問題排解)

---

## 1. 環境準備

### 必要條件檢查清單

- [ ] Git 已安裝（`git --version` 確認）
- [ ] 文字編輯器（推薦 VS Code）
- [ ] 瀏覽器（Chrome / Edge / Firefox）
- [ ] Firebase 帳號（免費申請）
- [ ] GitHub 帳號（用於版本控制）
- [ ] Vercel 帳號（免費申請，可用 GitHub 登入）

---

## 2. Node.js 虛擬環境設定

### 2.1 安裝 Node.js 版本管理工具

建議使用 **fnm**（Fast Node Manager）或 **nvm**（Node Version Manager）來管理 Node.js 版本。

#### 選項 A：使用 fnm（推薦，速度較快）

**Windows (PowerShell):**
```powershell
# 安裝 fnm
winget install Schniz.fnm

# 重新開啟 PowerShell 後，設定環境變數
fnm env --use-on-cd | Out-String | Invoke-Expression

# 安裝 Node.js 18
fnm install 18
fnm use 18
```

**macOS / Linux:**
```bash
# 安裝 fnm
curl -fsSL https://fnm.vercel.app/install | bash

# 重新載入設定
source ~/.bashrc  # 或 ~/.zshrc

# 安裝 Node.js 18
fnm install 18
fnm use 18
```

#### 選項 B：使用 nvm

**macOS / Linux:**
```bash
# 安裝 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重新載入設定
source ~/.bashrc  # 或 ~/.zshrc

# 安裝 Node.js 18
nvm install 18
nvm use 18
```

**Windows:**
下載 [nvm-windows](https://github.com/coreybutler/nvm-windows/releases) 安裝程式，然後：
```powershell
nvm install 18.20.0
nvm use 18.20.0
```

### 2.2 驗證安裝

```bash
# 確認 Node.js 版本
node --version
# 應該顯示 v18.x.x

# 確認 npm 版本
npm --version
# 應該顯示 9.x.x 或 10.x.x
```

### 2.3 設定專案 Node.js 版本（可選但推薦）

在專案根目錄建立 `.nvmrc` 檔案：

```bash
echo "18" > .nvmrc
```

這樣之後進入專案時，只需執行：
```bash
fnm use  # 或 nvm use
```

就會自動切換到正確的 Node.js 版本。

---

## 3. 安裝專案相依套件

### 3.1 進入專案目錄

```bash
# 如果您還沒有複製專案
git clone <您的專案網址>
cd farm-bookkeeping-system

# 或如果您已經在專案目錄中
cd farm-bookkeeping-system
```

### 3.2 確認 Node.js 版本

```bash
node --version
# 確認是 v18.x.x
```

### 3.3 安裝相依套件

```bash
# 使用 npm（推薦）
npm install

# 或如果您使用 yarn
yarn install

# 或如果您使用 pnpm
pnpm install
```

這個過程會根據 `package.json` 安裝所有必要的套件，包括：
- React 18
- Firebase SDK
- Recharts（圖表庫）
- Tailwind CSS
- Vite
- 其他輔助套件

**安裝完成後**，您會看到 `node_modules` 資料夾被建立。

### 3.4 驗證安裝

```bash
# 列出已安裝的套件
npm list --depth=0
```

應該會看到類似這樣的輸出：
```
farm-bookkeeping-system@1.0.0 /path/to/project
├── firebase@10.7.0
├── lucide-react@0.294.0
├── react@18.2.0
├── react-dom@18.2.0
├── react-router-dom@6.20.0
├── recharts@2.10.0
├── tailwindcss@3.3.6
└── vite@5.0.0
```

---

## 4. Firebase 設定

### 4.1 建立 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 點擊「建立專案」
3. 輸入專案名稱（例如：`farm-bookkeeping-demo`）
4. 選擇「不要啟用 Google Analytics」（或啟用，視需求而定）
5. 等待專案建立完成

### 4.2 啟用 Firestore Database

1. 在左側選單點擊「Firestore Database」
2. 點擊「建立資料庫」
3. 選擇「測試模式」（開發用）或「鎖定模式」（生產用）
4. 選擇資料庫位置（建議選擇 `asia-east1` 或 `asia-northeast1` 較接近台灣）
5. 點擊「啟用」

### 4.3 設定 Firestore 安全規則

1. 在 Firestore Database 頁面，點擊「規則」分頁
2. 貼上以下規則：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /transactions/{transactionId} {
      allow read, write: if true;
    }
    match /users/{userId} {
      allow read, write: if true;
    }
    match /settings/{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. 點擊「發布」

⚠️ **注意**：這些規則允許任何人讀寫，僅適用於開發測試。生產環境請加上身份驗證！

### 4.4 取得 Firebase 設定

1. 點擊專案設定（齒輪圖示）>「專案設定」
2. 在「一般」分頁，捲動到「您的應用程式」區塊
3. 點擊「</>」圖示（網頁應用程式）
4. 輸入應用程式暱稱（例如：`farm-web`）
5. 點擊「註冊應用程式」
6. **複製** `firebaseConfig` 物件中的值

### 4.5 設定環境變數

在專案根目錄建立 `.env` 檔案：

```bash
# 複製範本檔案
cp .env.example .env

# 或使用編輯器建立
notepad .env  # Windows
code .env     # VS Code
```

編輯 `.env` 檔案，填入您的 Firebase 設定：

```env
VITE_FIREBASE_API_KEY=AIzaSyB...（您的 apiKey）
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# 管理員密碼（請改成您自己的強密碼）
VITE_ADMIN_PASSWORD=farm123
```

**重要**：`.env` 檔案已經在 `.gitignore` 中，不會被推送到 GitHub，請妥善保管！

---

## 5. 本地開發與測試

### 5.1 啟動開發伺服器

```bash
npm run dev
```

您應該會看到類似這樣的輸出：
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.x.x:3000/
  ➜  press h + enter to show help
```

### 5.2 在瀏覽器中開啟

開啟瀏覽器，訪問：
```
http://localhost:3000
```

### 5.3 測試功能

1. **登入測試**
   - 輸入密碼：`farm123`（或您在 `.env` 設定的密碼）
   - 點擊「登入系統」

2. **新增收支測試**
   - 點擊「新增收支」
   - 選擇類型：收入
   - 選擇分類：民宿訂房
   - 輸入金額：5000
   - 點擊「新增紀錄」

3. **查看儀表板**
   - 返回「總覽儀表板」
   - 確認卡片顯示正確

4. **檢查 Firebase 資料**
   - 回到 Firebase Console
   - 進入 Firestore Database
   - 確認 `transactions` 集合中有資料

### 5.4 建置生產版本（本地測試）

```bash
npm run build
```

這會在 `dist` 資料夾中建立生產版本。如果沒有錯誤，表示建置成功。

---

## 6. 部署到 Vercel

### 6.1 建立 GitHub Repository

1. 前往 [GitHub](https://github.com) 並登入
2. 點擊右上角的「+」>「New repository」
3. 輸入 Repository 名稱：`farm-bookkeeping-system`
4. 選擇「Public」或「Private」（都可以）
5. 點擊「Create repository」

### 6.2 推送程式碼到 GitHub

```bash
# 初始化 Git（如果還沒有）
git init

# 加入所有檔案
git add .

# 提交變更
git commit -m "Initial commit: Farm bookkeeping system"

# 連結到 GitHub（替換成您的 repository URL）
git remote add origin https://github.com/您的帳號/farm-bookkeeping-system.git

# 推送程式碼
git branch -M main
git push -u origin main
```

### 6.3 連結 Vercel

1. 前往 [Vercel](https://vercel.com) 並登入（可用 GitHub 帳號登入）
2. 點擊「Add New...」>「Project」
3. 在「Import Git Repository」中找到 `farm-bookkeeping-system`
4. 點擊「Import」

### 6.4 設定環境變數

1. 在設定頁面，展開「Environment Variables」
2. 逐一加入以下變數：

| 名稱 | 值 |
|------|-----|
| `VITE_FIREBASE_API_KEY` | 您的 API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | 您的 Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | 您的 Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | 您的 Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | 您的 Sender ID |
| `VITE_FIREBASE_APP_ID` | 您的 App ID |
| `VITE_ADMIN_PASSWORD` | 您的管理員密碼 |

3. 確認 Framework Preset 是「Vite」
4. 點擊「Deploy」

### 6.5 等待部署完成

Vercel 會自動：
1. 安裝相依套件 (`npm install`)
2. 建置專案 (`npm run build`)
3. 部署到全球 CDN

部署完成後，您會看到類似這樣的網址：
```
https://farm-bookkeeping-system.vercel.app
```

### 6.6 驗證部署

1. 點擊 Vercel 提供的網址
2. 測試登入功能
3. 測試新增收支
4. 確認資料同步到 Firebase

---

## 7. 常見問題排解

### 問題 1：npm install 失敗

**症狀**：
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE could not resolve
```

**解決方案**：
```bash
# 清除 npm 快取
npm cache clean --force

# 刪除 node_modules
rm -rf node_modules  # macOS/Linux
rmdir /s node_modules  # Windows

# 重新安裝
npm install
```

### 問題 2：Firebase 連線失敗

**症狀**：Console 顯示 Firebase 錯誤，資料無法載入

**解決方案**：
1. 確認 `.env` 檔案存在且設定正確
2. 確認 Firestore 規則已發布
3. 檢查瀏覽器 Console 的錯誤訊息

### 問題 3：Vercel 部署失敗

**症狀**：Build 失敗，顯示紅色錯誤

**解決方案**：
1. 檢查環境變數是否都已設定
2. 確認 `package.json` 中的 `build` 指令正確
3. 查看 Vercel 的 Build Logs 找出錯誤

### 問題 4：本地開發時畫面空白

**解決方案**：
1. 檢查瀏覽器 Console 是否有 JavaScript 錯誤
2. 確認 `.env` 檔案設定正確
3. 嘗試清除瀏覽器快取

### 問題 5：Node.js 版本不符

**症狀**：
```
error: The engine "node" is incompatible with this module
```

**解決方案**：
```bash
# 使用 fnm/nvm 切換正確版本
fnm use 18
# 或
nvm use 18
```

---

## ✅ 部署後檢查清單

- [ ] 網站可以正常訪問
- [ ] 登入功能正常
- [ ] 可以新增收支紀錄
- [ ] 儀表板顯示正確
- [ ] 月統計報表正常顯示
- [ ] 資料確實儲存到 Firebase
- [ ] CSV 匯出功能正常
- [ ] 手機版畫面正常

---

## 🎉 恭喜！

您現在擁有一個完整運作的「農場民宿收支紀錄系統」！

如需更新網站，只需：
1. 在本機修改程式碼
2. `git add . && git commit -m "更新內容" && git push`
3. Vercel 會自動重新部署！

---

**需要協助？** 請參考：
- [Vite 官方文件](https://vitejs.dev/)
- [Firebase 官方文件](https://firebase.google.com/docs)
- [Vercel 官方文件](https://vercel.com/docs)
- [Tailwind CSS 官方文件](https://tailwindcss.com/docs)