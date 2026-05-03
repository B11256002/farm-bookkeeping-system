import React, { useState, useEffect } from 'react'
import { db, COLLECTIONS, DEFAULT_CATEGORIES } from '../firebase'
import { collection, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore'
import { format } from 'date-fns'
import { X, Plus, Save, Loader2, CheckCircle, ArrowRight } from 'lucide-react'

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
    
    // 驗證
    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('請輸入有效的金額')
      return
    }

    setLoading(true)
    console.log('開始儲存...')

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

      console.log('準備儲存到 Firestore...')
      console.log('資料:', transactionData)
      console.log('集合:', COLLECTIONS.TRANSACTIONS)

      let result
      if (editingTransaction) {
        console.log('執行 updateDoc...')
        const docRef = doc(db, COLLECTIONS.TRANSACTIONS, editingTransaction.id)
        console.log('文件路徑:', docRef.path)
        await updateDoc(docRef, transactionData)
        console.log('更新成功')
      } else {
        console.log('執行 addDoc...')
        const collectionRef = collection(db, COLLECTIONS.TRANSACTIONS)
        console.log('集合路徑:', collectionRef.path)
        result = await addDoc(collectionRef, transactionData)
        console.log('新增成功, ID:', result.id)
      }

      console.log('設定狀態: loading=false, isSaved=true')
      setLoading(false)
      setIsSaved(true)
      
      // 重置表單
      setFormData({
        type: 'income',
        category: DEFAULT_CATEGORIES.income[0]?.id || '',
        amount: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        note: ''
      })

    } catch (err) {
      console.error('❌ 儲存錯誤:', err)
      console.error('錯誤代碼:', err.code)
      console.error('錯誤訊息:', err.message)
      console.error('完整錯誤:', err)
      
      let errorMsg = '儲存失敗'
      
      if (err.code === 'permission-denied') {
        errorMsg = '❌ Firebase 權限不足。請檢查 Firestore 安全規則是否允許寫入。'
      } else if (err.code === 'unauthenticated') {
        errorMsg = '❌ 未登入 Firebase。'
      } else if (err.code === 'invalid-argument') {
        errorMsg = '❌ 資料格式錯誤: ' + err.message
      } else if (err.code === 'not-found') {
        errorMsg = '❌ 找不到集合或文件。'
      } else if (err.message) {
        errorMsg = '❌ 錯誤: ' + err.message
      }
      
      setError(errorMsg)
      setLoading(false)
    }
  }

  const handleGoToDashboard = () => {
    console.log('點擊返回總覽')
    if (onSuccess) {
      onSuccess()
    }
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

  // 成功後顯示選項畫面
  if (isSaved) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            {editingTransaction ? '更新成功！' : '新增成功！'}
          </h3>
          <p className="text-slate-500 mb-6">
            資料已儲存到 Firebase
          </p>
          
          <div className="space-y-3">
            <button
              onClick={handleGoToDashboard}
              className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <span>返回總覽儀表板</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            
            {!editingTransaction && (
              <button
                onClick={handleAddAnother}
                className="w-full py-3 px-4 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl transition-colors"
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
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">
          {editingTransaction ? '編輯紀錄' : '新增收支'}
        </h3>
        {editingTransaction && (
          <button
            onClick={onCancelEdit}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Type Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            收支類型
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'income' }))}
              disabled={loading}
              className={`py-3 px-4 rounded-xl border-2 font-medium transition-all ${
                formData.type === 'income'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <span className="mr-2">💰</span>
              收入
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'expense' }))}
              disabled={loading}
              className={`py-3 px-4 rounded-xl border-2 font-medium transition-all ${
                formData.type === 'expense'
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <span className="mr-2">💸</span>
              支出
            </button>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            分類
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={loading}
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 bg-white"
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Amount and Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              金額 (NT$)
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              min="1"
              required
              disabled={loading}
              placeholder="請輸入金額"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              日期
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            備註 <span className="text-slate-400">(選填)</span>
          </label>
          <textarea
            name="note"
            value={formData.note}
            onChange={handleChange}
            rows={2}
            disabled={loading}
            placeholder={formData.type === 'income' ? '例如：101號房、3瓶果醬...' : '例如：Costco採購、有機肥料...'}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 resize-none"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl">
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-xl font-medium text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
            formData.type === 'income'
              ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600'
              : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-700 hover:to-rose-600'
          } disabled:opacity-50`}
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