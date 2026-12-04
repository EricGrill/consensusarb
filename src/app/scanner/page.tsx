'use client'

import { Header } from '@/components/layout/header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StateRow } from '@/components/ui/state-row'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { formatProbability } from '@/lib/utils'
import { useApi } from '@/lib/hooks/use-api'
import type { AlphaSignal } from '@/lib/types'

export default function ScannerPage() {
  const { data, error, isLoading, reload } = useApi<{ signals: AlphaSignal[] }>(
    '/api/signals'
  )
  const signals = data?.signals ?? []

  return (
    <div className="min-h-screen">
      <Header
        title="Alpha Scanner"
        subtitle="Events where market odds and asset-implied probability differ by 15 points or more"
        onRefresh={reload}
        isRefreshing={isLoading}
      />
      <div className="p-4 md:p-8">
        <div className="space-y-4 md:hidden">
          {signals.map((signal) => (
            <Card key={signal.id} hover={false}>
              <CardContent className="p-4">
                <h2 className="font-medium">{signal.event.title}</h2>
                <Badge variant="muted" className="mt-2">
                  {signal.event.platform}
                </Badge>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Market
                    </dt>
                    <dd className="mt-1 font-mono">{formatProbability(signal.marketProb)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Implied
                    </dt>
                    <dd className="mt-1 font-mono">{formatProbability(signal.impliedProb)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Delta
                    </dt>
                    <dd
                      className={
                        signal.delta > 0
                          ? 'mt-1 font-semibold text-[var(--positive)]'
                          : 'mt-1 font-semibold text-[var(--negative)]'
                      }
                    >
                      {signal.delta > 0 ? '+' : ''}
                      {(signal.delta * 100).toFixed(1)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Confidence
                    </dt>
                    <dd className="mt-1 font-mono">{formatProbability(signal.confidence)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Model idea
                    </dt>
                    <dd className="mt-1 text-[var(--muted)]">{formatModelIdea(signal)}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          ))}
          {signals.length === 0 && (
            <Card hover={false}>
              <CardContent className="text-center text-sm text-[var(--muted)]">
                {isLoading ? 'Loading…' : error ? `Could not load data: ${error}` : 'No signals detected'}
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="hidden md:block">
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Market</TableHead>
                  <TableHead>Implied</TableHead>
                  <TableHead>Delta</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Model idea</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {signals.map((signal) => (
                  <TableRow key={signal.id}>
                    <TableCell>
                      <p className="font-medium">{signal.event.title}</p>
                      <Badge variant="muted" className="mt-1">
                        {signal.event.platform}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatProbability(signal.marketProb)}
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatProbability(signal.impliedProb)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          signal.delta > 0
                            ? 'text-[var(--positive)] font-semibold'
                            : 'text-[var(--negative)] font-semibold'
                        }
                      >
                        {signal.delta > 0 ? '+' : ''}
                        {(signal.delta * 100).toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatProbability(signal.confidence)}
                    </TableCell>
                    <TableCell className="text-sm text-[var(--muted)]">
                      {formatModelIdea(signal)}
                    </TableCell>
                  </TableRow>
                ))}
                {signals.length === 0 && (
                  <StateRow
                    colSpan={6}
                    isLoading={isLoading}
                    error={error}
                    empty="No signals detected"
                  />
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 text-sm text-[var(--muted)]">
          Model ideas are outputs of a simplified heuristic on sample data. They are not
          recommendations, and nothing on this site places orders.
        </p>
      </div>
    </div>
  )
}

function formatModelIdea(signal: AlphaSignal) {
  const { assetSide, predictionSide } = signal.recommendedTrade
  const side = assetSide.side === 'long' ? 'Long' : 'Short'
  return `${side} ${assetSide.ticker}, hedge ${predictionSide.direction.toUpperCase()}`
}
