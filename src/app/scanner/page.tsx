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
                      <div className="flex flex-wrap gap-1 mt-1">
                        {signal.event.isSample && <Badge variant="warning">Sample</Badge>}
                        <Badge variant="muted">{signal.event.platform}</Badge>
                      </div>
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
