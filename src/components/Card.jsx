import React from 'react'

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
    green: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    red: 'bg-rose-50 border-rose-200 text-rose-700',
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700'
  }

  const iconColors = {
    green: 'text-emerald-600 bg-emerald-100',
    red: 'text-rose-600 bg-rose-100',
    blue: 'text-blue-600 bg-blue-100',
    amber: 'text-amber-600 bg-amber-100',
    purple: 'text-purple-600 bg-purple-100'
  }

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
    <div className={`rounded-2xl border p-6 card-hover ${colorClasses[color]}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-80 mb-1">{title}</p>
          {loading ? (
            <div className="h-8 w-32 bg-white/50 rounded animate-pulse"></div>
          ) : (
            <h3 className="text-2xl font-bold tracking-tight">
              {formatAmount(amount)}
            </h3>
          )}
          {subtitle && (
            <p className="text-xs mt-1 opacity-70">{subtitle}</p>
          )}
          {trend && !loading && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend === 'up' ? 'text-emerald-700' : 'text-rose-700'}`}>
              {trend === 'up' ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 8v9H8" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 7l-9.2 9.2M7 16V7h9" />
                </svg>
              )}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${iconColors[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  )
}

export default Card