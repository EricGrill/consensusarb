import { NextResponse } from 'next/server'
import { marketDataClient } from '@/lib/mcp/market-data'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tickers = searchParams.get('tickers')?.split(',') || []

  try {
    if (tickers.length > 0) {
      const assets = await marketDataClient.getQuotes(tickers)
      return NextResponse.json({ assets })
    }

    // Return market summary if no specific tickers
    const summary = await marketDataClient.getMarketSummary()
    return NextResponse.json(summary)
  } catch (error) {
    console.error('Error fetching assets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assets' },
      { status: 500 }
    )
  }
}
