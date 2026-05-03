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
  AlertCircle
} from 'lucide-react'

const Dashboard = () => {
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">財務總覽</h2>
          <p className="text-slate-500 flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4" />
            {format(new Date(), 'yyyy年MM月', { locale: zhTW })}
          </p>
        </div>
        {budgetWarning && (
          <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>本月支出已超過收入的 80%</span>
          </div>
        )}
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
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">最近交易紀錄</h3>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📝</span>
            </div>
            <p className="text-slate-500">尚無交易紀錄</p>
            <p className="text-sm text-slate-400 mt-1">點選「新增收支」開始記帳</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTransactions.map((transaction) => (
              <div 
                key={transaction.id}
                className="px-6 py-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                      transaction.type === 'income' 
                        ? 'bg-emerald-100' 
                        : 'bg-rose-100'
                    }`}>
                      {transaction.categoryIcon || (transaction.type === 'income' ? '💰' : '💸')}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">
                        {transaction.categoryName || transaction.category}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatDate(transaction.date)}
                        {transaction.note && ` · ${transaction.note}`}
                      </p>
                    </div>
                  </div>
                  <span className={`font-semibold ${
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

      {/* Quick Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
          <h4 className="font-semibold mb-2">💡 經營建議</h4>
          <p className="text-sm text-emerald-50">
            建議每月檢視「農產品銷售」與「民宿訂房」的收入比例，
            調整行銷策略以達到最佳收益平衡。
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
          <h4 className="font-semibold mb-2">📊 數據洞察</h4>
          <p className="text-sm text-blue-50">
            定期匯出 CSV 報表，協助會計作業與稅務申報。
            良好的記帳習慣是經營成功的關鍵！
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard