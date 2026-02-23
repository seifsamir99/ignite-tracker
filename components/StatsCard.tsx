import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: string | number
  change?: number
  changeLabel?: string
  icon?: React.ReactNode
}

export function StatsCard({ label, value, change, changeLabel, icon }: StatsCardProps) {
  const TrendIcon = change === undefined || change === 0
    ? Minus
    : change > 0
    ? TrendingUp
    : TrendingDown

  const trendColor = change === undefined || change === 0
    ? 'text-zinc-400'
    : change > 0
    ? 'text-green-600 dark:text-green-400'
    : 'text-red-600 dark:text-red-400'

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
        {icon && <div className="text-zinc-400">{icon}</div>}
      </div>

      <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>

      {(change !== undefined || changeLabel) && (
        <div className={`mt-2 flex items-center gap-1 text-sm ${trendColor}`}>
          <TrendIcon className="h-4 w-4" />
          <span>
            {change !== undefined && (change >= 0 ? '+' : '')}{change}
            {changeLabel && ` ${changeLabel}`}
          </span>
        </div>
      )}
    </div>
  )
}
