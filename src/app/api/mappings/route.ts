import { NextResponse } from 'next/server'
import { hasDatabase, writesEnabled, READ_ONLY_MESSAGE } from '@/lib/runtime/mode'
import { seedMappings } from '@/lib/signals/engine'
import { getPrisma } from '@/lib/db/prisma'

export async function GET() {
  if (!hasDatabase()) {
    return NextResponse.json({
      mappings: seedMappings.map((m, i) => ({ ...m, id: `seed-${i + 1}` }))
    })
  }

  try {
    const mappings = await (await getPrisma()).mapping.findMany({
      include: { assets: true }
    })

    return NextResponse.json({ mappings })
  } catch (error) {
    console.error('Error fetching mappings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mappings' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  if (!writesEnabled()) {
    return NextResponse.json({ error: READ_ONLY_MESSAGE }, { status: 403 })
  }
  try {
    const body = await request.json()
    const { eventPattern, category, assets } = body

    if (!eventPattern || !assets || assets.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const mapping = await (await getPrisma()).mapping.create({
      data: {
        eventPattern,
        category,
        assets: {
          create: assets.map((a: { ticker: string; direction: string; weight?: number }) => ({
            ticker: a.ticker,
            direction: a.direction,
            weight: a.weight || 1.0
          }))
        }
      },
      include: { assets: true }
    })

    return NextResponse.json({ mapping })
  } catch (error) {
    console.error('Error creating mapping:', error)
    return NextResponse.json(
      { error: 'Failed to create mapping' },
      { status: 500 }
    )
  }
}
