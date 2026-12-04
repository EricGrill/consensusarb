import { EventsClient } from './events-client'
import { predictionMarketsClient } from '@/lib/mcp/prediction-markets'

export default async function EventsPage() {
  const events = await predictionMarketsClient.getTrackedMarkets()

  return <EventsClient initialEvents={events} />
}
