'use client'

import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type BadgeVariant = 'default' | 'positive' | 'negative' | 'warning' | 'muted'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[var(--primary-light)] text-[var(--primary)]',
  positive: 'bg-[var(--positive-light)] text-[var(--positive)]',
  negative: 'bg-[var(--negative-light)] text-[var(--negative)]',
  warning: 'bg-[var(--warning-light)] text-[var(--warning)]',
  muted: 'bg-[var(--muted-light)] text-[var(--muted)]'
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
