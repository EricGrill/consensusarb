import { NextResponse } from 'next/server'
import { paperTradingEngine } from '@/lib/trading/paper-trading'

export async function GET() {
  try {
    const portfolio = await paperTradingEngine.getOrCreatePortfolio()

    return NextResponse.json({ portfolio })
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    return NextResponse.json(
      { error: 'Failed to fetch portfolio' },
      { status: 500 }
    )
  }
}
