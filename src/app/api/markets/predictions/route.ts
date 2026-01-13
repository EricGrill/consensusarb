import { NextResponse } from 'next/server'
import { predictionMarketsClient } from '@/lib/mcp/prediction-markets'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('query')
  const category = searchParams.get('category')

  try {
    let events = await predictionMarketsClient.getTrackedMarkets()

    if (query) {
      events = events.filter(e =>
        e.title.toLowerCase().includes(query.toLowerCase())
      )
    }

    if (category) {
      events = events.filter(e => e.category === category)
    }

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Error fetching predictions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch predictions' },
      { status: 500 }
    )
  }
}
