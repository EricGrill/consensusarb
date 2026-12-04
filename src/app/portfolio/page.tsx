'use client'

import { Header } from '@/components/layout/header'
import { KPICard } from '@/components/ui/kpi-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { StateRow } from '@/components/ui/state-row'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import { useApi } from '@/lib/hooks/use-api'
import type { Portfolio } from '@/lib/types'

export default function PortfolioPage() {
  const { data, error, isLoading, reload } = useApi<{ portfolio: Portfolio }>(
    '/api/portfolio'
  )
  const portfolio = data?.portfolio
  const positions = portfolio?.positions ?? []

  return (
    <div className="min-h-screen">
      <Header
        title="Portfolio"
        subtitle="Simulated paper portfolio. No real money or orders."
        onRefresh={reload}
        isRefreshing={isLoading}
      />
      <div className="p-4 md:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Total value"
            value={portfolio ? formatCurrency(portfolio.totalValue) : '—'}
            icon="dollar"
          />
          <KPICard
            title="Cash"
            value={portfolio ? formatCurrency(portfolio.cash) : '—'}
            icon="dollar"
          />
          <KPICard
            title="Unrealized P&L"
            value={portfolio ? formatCurrency(portfolio.unrealizedPnL) : '—'}
            icon="activity"
          />
          <KPICard
            title="Realized P&L"
            value={portfolio ? formatCurrency(portfolio.realizedPnL) : '—'}
            icon="activity"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Positions</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticker</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Entry</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>P&amp;L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.ticker}</TableCell>
                    <TableCell className="font-mono">{p.quantity}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(p.avgEntryPrice)}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(p.currentPrice)}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(p.unrealizedPnL)}</TableCell>
                  </TableRow>
                ))}
                {positions.length === 0 && (
                  <StateRow
                    colSpan={5}
                    isLoading={isLoading}
                    error={error}
                    empty="No open positions. Paper trading is turned off in this preview."
                  />
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
