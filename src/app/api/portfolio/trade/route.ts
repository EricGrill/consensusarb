import { NextResponse } from 'next/server'
import { writesEnabled, READ_ONLY_MESSAGE } from '@/lib/runtime/mode'
import { paperTradingEngine } from '@/lib/trading/paper-trading'

export async function POST(request: Request) {
  if (!writesEnabled()) {
    return NextResponse.json({ error: READ_ONLY_MESSAGE }, { status: 403 })
  }
  try {
    const body = await request.json()
    const { portfolioId, ticker, side, quantity, price, type, signalId } = body

    if (!portfolioId || !ticker || !side || !quantity || !price || !type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const trade = await paperTradingEngine.executeTrade({
      portfolioId,
      ticker,
      side,
      quantity,
      price,
      type,
      signalId
    })

    return NextResponse.json({ trade })
  } catch (error) {
    console.error('Error executing trade:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute trade' },
      { status: 500 }
    )
  }
}
