import { NextResponse } from 'next/server'
import { signalEngine } from '@/lib/signals/engine'

export async function GET() {
  try {
    const signals = await signalEngine.calculateSignals()

    return NextResponse.json({
      signals,
      summary: {
        totalSignals: signals.length,
        avgDelta: signals.length > 0
          ? signals.reduce((sum, s) => sum + Math.abs(s.delta), 0) / signals.length
          : 0,
        topSignal: signals[0] || null
      }
    })
  } catch (error) {
    console.error('Error calculating signals:', error)
    return NextResponse.json(
      { error: 'Failed to calculate signals' },
      { status: 500 }
    )
  }
}
