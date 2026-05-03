import React from 'react'
import { TrendingUp, TrendingDown, TrendingDown as TrendingDownIcon } from 'lucide-react'

const Card = ({ 
  title, 
  amount, 
  icon: Icon, 
  trend,
  trendValue,
  color = 'green',
  subtitle,
  loading = false 
}) => {
  const colorClasses = {
    green: {
      bg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
      border: 'border-emerald-200/60',
      text: 'text-emerald-700',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      shadow: 'shadow-emerald-500/10'
    },
    red: {
      bg: 'bg-gradient-to-br from-rose-50 to-pink-50',
      border: 'border-rose-200/60',
      text: 'text-rose-700',
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      shadow: 'shadow-rose-500/10'
    },
    blue: {
      bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
      border: 'border-blue-200/60',
      text: 'text-blue-700',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      shadow: 'shadow-blue-500/10'
    },
    amber: {
      bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
      border: 'border-amber-200/60',
      text: 'text-amber-700',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      shadow: 'shadow-amber-500/10'
    },
    purple: {
      bg: 'bg-gradient-to-br from-purple-50 to-violet-50',
      border: 'border-purple-200/60',
      text: 'text-purple-700',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      shadow: 'shadow-purple-500/10'
    }
  }

  const colors = colorClasses[color]

  const formatAmount = (value) => {
    if (value === undefined || value === null) return 'NT$ 0'
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  return (
    <div className={`rounded-2xl border p-6 transition-all duration-300 hover-float ${colors.bg} ${colors.border} ${colors.shadow} backdrop-blur-sm`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold mb-1 opacity-80 ${colors.text}`}>{title}</p>
          {loading ? (
            <div className="h-9 w-36 bg-white/50 rounded-lg shimmer"></div>
          ) : (
            <h3 className={`text-2xl sm:text-3xl font-bold tracking-tight ${colors.text}`}>
              {formatAmount(amount)}
            </h3>
          )}
          {subtitle && (
            <p className="text-xs mt-2 opacity-70 text-slate-600">{subtitle}</p>
          )}
          {trend && !loading && (
            <div className={`flex items-center gap-1.5 mt-3 text-sm font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
              {trend === 'up' ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDownIcon className="w-4 h-4" />
              )}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colors.iconBg} ${colors.iconColor} shadow-sm icon-bounce`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      
      {/* 底部裝飾線 */}
      <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${color === 'green' ? 'from-emerald-400 to-teal-400' : color === 'red' ? 'from-rose-400 to-pink-400' : 'from-blue-400 to-indigo-400'} opacity-30`}></div>
    </div>
  )
}

export default Card