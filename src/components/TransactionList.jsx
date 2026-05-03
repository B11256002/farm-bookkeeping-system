import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS } from '../firebase'
import { collection, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore'
import { format } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import TransactionForm from './TransactionForm'
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  X,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react'

const TransactionList = () => {
  const [transactions, setTransactions] = useState([])
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterMonth, setFilterMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const q = query(
      collection(db, COLLECTIONS.TRANSACTIONS),
      orderBy('date', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setTransactions(data)
      setLoading(false)
    }, (error) => {
      console.error('Error fetching transactions:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = [...transactions]

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType)
    }

    // Filter by month
    if (filterMonth) {
      filtered = filtered.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date)
        const tMonth = format(tDate, 'yyyy-MM')
        return tMonth === filterMonth
      })
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(t => 
        t.categoryName?.toLowerCase().includes(term) ||
        t.note?.toLowerCase().includes(term) ||
        t.amount.toString().includes(term)
      )
    }

    setFilteredTransactions(filtered)
  }, [transactions, filterType, filterMonth, searchTerm])

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, COLLECTIONS.TRANSACTIONS, id))
      setDeleteConfirm(null)
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('刪除失敗，請稍後再試')
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '-'
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return format(date, 'yyyy/MM/dd', { locale: zhTW })
  }

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const incomeTotal = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const expenseTotal = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  if (editingTransaction) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setEditingTransaction(null)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
            取消編輯
          </button>
        </div>
        <TransactionForm 
          editingTransaction={editingTransaction}
          onCancelEdit={() => setEditingTransaction(null)}
          onSuccess={() => setEditingTransaction(null)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">收支紀錄列表</h2>
          <p className="text-slate-500 mt-1">
            共 {filteredTransactions.length} 筆紀錄
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <Filter className="w-4 h-4" />
          篩選條件
          {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">搜尋</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="搜尋分類、備註..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">類型</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">全部</option>
                <option value="income">收入</option>
                <option value="expense">支出</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">月份</label>
              <input
                type="month"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <p className="text-sm text-emerald-600 mb-1">收入總計</p>
          <p className="text-lg font-bold text-emerald-700">{formatAmount(incomeTotal)}</p>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
          <p className="text-sm text-rose-600 mb-1">支出總計</p>
          <p className="text-lg font-bold text-rose-700">{formatAmount(expenseTotal)}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-600 mb-1">淨額</p>
          <p className={`text-lg font-bold ${incomeTotal - expenseTotal >= 0 ? 'text-blue-700' : 'text-amber-700'}`}>
            {formatAmount(incomeTotal - expenseTotal)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="spinner mx-auto"></div>
            <p className="text-slate-500 mt-4">載入中...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">沒有符合條件的紀錄</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">類型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">分類</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-slate-600">金額</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">備註</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-slate-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}>
                        {transaction.type === 'income' ? '收入' : '支出'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <span className="mr-1">{transaction.categoryIcon}</span>
                      {transaction.categoryName}
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium text-right ${
                      transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatAmount(transaction.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500 max-w-xs truncate">
                      {transaction.note || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditingTransaction(transaction)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="編輯"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(transaction)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="刪除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full animate-fade-in">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <AlertTriangle className="w-8 h-8" />
              <h3 className="text-lg font-semibold">確認刪除？</h3>
            </div>
            <p className="text-slate-600 mb-6">
              您即將刪除這筆 {deleteConfirm.categoryName} 的
              {deleteConfirm.type === 'income' ? '收入' : '支出'}紀錄
              <span className="font-semibold"> {formatAmount(deleteConfirm.amount)}</span>。
              <br />此操作無法復原。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2 px-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 py-2 px-4 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
              >
                確認刪除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TransactionList