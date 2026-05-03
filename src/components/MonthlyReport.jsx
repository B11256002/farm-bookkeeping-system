import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS } from '../firebase'
import { collection, query, onSnapshot } from 'firebase/firestore'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer 
} from 'recharts'
import { Download, Calendar, TrendingUp, PieChart as PieChartIcon } from 'lucide-react'

const COLORS = {
  income: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'],
  expense: ['#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#ffe4e6']
}

const MonthlyReport = () => {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, COLLECTIONS.TRANSACTIONS))
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setTransactions(data)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Filter transactions for selected month
  const monthTransactions = transactions.filter(t => {
    const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date)
    return format(tDate, 'yyyy-MM') === selectedMonth
  })

  // Calculate totals
  const incomeTransactions = monthTransactions.filter(t => t.type === 'income')
  const expenseTransactions = monthTransactions.filter(t => t.type === 'expense')
  
  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)
  const netProfit = totalIncome - totalExpense

  // Group by category for pie charts
  const groupByCategory = (items) => {
    const grouped = {}
    items.forEach(item => {
      const key = item.categoryName || item.category
      if (!grouped[key]) {
        grouped[key] = { name: key, value: 0, icon: item.categoryIcon }
      }
      grouped[key].value += item.amount
    })
    return Object.values(grouped).sort((a, b) => b.value - a.value)
  }

  const incomeByCategory = groupByCategory(incomeTransactions)
  const expenseByCategory = groupByCategory(expenseTransactions)

  // Monthly trend data (last 6 months)
  const getTrendData = () => {
    const data = []
    for (let i = 5; i >= 0; i--) {
      const month = subMonths(new Date(), i)
      const monthStr = format(month, 'yyyy-MM')
      const monthName = format(month, 'M月', { locale: zhTW })
      
      const monthData = transactions.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date)
        return format(tDate, 'yyyy-MM') === monthStr
      })
      
      const income = monthData.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
      const expense = monthData.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      
      data.push({
        month: monthName,
        income,
        expense,
        profit: income - expense
      })
    }
    return data
  }

  const trendData = getTrendData()

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['日期', '類型', '分類', '金額', '備註']
    const rows = monthTransactions.map(t => [
      format(t.date?.toDate ? t.date.toDate() : new Date(t.date), 'yyyy/MM/dd'),
      t.type === 'income' ? '收入' : '支出',
      t.categoryName,
      t.amount,
      t.note || ''
    ])
    
    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n')
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `收支報表_${selectedMonth}.csv`
    link.click()
  }

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <PieChartIcon className="w-6 h-6 text-primary-600" />
            月統計損益分析
          </h2>
          <p className="text-slate-500 mt-1">檢視每月財務狀況與收支分佈</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
          />
          <button
            onClick={exportToCSV}
            disabled={monthTransactions.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            匯出 CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center">
          <div className="spinner mx-auto"></div>
          <p className="text-slate-500 mt-4">載入中...</p>
        </div>
      ) : monthTransactions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            {format(new Date(selectedMonth + '-01'), 'yyyy年M月', { locale: zhTW })} 尚無資料
          </h3>
          <p className="text-slate-500">該月份沒有任何收支紀錄</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white">
              <p className="text-emerald-100 text-sm mb-1">本月總收入</p>
              <p className="text-3xl font-bold">{formatAmount(totalIncome)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-emerald-100">
                <TrendingUp className="w-4 h-4" />
                <span>共 {incomeTransactions.length} 筆收入</span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-2xl p-6 text-white">
              <p className="text-rose-100 text-sm mb-1">本月總支出</p>
              <p className="text-3xl font-bold">{formatAmount(totalExpense)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-rose-100">
                <TrendingUp className="w-4 h-4 rotate-180" />
                <span>共 {expenseTransactions.length} 筆支出</span>
              </div>
            </div>
            <div className={`rounded-2xl p-6 text-white ${
              netProfit >= 0 
                ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                : 'bg-gradient-to-br from-amber-500 to-amber-600'
            }`}>
              <p className={`text-sm mb-1 ${netProfit >= 0 ? 'text-blue-100' : 'text-amber-100'}`}>
                本月淨利潤
              </p>
              <p className="text-3xl font-bold">{formatAmount(netProfit)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm opacity-80">
                <span>利潤率: {totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0}%</span>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Income Pie Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
                收入分類佔比
              </h3>
              {incomeByCategory.length === 0 ? (
                <p className="text-center text-slate-500 py-8">本月無收入資料</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={incomeByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {incomeByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS.income[index % COLORS.income.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => formatAmount(value)}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {incomeByCategory.map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS.income[index % COLORS.income.length] }}
                          ></span>
                          <span>{item.icon} {item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-medium">{formatAmount(item.value)}</span>
                          <span className="text-slate-400 w-12 text-right">
                            {((item.value / totalIncome) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Expense Pie Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <span className="w-3 h-3 bg-rose-500 rounded-full"></span>
                支出分類佔比
              </h3>
              {expenseByCategory.length === 0 ? (
                <p className="text-center text-slate-500 py-8">本月無支出資料</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={expenseByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {expenseByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS.expense[index % COLORS.expense.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => formatAmount(value)}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {expenseByCategory.map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS.expense[index % COLORS.expense.length] }}
                          ></span>
                          <span>{item.icon} {item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-medium">{formatAmount(item.value)}</span>
                          <span className="text-slate-400 w-12 text-right">
                            {((item.value / totalExpense) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Trend Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">近六個月收支趨勢</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" tickFormatter={(value) => `NT${(value/1000).toFixed(0)}K`} />
                <Tooltip 
                  formatter={(value) => formatAmount(value)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Legend />
                <Bar dataKey="income" name="收入" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="支出" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}

export default MonthlyReport