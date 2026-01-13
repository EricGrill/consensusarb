'use client'

import { cn } from '@/lib/utils'
import { Card } from './card'
import type { ReactNode } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Percent,
  BarChart3
} from 'lucide-react'

type Trend = 'up' | 'down' | 'neutral'

interface KPICardProps {
  title: string
  value: string
  subtitle?: string
  trend?: Trend
  trendValue?: string
  icon?: 'dollar' | 'percent' | 'activity' | 'chart'
  className?: string
}

const iconMap = {
  dollar: DollarSign,
  percent: Percent,
  activity: Activity,
  chart: BarChart3
}

export function KPICard({
  title,
  value,
  subtitle,
  trend = 'neutral',
  trendValue,
  icon,
  className
}: KPICardProps) {
  const Icon = icon ? iconMap[icon] : null
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {Icon && (
              <div className="p-2 rounded-lg bg-[var(--primary-light)]">
                <Icon className="w-4 h-4 text-[var(--primary)]" />
              </div>
            )}
            <span className="text-sm font-medium text-[var(--muted)]">{title}</span>
          </div>
          {TrendIcon && trendValue && (
            <div
              className={cn(
                'flex items-center gap-1 text-sm font-medium',
                trend === 'up' && 'text-[var(--positive)]',
                trend === 'down' && 'text-[var(--negative)]'
              )}
            >
              <TrendIcon className="w-4 h-4" />
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        <div className="kpi-value text-[var(--foreground)]">{value}</div>

        {subtitle && (
          <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
        )}
      </div>
    </Card>
  )
}

interface MiniChartData {
  value: number
}

interface KPICardWithChartProps extends KPICardProps {
  chartData?: MiniChartData[]
  chartColor?: 'primary' | 'positive' | 'negative'
}

export function KPICardWithChart({
  chartData,
  chartColor = 'primary',
  ...props
}: KPICardWithChartProps) {
  const colorMap = {
    primary: 'var(--primary)',
    positive: 'var(--positive)',
    negative: 'var(--negative)'
  }

  const color = colorMap[chartColor]

  return (
    <Card className={cn('overflow-hidden', props.className)}>
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[var(--muted)]">{props.title}</span>
          {props.trendValue && (
            <span
              className={cn(
                'text-sm font-medium',
                props.trend === 'up' && 'text-[var(--positive)]',
                props.trend === 'down' && 'text-[var(--negative)]'
              )}
            >
              {props.trendValue}
            </span>
          )}
        </div>

        <div className="kpi-value text-[var(--foreground)]">{props.value}</div>

        {chartData && chartData.length > 0 && (
          <div className="mt-4 flex items-end gap-1 h-12">
            {chartData.map((d, i) => {
              const maxValue = Math.max(...chartData.map(c => c.value))
              const height = (d.value / maxValue) * 100

              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm transition-all"
                  style={{
                    height: `${height}%`,
                    background: `linear-gradient(to top, ${color}, ${color}88)`
                  }}
                />
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}
