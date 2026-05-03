import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Sprout, Lock, Eye, EyeOff, ArrowRight, Sun, Cloud } from 'lucide-react'

const Login = () => {
  const { login } = useAuth()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = login(password)
      if (!result.success) {
        setError(result.error)
      }
    } catch (err) {
      setError('登入時發生錯誤，請稍後再試')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4 relative overflow-hidden">
      {/* 裝飾性背景元素 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* 太陽 */}
        <div className="absolute top-10 right-10 w-24 h-24 opacity-20">
          <Sun className="w-full h-full text-yellow-500 animate-pulse-slow" />
        </div>
        
        {/* 雲朵 */}
        <div className="absolute top-20 left-20 opacity-10 animate-float">
          <Cloud className="w-32 h-32 text-blue-400" />
        </div>
        <div className="absolute top-40 right-1/4 opacity-10 animate-float" style={{animationDelay: '1s'}}>
          <Cloud className="w-24 h-24 text-blue-400" />
        </div>
        
        {/* 背景圓形裝飾 */}
        <div className="decoration-blob bg-emerald-300 w-96 h-96 -top-20 -left-20"></div>
        <div className="decoration-blob bg-yellow-200 w-80 h-80 -bottom-20 -right-20"></div>
        <div className="decoration-blob bg-blue-200 w-64 h-64 top-1/2 left-1/3"></div>
        
        {/* 農作物圖案裝飾 */}
        <div className="absolute bottom-10 left-10 text-9xl opacity-5 select-none">🌾</div>
        <div className="absolute top-1/3 right-10 text-8xl opacity-5 select-none">🌻</div>
        <div className="absolute bottom-20 right-1/4 text-7xl opacity-5 select-none">🌱</div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo 區塊 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 rounded-3xl shadow-2xl shadow-emerald-500/40 mb-6 transform hover:scale-105 transition-transform duration-300">
            <Sprout className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2 title-decoration">
            農場民宿收支系統
          </h1>
          <p className="text-slate-600 font-medium">Farm Homestay Bookkeeping</p>
          <div className="flex items-center justify-center gap-2 mt-3 text-sm text-slate-500">
            <span>🏠 民宿管理</span>
            <span className="text-slate-300">•</span>
            <span>🌾 農產追蹤</span>
            <span className="text-slate-300">•</span>
            <span>📊 財務分析</span>
          </div>
        </div>

        {/* 登入卡片 */}
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-1">歡迎回來</h2>
              <p className="text-slate-500 text-sm">請輸入密碼以管理您的農場財務</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  管理員密碼
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-11 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200"
                    placeholder="請輸入您的密碼"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 animate-fade-in">
                  <div className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-rose-600 text-xs font-bold">!</span>
                  </div>
                  <p className="text-sm text-rose-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-4 px-4 btn-farm text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    登入中...
                  </>
                ) : (
                  <>
                    進入系統
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* 底部資訊 */}
          <div className="bg-slate-50/80 px-8 py-4 border-t border-slate-100">
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-2">
                預設密碼：<code className="bg-white px-2 py-1 rounded-md border border-slate-200 font-mono text-slate-700">0000</code>
              </p>
              <p className="text-xs text-slate-400">
                
              </p>
            </div>
          </div>
        </div>

        {/* 功能特色卡片 */}
        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            { icon: '📊', title: '收支分析', desc: '清晰圖表' },
            { icon: '🏠', title: '民宿管理', desc: '訂房追蹤' },
            { icon: '🌾', title: '農產銷售', desc: '品項紀錄' },
          ].map((feature, index) => (
            <div 
              key={index}
              className="glass-card rounded-2xl p-4 text-center hover-float cursor-default"
            >
              <div className="text-3xl mb-2">{feature.icon}</div>
              <h3 className="text-sm font-semibold text-slate-800 mb-0.5">{feature.title}</h3>
              <p className="text-xs text-slate-500">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* 版權資訊 */}
        <p className="text-center text-xs text-slate-400 mt-8">
          © 現代化農場財務管理
        </p>
      </div>
    </div>
  )
}

export default Login