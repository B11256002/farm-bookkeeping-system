import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS, DEFAULT_CATEGORIES } from './firebase'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Login'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import MonthlyReport from './components/MonthlyReport'
import { Sprout } from 'lucide-react'

// Main App Content Component
const AppContent = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const [currentView, setCurrentView] = useState('dashboard')
  const [firebaseStatus, setFirebaseStatus] = useState('checking')

  useEffect(() => {
    console.log('App 載入中...')
    console.log('Firebase db 物件:', db)
    
    if (db) {
      console.log('✅ Firebase db 已連線')
      setFirebaseStatus('connected')
    } else {
      console.error('❌ Firebase db 未連線')
      setFirebaseStatus('disconnected')
    }
  }, [])

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-primary-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
            <Sprout className="absolute inset-0 m-auto w-6 h-6 text-primary-600" />
          </div>
          <p className="text-slate-600">載入中...</p>
        </div>
      </div>
    )
  }

  // Show Firebase error if not connected
  if (firebaseStatus === 'disconnected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-rose-200 p-8 max-w-md w-full">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h1 className="text-xl font-bold text-slate-800 text-center mb-4">
            Firebase 連線失敗
          </h1>
          <p className="text-slate-600 mb-4 text-center">
            無法連接到 Firebase 資料庫。
          </p>
          <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 mb-4">
            <p className="font-medium mb-2">請檢查：</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>專案根目錄是否有 <code className="bg-white px-1 rounded">.env</code> 檔案</li>
              <li><code className="bg-white px-1 rounded">.env</code> 檔案內容是否正確</li>
              <li>是否已重新啟動開發伺服器</li>
            </ol>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            重新整理頁面
          </button>
        </div>
      </div>
    )
  }

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login />
  }

  // Render current view
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />
      case 'add':
        return (
          <div className="max-w-2xl mx-auto">
            <TransactionForm onSuccess={() => setCurrentView('dashboard')} />
          </div>
        )
      case 'list':
        return <TransactionList />
      case 'report':
        return <MonthlyReport />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar currentView={currentView} setView={setCurrentView} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderView()}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-primary-600" />
              <span>農場民宿收支紀錄系統 v1.0</span>
            </div>
            <p>© 2024 Farm Bookkeeping System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Root App Component
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App