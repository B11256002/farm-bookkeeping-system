# ⚡ 快速開始

## 一鍵啟動步驟

### 1. 切換 Node.js 版本（使用虛擬環境）

```bash
# 使用 fnm（推薦）
fnm install 18
fnm use 18

# 或使用 nvm
nvm install 18
nvm use 18

# 驗證版本
node --version  # 應該顯示 v18.x.x
```

### 2. 安裝套件

```bash
npm install
```

### 3. 設定 Firebase（重要！）

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 建立新專案
3. 啟用 Firestore Database
4. 複製專案設定
5. 建立 `.env` 檔案並填入設定：

```bash
cp .env.example .env
# 編輯 .env 檔案
```

### 4. 啟動開發伺服器

```bash
npm run dev
```

5. 開啟瀏覽器訪問 `http://localhost:3000`
6. 使用密碼 `farm123` 登入

---

## 常用指令

| 指令 | 說明 |
|------|------|
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 建置生產版本 |
| `npm run preview` | 預覽生產版本 |

---

## 🚀 部署

詳細部署步驟請參考 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)