'use client'

import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function Card({ children, className, hover = true }: CardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--card)] rounded-[var(--radius)] border border-[var(--border)]',
        'shadow-[var(--shadow)]',
        hover && 'transition-shadow hover:shadow-[var(--shadow-md)]',
        className
      )}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  children: ReactNode
  className?: string
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('px-6 py-4 border-b border-[var(--border)]', className)}>
      {children}
    </div>
  )
}

interface CardTitleProps {
  children: ReactNode
  className?: string
  as?: 'h2' | 'h3'
}

export function CardTitle({ children, className, as: Heading = 'h3' }: CardTitleProps) {
  return (
    <Heading className={cn('text-lg font-semibold text-[var(--foreground)]', className)}>
      {children}
    </Heading>
  )
}

interface CardContentProps {
  children: ReactNode
  className?: string
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn('px-6 py-4', className)}>{children}</div>
}
