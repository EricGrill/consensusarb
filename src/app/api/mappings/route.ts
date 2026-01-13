import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET() {
  try {
    const mappings = await prisma.mapping.findMany({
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
  try {
    const body = await request.json()
    const { eventPattern, category, assets } = body

    if (!eventPattern || !assets || assets.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const mapping = await prisma.mapping.create({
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
