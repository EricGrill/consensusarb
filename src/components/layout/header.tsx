'use client'

import type { ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '../ui/button'

interface HeaderProps {
  title: string
  subtitle?: string
  onRefresh?: () => void
  isRefreshing?: boolean
  children?: ReactNode
}

export function Header({ title, subtitle, onRefresh, isRefreshing, children }: HeaderProps) {
  return (
    <header className="gradient-header border-b border-[var(--border)]">
      <div className="px-4 py-6 md:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {children}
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
