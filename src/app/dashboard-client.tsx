'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { SignalPanel } from '@/components/layout/signal-panel'
import { KPICard, KPICardWithChart } from '@/components/ui/kpi-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  formatCurrency,
  formatPercent,
  formatProbability,
  formatCompactNumber
} from '@/lib/utils'
import type { AlphaSignal, PredictionEvent, Portfolio } from '@/lib/types'

interface DashboardClientProps {
  initialSignals: AlphaSignal[]
  initialEvents: PredictionEvent[]
}

export function DashboardClient({ initialSignals, initialEvents }: DashboardClientProps) {
  const [signals, setSignals] = useState<AlphaSignal[]>(initialSignals)
  const [events, setEvents] = useState<PredictionEvent[]>(initialEvents)
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [signalsRes, eventsRes, portfolioRes] = await Promise.all([
        fetch('/api/signals'),
        fetch('/api/markets/predictions'),
        fetch('/api/portfolio')
      ])
      const signalsData = await signalsRes.json()
      const eventsData = await eventsRes.json()
      const portfolioData = await portfolioRes.json()
      setSignals(signalsData.signals || [])
      setEvents(eventsData.events || [])
      setPortfolio(portfolioData.portfolio || null)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const totalAlpha = signals.reduce((sum, s) => sum + Math.abs(s.expectedValue), 0)
  const avgDelta = signals.length > 0
    ? signals.reduce((sum, s) => sum + Math.abs(s.delta), 0) / signals.length
    : 0

  // Expected value of each current signal, largest first.
  const chartData = signals
    .map((s) => ({ value: Math.abs(s.expectedValue) }))
    .slice(0, 8)

  return (
    <div className="min-h-screen xl:flex">
      <div className="min-w-0 flex-1">
        <Header
          title="Dashboard"
          subtitle="Prediction-market odds compared with asset-implied probabilities"
          onRefresh={fetchData}
          isRefreshing={isLoading}
        />

        <div className="p-4 md:p-8">
          <section aria-labelledby="dashboard-overview" className="mb-8 max-w-3xl">
            <h2 id="dashboard-overview" className="text-lg font-semibold text-[var(--foreground)]">
              Sample market comparison
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              These tables compare prediction-market odds with probabilities implied by related asset prices.
              Every event and signal is illustrative sample data, not live market information. Read{' '}
              <Link href="/settings" className="text-[var(--primary)] underline underline-offset-2">
                How it works
              </Link>{' '}
              to learn how the comparison model produces its signals.
            </p>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-6 mb-8">
            <KPICard
              title="Portfolio Value"
              value={formatCurrency(portfolio?.totalValue || 100000)}
              icon="dollar"
              trend={!portfolio || portfolio.unrealizedPnL === 0 ? 'neutral' : portfolio.unrealizedPnL > 0 ? 'up' : 'down'}
              trendValue={portfolio ? formatPercent((portfolio.unrealizedPnL / 100000) * 100) : '+0.00%'}
            />

            <KPICardWithChart
              title="Total Alpha"
              value={'$' + totalAlpha.toFixed(0)}
              trend="up"
              trendValue={signals.length + ' signals'}
              chartData={chartData}
              chartColor="primary"
            />

            <KPICard
              title="Avg Delta"
              value={formatPercent(avgDelta * 100, 1)}
              icon="percent"
              subtitle="Market vs Implied spread"
            />

            <KPICard
              title="Active Events"
              value={events.length.toString()}
              icon="activity"
              subtitle="Tracked predictions"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle as="h2">Top Alpha Opportunities</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Market</TableHead>
                      <TableHead>Implied</TableHead>
                      <TableHead>Delta</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {signals.slice(0, 5).map((signal) => (
                      <TableRow key={signal.id}>
                        <TableCell>
                          <div className="max-w-[200px]">
                            <p className="font-medium truncate">{signal.event.title}</p>
                            <Badge variant="muted" className="mt-1">
                              {signal.event.platform}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">
                          {formatProbability(signal.marketProb)}
                        </TableCell>
                        <TableCell className="font-mono">
                          {formatProbability(signal.impliedProb)}
                        </TableCell>
                        <TableCell>
                          <span className={signal.delta > 0 ? 'text-[var(--positive)] font-semibold' : 'text-[var(--negative)] font-semibold'}>
                            {signal.delta > 0 ? '+' : ''}{(signal.delta * 100).toFixed(1)}%
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                    {signals.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-[var(--muted)]">
                          No signals detected
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle as="h2">Tracked Predictions</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Probability</TableHead>
                      <TableHead>Volume</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.slice(0, 5).map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <div className="max-w-[200px]">
                            <p className="font-medium truncate">{event.title}</p>
                            <div className="flex gap-1 mt-1">
                              <Badge variant="default">{event.platform}</Badge>
                              {event.category && <Badge variant="muted">{event.category}</Badge>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-lg font-semibold">{formatProbability(event.probability)}</span>
                        </TableCell>
                        <TableCell className="text-[var(--muted)]">
                          {'$' + formatCompactNumber(event.volume || 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                    {events.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-[var(--muted)]">
                          No events tracked
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>

      <SignalPanel signals={signals} />
    </div>
  )
}
