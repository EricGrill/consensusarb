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
import { formatProbability, formatCompactNumber } from '@/lib/utils'
import { useApi } from '@/lib/hooks/use-api'
import type { PredictionEvent } from '@/lib/types'

interface EventsClientProps {
  initialEvents: PredictionEvent[]
}

export function EventsClient({ initialEvents }: EventsClientProps) {
  const { data, error, isLoading, reload } = useApi<{ events: PredictionEvent[] }>(
    '/api/markets/predictions',
    { events: initialEvents }
  )
  const events = data?.events ?? []

  return (
    <div className="min-h-screen">
      <Header
        title="Events"
        subtitle="Prediction-market questions the engine compares against asset prices"
        onRefresh={reload}
        isRefreshing={isLoading}
      />
      <div className="p-4 md:p-8">
        <section aria-labelledby="events-overview" className="mb-6 max-w-3xl">
          <h2 id="events-overview" className="text-lg font-semibold text-[var(--foreground)]">
            Sample prediction events
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            This table lists prediction-market questions, their current sample odds, and their sample trading volume.
            These events are illustrative seed data rather than a live market feed. Visit{' '}
            <Link href="/settings" className="text-[var(--primary)] underline underline-offset-2">
              How it works
            </Link>{' '}
            to see how Consensusarb uses each event in its comparison model.
          </p>
        </section>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Probability</TableHead>
                  <TableHead>Volume</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <p className="font-medium">{event.title}</p>
                      {event.category && (
                        <Badge variant="muted" className="mt-1">
                          {event.category}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{event.platform}</Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatProbability(event.probability)}
                    </TableCell>
                    <TableCell className="text-[var(--muted)]">
                      {event.volume ? '$' + formatCompactNumber(event.volume) : 'Not available'}
                    </TableCell>
                  </TableRow>
                ))}
                {events.length === 0 && (
                  <StateRow
                    colSpan={4}
                    isLoading={isLoading}
                    error={error}
                    empty="No events tracked"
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
