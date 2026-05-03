import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS, DEFAULT_CATEGORIES } from './firebase'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Login'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import MonthlyReport from './components/MonthlyReport'
import { Sprout, Leaf } from 'lucide-react'

// Main App Content Component
const AppContent = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const [currentView, setCurrentView] = useState('dashboard')
  const [firebaseStatus, setFirebaseStatus] = useState('checking')

  useEffect(() => {
    if (db) {
      setFirebaseStatus('connected')
    } else {
      setFirebaseStatus('disconnected')
    }
  }, [])

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-farm-pattern">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
            <Sprout className="absolute inset-0 m-auto w-8 h-8 text-emerald-600" />
          </div>
          <p className="text-slate-600 font-medium">系統載入中...</p>
          <p className="text-slate-400 text-sm mt-1">請稍候</p>
        </div>
      </div>
    )
  }

  // Show Firebase error if not connected
  if (firebaseStatus === 'disconnected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-farm-pattern p-4">
        <div className="glass-card rounded-3xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-4">
            連線失敗
          </h1>
          <p className="text-slate-600 mb-6">
            無法連接到 Firebase 資料庫，請檢查設定。
          </p>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-shadow"
          >
            重新整理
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
        return <Dashboard onViewAll={() => setCurrentView('list')} />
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
        return <Dashboard onViewAll={() => setCurrentView('list')} />
    }
  }

  return (
    <div className="min-h-screen bg-farm-pattern">
      <Navbar currentView={currentView} setView={setCurrentView} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {renderView()}
      </main>
      
      {/* 美化頁腳 */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-600">
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-1.5 rounded-lg">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium">農場民宿收支紀錄系統 v1.0</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                系統正常運作
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span>© 2024 版權所有</span>
            </div>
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
