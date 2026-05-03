// Firebase 初始化模組
console.log('正在載入 firebase.js...')

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// 檢查環境變數
console.log('檢查環境變數...')
console.log('VITE_FIREBASE_API_KEY:', import.meta.env.VITE_FIREBASE_API_KEY ? '已設定' : '❌ 未設定')
console.log('VITE_FIREBASE_PROJECT_ID:', import.meta.env.VITE_FIREBASE_PROJECT_ID ? '已設定' : '❌ 未設定')

const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID'
]

const missingVars = requiredEnvVars.filter(varName => !import.meta.env[varName])

if (missingVars.length > 0) {
  console.error('❌ 缺少 Firebase 環境變數:', missingVars)
}

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

console.log('Firebase 設定物件:', {
  apiKey: firebaseConfig.apiKey ? '✅' : '❌',
  authDomain: firebaseConfig.authDomain ? '✅' : '❌',
  projectId: firebaseConfig.projectId ? '✅' : '❌',
  storageBucket: firebaseConfig.storageBucket ? '✅' : '❌',
  messagingSenderId: firebaseConfig.messagingSenderId ? '✅' : '❌',
  appId: firebaseConfig.appId ? '✅' : '❌'
})

// Initialize Firebase
let app = null
let db = null
let auth = null
let storage = null

try {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error('Firebase 設定不完整，請檢查 .env 檔案')
  }
  
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  auth = getAuth(app)
  storage = getStorage(app)
  
  console.log('✅ Firebase 初始化成功!')
  
  // 啟用離線持久化（可選）
  enableIndexedDbPersistence(db).catch((err) => {
    console.warn('離線持久化設定失敗（非嚴重錯誤）:', err.message)
  })
  
} catch (error) {
  console.error('❌ Firebase 初始化失敗:', error.message)
  console.error('錯誤詳情:', error)
}

// Collection references
export const COLLECTIONS = {
  TRANSACTIONS: 'transactions',
  USERS: 'users',
  SETTINGS: 'settings'
}

// Default categories
export const DEFAULT_CATEGORIES = {
  income: [
    { id: 'homestay', name: '民宿訂房', icon: '🏠' },
    { id: 'farm_product', name: '農產品銷售', icon: '🌾' },
    { id: 'experience', name: '體驗活動', icon: '🎯' },
    { id: 'restaurant', name: '餐飲收入', icon: '🍽️' },
    { id: 'other_income', name: '其他收入', icon: '💰' }
  ],
  expense: [
    { id: 'personnel', name: '人事費用', icon: '👥' },
    { id: 'consumables', name: '日常消耗品', icon: '🧼' },
    { id: 'farm_materials', name: '農業資材', icon: '🌱' },
    { id: 'equipment', name: '設備維護', icon: '🔧' },
    { id: 'utilities', name: '水電瓦斯', icon: '💡' },
    { id: 'marketing', name: '行銷費用', icon: '📢' },
    { id: 'other_expense', name: '其他支出', icon: '📝' }
  ]
}

export { db, auth, storage }
export default app