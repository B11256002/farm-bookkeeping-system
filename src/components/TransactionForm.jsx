import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS, DEFAULT_CATEGORIES } from '../firebase'
import { collection, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore'
import { format } from 'date-fns'
import { X, Plus, Save, Loader2, CheckCircle, ArrowRight, Calculator, Calendar, Tag, FileText } from 'lucide-react'

const TransactionForm = ({ editingTransaction, onCancelEdit, onSuccess }) => {
  const [formData, setFormData] = useState({
    type: 'income',
    category: '',
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    note: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSaved, setIsSaved] = useState(false)

  // Load editing data
  useEffect(() => {
    if (editingTransaction) {
      const date = editingTransaction.date?.toDate 
        ? format(editingTransaction.date.toDate(), 'yyyy-MM-dd')
        : format(new Date(editingTransaction.date), 'yyyy-MM-dd')
      
      setFormData({
        type: editingTransaction.type,
        category: editingTransaction.category,
        amount: editingTransaction.amount.toString(),
        date,
        note: editingTransaction.note || ''
      })
    }
  }, [editingTransaction])

  // Get categories based on type
  const categories = formData.type === 'income' 
    ? DEFAULT_CATEGORIES.income 
    : DEFAULT_CATEGORIES.expense

  // Auto-select first category when type changes
  useEffect(() => {
    if (!editingTransaction) {
      setFormData(prev => ({
        ...prev,
        category: categories[0]?.id || ''
      }))
    }
  }, [formData.type, editingTransaction])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('請輸入有效的金額')
      return
    }

    setLoading(true)

    try {
      const selectedCategory = categories.find(c => c.id === formData.category)
      const transactionData = {
        type: formData.type,
        category: formData.category,
        categoryName: selectedCategory?.name || formData.category,
        categoryIcon: selectedCategory?.icon || '📝',
        amount: Number(formData.amount),
        date: Timestamp.fromDate(new Date(formData.date)),
        note: formData.note.trim(),
        updatedAt: Timestamp.now()
      }

      if (editingTransaction) {
        await updateDoc(
          doc(db, COLLECTIONS.TRANSACTIONS, editingTransaction.id),
          transactionData
        )
      } else {
        await addDoc(collection(db, COLLECTIONS.TRANSACTIONS), transactionData)
      }

      setLoading(false)
      setIsSaved(true)
      
      setFormData({
        type: 'income',
        category: DEFAULT_CATEGORIES.income[0]?.id || '',
        amount: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        note: ''
      })

    } catch (err) {
      setError('儲存失敗: ' + err.message)
      setLoading(false)
    }
  }

  const handleGoToDashboard = () => {
    if (onSuccess) onSuccess()
  }

  const handleAddAnother = () => {
    setIsSaved(false)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // 成功畫面
  if (isSaved) {
    return (
      <div className="glass-card rounded-3xl overflow-hidden animate-fade-in">
        <div className="p-10 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center mx-auto mb-6 animate-float">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">
            {editingTransaction ? '更新成功！' : '新增成功！'}
          </h3>
          <p className="text-slate-500 mb-8">
            您的收支紀錄已儲存到 Firebase
          </p>
          
          <div className="space-y-3 max-w-xs mx-auto">
            <button
              onClick={handleGoToDashboard}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/30"
            >
              <span>返回總覽儀表板</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            
            {!editingTransaction && (
              <button
                onClick={handleAddAnother}
                className="w-full py-3.5 px-4 bg-white border-2 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-slate-700 font-semibold rounded-xl transition-all"
              >
                再新增一筆
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-card rounded-3xl overflow-hidden animate-fade-in">
      {/* 標題區塊 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-5">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              {editingTransaction ? (
                <Save className="w-5 h-5 text-white" />
              ) : (
                <Plus className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {editingTransaction ? '編輯紀錄' : '新增收支'}
              </h3>
              <p className="text-emerald-100 text-sm">
                {editingTransaction ? '修改現有交易資料' : '記錄新的收入或支出'}
              </p>
            </div>
          </div>
          {editingTransaction && (
            <button
              onClick={onCancelEdit}
              className="p-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-xl transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* 收支類型選擇 */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Tag className="w-4 h-4 text-slate-400" />
            收支類型
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'income' }))}
              disabled={loading}
              className={`py-4 px-4 rounded-xl border-2 font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                formData.type === 'income'
                  ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700 shadow-md shadow-emerald-500/10'
                  : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 text-slate-600'
              }`}
            >
              <span className="text-xl">💰</span>
              <span>收入</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'expense' }))}
              disabled={loading}
              className={`py-4 px-4 rounded-xl border-2 font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                formData.type === 'expense'
                  ? 'border-rose-500 bg-gradient-to-br from-rose-50 to-pink-50 text-rose-700 shadow-md shadow-rose-500/10'
                  : 'border-slate-200 hover:border-rose-300 hover:bg-rose-50/30 text-slate-600'
              }`}
            >
              <span className="text-xl">💸</span>
              <span>支出</span>
            </button>
          </div>
        </div>

        {/* 分類 */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="text-slate-400">🏷️</span>
            分類
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={loading}
            required
            className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all bg-white font-medium"
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* 金額和日期 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-slate-400" />
              金額 (NT$)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min="1"
                required
                disabled={loading}
                placeholder="0"
                className="w-full pl-8 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              日期
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              disabled={loading}
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium"
            />
          </div>
        </div>

        {/* 備註 */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" />
            備註 <span className="text-slate-400 font-normal text-xs">(選填)</span>
          </label>
          <textarea
            name="note"
            value={formData.note}
            onChange={handleChange}
            rows={3}
            disabled={loading}
            placeholder={formData.type === 'income' ? '例如：101號房住宿、3瓶有機果醬...' : '例如：Costco採購清潔用品、有機肥料訂購...'}
            className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all resize-none"
          />
        </div>

        {/* 錯誤訊息 */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-rose-600 text-xs font-bold">!</span>
            </div>
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        {/* 提交按鈕 */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 px-4 rounded-xl font-semibold text-white shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${
            formData.type === 'income'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/30'
              : 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 shadow-rose-500/30'
          } disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              儲存中...
            </>
          ) : editingTransaction ? (
            <>
              <Save className="w-5 h-5" />
              更新紀錄
            </>
          ) : (
            <>
              <Plus className="w-5 h-5" />
              新增紀錄
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default TransactionForm