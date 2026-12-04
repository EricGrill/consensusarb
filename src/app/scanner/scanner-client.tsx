'use client'

import Link from 'next/link'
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

interface ScannerClientProps {
  initialSignals: AlphaSignal[]
}

export function ScannerClient({ initialSignals }: ScannerClientProps) {
  const { data, error, isLoading, reload } = useApi<{ signals: AlphaSignal[] }>(
    '/api/signals',
    { signals: initialSignals }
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
        <section aria-labelledby="scanner-overview" className="mb-6 max-w-3xl">
          <h2 id="scanner-overview" className="text-lg font-semibold text-[var(--foreground)]">
            Sample alpha signals
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            This table shows where sample prediction-market odds differ from asset-implied probabilities by at least 15 points.
            The events, prices, and model ideas are illustrative seed data, not live trading signals. Read{' '}
            <Link href="/settings" className="text-[var(--primary)] underline underline-offset-2">
              How it works
            </Link>{' '}
            for an explanation of the delta, confidence, and model idea columns.
          </p>
        </section>

        <Card>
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
                      {signal.recommendedTrade.assetSide.side === 'long' ? 'Long' : 'Short'}{' '}
                      {signal.recommendedTrade.assetSide.ticker}, hedge{' '}
                      {signal.recommendedTrade.predictionSide.direction.toUpperCase()}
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
