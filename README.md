# 🌾 農場民宿收支紀錄系統

> 現代化、響應式的網頁記帳應用，專為結合「民宿住宿」與「農特產品銷售」的休閒農業經營者設計。

![React](https://img.shields.io/badge/React-18.2-blue?logo=react)
![Firebase](https://img.shields.io/badge/Firebase-Cloud%20Firestore-orange?logo=firebase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.3-38B2AC?logo=tailwind-css)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)

## ✨ 功能特色

### 核心功能
- 🔐 **安全登入系統** - 密碼保護的管理員登入，狀態記錄於 localStorage
- 📊 **財務總覽儀表板** - 即時顯示總收入、總支出、目前結餘的視覺化卡片
- 📝 **收支紀錄管理 (CRUD)** - 新增、讀取、更新、刪除收支項目
- 📈 **月統計損益分析** - 圓餅圖顯示分類佔比、長條圖呈現趨勢
- 📱 **響應式設計** - 支援手機、平板、電腦各種裝置

### 分類管理
**收入類別：**
- 🏠 民宿訂房
- 🌾 農產品銷售
- 🎯 體驗活動
- 🍽️ 餐飲收入
- 💰 其他收入

**支出類別：**
- 👥 人事費用
- 🧼 日常消耗品
- 🌱 農業資材
- 🔧 設備維護
- 💡 水電瓦斯
- 📢 行銷費用
- 📝 其他支出

## 🚀 快速開始

### 前置需求
- Node.js 18+ 
- npm 或 yarn
- Firebase 帳號

### 安裝步驟

1. **複製專案**
```bash
git clone <your-repo-url>
cd farm-bookkeeping-system
```

2. **安裝依賴**
```bash
npm install
```

3. **設定 Firebase**
   - 前往 [Firebase Console](https://console.firebase.google.com/) 建立新專案
   - 啟用 Firestore Database
   - 取得專案設定並填入 `.env` 檔案

```bash
cp .env.example .env
```

編輯 `.env` 檔案：
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_ADMIN_PASSWORD=your_secure_password
```

4. **Firestore 安全規則設定**

在 Firebase Console > Firestore Database > 規則，設定：
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /transactions/{transactionId} {
      allow read, write: if true; // 開發用，生產環境請加上身份驗證
    }
  }
}
```

5. **啟動開發伺服器**
```bash
npm run dev
```

6. **開啟瀏覽器**
   訪問 http://localhost:3000

## 📁 專案結構

```
farm-bookkeeping-system/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── Card.jsx           # 統計卡片元件
│   │   ├── Dashboard.jsx      # 總覽儀表板
│   │   ├── Login.jsx          # 登入頁面
│   │   ├── MonthlyReport.jsx  # 月統計分析
│   │   ├── Navbar.jsx         # 導覽列
│   │   ├── TransactionForm.jsx   # 收支表單
│   │   └── TransactionList.jsx   # 紀錄列表
│   ├── contexts/
│   │   └── AuthContext.jsx    # 認證狀態管理
│   ├── styles/
│   │   └── index.css          # 全域樣式
│   ├── App.jsx                # 主應用程式
│   ├── firebase.js            # Firebase 設定
│   └── main.jsx               # 進入點
├── .env.example               # 環境變數範本
├── index.html
├── package.json
├── README.md
├── tailwind.config.js
└── vite.config.js
```

## 🔧 技術架構

| 類別 | 技術 |
|------|------|
| 前端框架 | React 18 + Vite |
| 樣式 | Tailwind CSS |
| 圖表 | Recharts |
| 日期處理 | date-fns |
| 後端/資料庫 | Firebase (Firestore) |
| 部署 | Vercel / Firebase Hosting |

## 📊 資料庫結構

### transactions 集合
```javascript
{
  id: string,           // 自動生成
  type: 'income' | 'expense',
  category: string,     // 分類 ID
  categoryName: string, // 分類名稱
  categoryIcon: string, // 分類圖示
  amount: number,       // 金額
  date: Timestamp,      // 日期
  note: string,         // 備註 (選填)
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 🎯 使用流程

1. **登入系統**
   - 使用預設密碼 `farm123`（或您在 `.env` 設定的密碼）

2. **記錄收支**
   - 點選「新增收支」
   - 選擇類型（收入/支出）
   - 選擇分類
   - 輸入金額與日期
   - 可選填備註

3. **查看總覽**
   - 首頁儀表板顯示即時統計
   - 最近交易紀錄列表

4. **管理紀錄**
   - 進入「紀錄列表」
   - 可使用篩選、搜尋功能
   - 點選編輯或刪除按鈕

5. **分析報表**
   - 切換到「月統計分析」
   - 選擇查詢月份
   - 查看圓餅圖與趨勢圖
   - 可匯出 CSV 報表

## 🚀 部署

### 部署到 Vercel

1. 推送程式碼到 GitHub
2. 前往 [Vercel](https://vercel.com) 建立新專案
3. 連結 GitHub Repository
4. 設定環境變數（與 `.env` 相同）
5. 部署！

### 部署到 Firebase Hosting

```bash
# 安裝 Firebase CLI
npm install -g firebase-tools

# 登入
firebase login

# 初始化
firebase init hosting

# 建置專案
npm run build

# 部署
firebase deploy
```

## 🔮 未來擴充功能

- [ ] 收據/發票影像上傳 (Firebase Storage)
- [ ] 資料匯出 Excel 格式
- [ ] 預算警戒通知機制
- [ ] 多使用者權限管理
- [ ] 庫存管理功能
- [ ] 客戶訂房管理

## 📝 授權

MIT License © 2024 Farm Bookkeeping System

---

<p align="center">
  Made with ❤️ for Farm & Homestay Owners
</p>