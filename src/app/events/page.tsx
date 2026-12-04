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
import { formatProbability, formatCompactNumber } from '@/lib/utils'
import { useApi } from '@/lib/hooks/use-api'
import type { PredictionEvent } from '@/lib/types'

export default function EventsPage() {
  const { data, error, isLoading, reload } = useApi<{ events: PredictionEvent[] }>(
    '/api/markets/predictions'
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
                      <div className="flex flex-wrap gap-1 mt-1">
                        {event.isSample && <Badge variant="warning">Sample</Badge>}
                        {event.category && <Badge variant="muted">{event.category}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{event.platform}</Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatProbability(event.probability)}
                    </TableCell>
                    <TableCell className="text-[var(--muted)]">
                      {event.volume ? '$' + formatCompactNumber(event.volume) : '—'}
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
