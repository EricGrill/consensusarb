'use client'

import { RefreshCw } from 'lucide-react'
import { Button } from '../ui/button'

interface HeaderProps {
  title: string
  label?: string
  subtitle?: string
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function Header({ title, label, subtitle, onRefresh, isRefreshing }: HeaderProps) {
  return (
    <header className="gradient-header border-b border-[var(--border)]">
      <div className="px-4 py-6 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            {label && (
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</p>
            )}
            <h1 className="text-2xl font-bold text-[var(--foreground)]">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {onRefresh && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={cn('h-4 w-4 mr-2', isRefreshing && 'animate-spin')}
                />
                Refresh
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

// Helper for conditional classes
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
