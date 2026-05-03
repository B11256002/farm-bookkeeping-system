import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS } from '../firebase'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { format, startOfMonth, endOfMonth, isSameMonth } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import Card from './Card'
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar,
  AlertCircle,
  Sprout,
  Package,
  Home,
  ArrowRight
} from 'lucide-react'

const Dashboard = ({ onViewAll }) => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    monthIncome: 0,
    monthExpense: 0,
    monthBalance: 0
  })
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [budgetWarning, setBudgetWarning] = useState(false)

  useEffect(() => {
    // Subscribe to transactions
    const q = collection(db, COLLECTIONS.TRANSACTIONS)
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      // Calculate all-time stats
      const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
      
      const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

      // Calculate current month stats
      const now = new Date()
      const monthTransactions = transactions.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date)
        return isSameMonth(tDate, now)
      })

      const monthIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
      
      const monthExpense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

      setStats({
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        monthIncome,
        monthExpense,
        monthBalance: monthIncome - monthExpense
      })

      // Check budget warning (expense > 80% of income)
      if (monthIncome > 0 && monthExpense > monthIncome * 0.8) {
        setBudgetWarning(true)
      } else {
        setBudgetWarning(false)
      }

      // Get recent 5 transactions
      const sorted = transactions
        .sort((a, b) => {
          const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date)
          const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date)
          return dateB - dateA
        })
        .slice(0, 5)
      
      setRecentTransactions(sorted)
      setLoading(false)
    }, (error) => {
      console.error('Error fetching transactions:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const formatDate = (timestamp) => {
    if (!timestamp) return '-'
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return format(date, 'MM/dd', { locale: zhTW })
  }

  // 快速統計
  const quickStats = [
    { icon: Home, label: '民宿收入', value: recentTransactions.filter(t => t.category === 'homestay').reduce((s, t) => s + t.amount, 0), color: 'blue' },
    { icon: Package, label: '農產銷售', value: recentTransactions.filter(t => t.category === 'farm_product').reduce((s, t) => s + t.amount, 0), color: 'amber' },
    { icon: Sprout, label: '體驗活動', value: recentTransactions.filter(t => t.category === 'experience').reduce((s, t) => s + t.amount, 0), color: 'green' },
  ]

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll()
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header 區塊 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        {/* 背景裝飾 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 right-1/4 text-9xl opacity-5 select-none">🌾</div>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">財務總覽</h2>
              <p className="text-emerald-100 flex items-center gap-2 text-sm sm:text-base">
                <Calendar className="w-4 h-4" />
                {format(new Date(), 'yyyy年MM月', { locale: zhTW })}
              </p>
            </div>
            
            {budgetWarning && (
              <div className="flex items-center gap-2 px-4 py-2 bg-rose-500/90 backdrop-blur-sm border border-rose-400/50 rounded-xl text-white text-sm shadow-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>本月支出已超過收入的 80%</span>
              </div>
            )}
          </div>

          {/* 快速統計 */}
          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            {quickStats.map((stat, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <stat.icon className="w-4 h-4 text-emerald-200" />
                  <span className="text-xs text-emerald-100">{stat.label}</span>
                </div>
                <p className="text-lg sm:text-xl font-bold">
                  NT$ {(stat.value / 1000).toFixed(0)}K
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card
          title="本月總收入"
          amount={stats.monthIncome}
          icon={TrendingUp}
          color="green"
          subtitle={`累計總收入: NT$ ${stats.totalIncome.toLocaleString()}`}
          loading={loading}
        />
        <Card
          title="本月總支出"
          amount={stats.monthExpense}
          icon={TrendingDown}
          color="red"
          subtitle={`累計總支出: NT$ ${stats.totalExpense.toLocaleString()}`}
          loading={loading}
          trend={budgetWarning ? 'up' : null}
          trendValue={budgetWarning ? '預算警戒' : null}
        />
        <Card
          title="本月淨利潤"
          amount={stats.monthBalance}
          icon={Wallet}
          color={stats.monthBalance >= 0 ? 'blue' : 'amber'}
          subtitle={`累計結餘: NT$ ${stats.balance.toLocaleString()}`}
          loading={loading}
        />
      </div>

      {/* Recent Transactions */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">最近交易紀錄</h3>
            <p className="text-sm text-slate-500 mt-0.5">即時更新的收支明細</p>
          </div>
          <button 
            onClick={handleViewAll}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
          >
            查看全部
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📝</span>
            </div>
            <p className="text-slate-600 font-medium mb-1">尚無交易紀錄</p>
            <p className="text-sm text-slate-400">點選「新增收支」開始記帳</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTransactions.map((transaction, index) => (
              <div 
                key={transaction.id}
                className="px-6 py-4 hover:bg-slate-50/80 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm transition-transform group-hover:scale-110 ${
                      transaction.type === 'income' 
                        ? 'bg-gradient-to-br from-emerald-100 to-emerald-50' 
                        : 'bg-gradient-to-br from-rose-100 to-rose-50'
                    }`}>
                      {transaction.categoryIcon || (transaction.type === 'income' ? '💰' : '💸')}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">
                        {transaction.categoryName || transaction.category}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatDate(transaction.date)}
                        {transaction.note && ` · ${transaction.note}`}
                      </p>
                    </div>
                  </div>
                  <span className={`font-bold text-lg ${
                    transaction.type === 'income' 
                      ? 'text-emerald-600' 
                      : 'text-rose-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    NT$ {Number(transaction.amount).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">💡</span>
              <h4 className="font-bold text-lg">經營建議</h4>
            </div>
            <p className="text-emerald-100 text-sm leading-relaxed">
              建議每月檢視「農產品銷售」與「民宿訂房」的收入比例，
              調整行銷策略以達到最佳收益平衡。旺季時可多舉辦體驗活動增加收入。
            </p>
          </div>
        </div>
        
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">📊</span>
              <h4 className="font-bold text-lg">數據洞察</h4>
            </div>
            <p className="text-blue-100 text-sm leading-relaxed">
              定期匯出 CSV 報表，協助會計作業與稅務申報。
              良好的記帳習慣是經營成功的關鍵！設定預算警戒可及時控制支出。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard