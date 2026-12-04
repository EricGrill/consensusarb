'use client'

import { cn } from '@/lib/utils'
import { formatProbability } from '@/lib/utils'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Sparkles, TrendingUp, TrendingDown, ChevronRight } from 'lucide-react'
import type { AlphaSignal } from '@/lib/types'

interface SignalPanelProps {
  signals: AlphaSignal[]
  onSelectSignal?: (signal: AlphaSignal) => void
  onExecuteSignal?: (signal: AlphaSignal) => void
}

export function SignalPanel({
  signals,
  onSelectSignal,
  onExecuteSignal
}: SignalPanelProps) {
  return (
    <aside className="sticky top-0 hidden h-screen w-80 shrink-0 bg-white border-l border-[var(--border)] overflow-hidden xl:block">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-4 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="font-semibold text-[var(--foreground)]">Alpha Signals</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {signals.length} active opportunities
          </p>
        </div>

        {/* Signals List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {signals.length === 0 ? (
            <div className="text-center py-8 text-[var(--muted)] text-sm">
              No signals detected
            </div>
          ) : (
            signals.map((signal) => (
              <SignalCard
                key={signal.id}
                signal={signal}
                onSelect={() => onSelectSignal?.(signal)}
                onExecute={onExecuteSignal ? () => onExecuteSignal(signal) : undefined}
              />
            ))
          )}
        </div>
      </div>
    </aside>
  )
}

interface SignalCardProps {
  signal: AlphaSignal
  onSelect?: () => void
  onExecute?: () => void
}

function SignalCard({ signal, onSelect, onExecute }: SignalCardProps) {
  const isPositiveDelta = signal.delta > 0
  const deltaPercent = (signal.delta * 100).toFixed(1)

  return (
    <Card
      className="cursor-pointer hover:border-[var(--primary)]"
      hover={false}
    >
      <div className="p-3" onClick={onSelect}>
        {/* Event Title */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-medium text-[var(--foreground)] line-clamp-2">
            {signal.event.title}
          </h3>
          <div className="ml-2 flex shrink-0 gap-1">
            {signal.event.isSample && <Badge variant="warning">Sample</Badge>}
            <Badge variant={signal.event.category === 'fed' ? 'default' : 'muted'}>
              {signal.event.category || 'other'}
            </Badge>
          </div>
        </div>

        {/* Probabilities */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <p className="text-xs text-[var(--muted)]">Market</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">
              {formatProbability(signal.marketProb)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted)]">Implied</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">
              {formatProbability(signal.impliedProb)}
            </p>
          </div>
        </div>

        {/* Delta */}
        <div
          className={cn(
            'flex items-center justify-between p-2 rounded-lg mb-3',
            isPositiveDelta ? 'bg-[var(--positive-light)]' : 'bg-[var(--negative-light)]'
          )}
        >
          <div className="flex items-center gap-1">
            {isPositiveDelta ? (
              <TrendingUp className="h-4 w-4 text-[var(--positive)]" />
            ) : (
              <TrendingDown className="h-4 w-4 text-[var(--negative)]" />
            )}
            <span
              className={cn(
                'text-sm font-medium',
                isPositiveDelta ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
              )}
            >
              {isPositiveDelta ? '+' : ''}{deltaPercent}% delta
            </span>
          </div>
          <span className="text-xs text-[var(--muted)]">
            EV: ${signal.expectedValue.toFixed(0)}
          </span>
        </div>

        {/* Trade Recommendation Preview */}
        <div className="text-xs text-[var(--muted)] mb-3">
          {signal.recommendedTrade.assetSide.side === 'long' ? 'Long' : 'Short'}{' '}
          <span className="font-medium text-[var(--foreground)]">
            {signal.recommendedTrade.assetSide.ticker}
          </span>
        </div>

        {/* Actions: paper trading only appears where a handler is wired up */}
        {onExecute && (
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation()
                onExecute()
              }}
            >
              Paper Trade
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Signal details"
              onClick={(e) => {
                e.stopPropagation()
                onSelect?.()
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
