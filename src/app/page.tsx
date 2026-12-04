import { DashboardClient } from './dashboard-client'
import { predictionMarketsClient } from '@/lib/mcp/prediction-markets'
import { signalEngine } from '@/lib/signals/engine'

export default async function DashboardPage() {
  const [signals, events] = await Promise.all([
    signalEngine.calculateSignals(),
    predictionMarketsClient.getTrackedMarkets()
  ])

  return <DashboardClient initialSignals={signals} initialEvents={events} />
}
