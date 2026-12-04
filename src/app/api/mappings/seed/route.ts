import { NextResponse } from 'next/server'
import { writesEnabled, READ_ONLY_MESSAGE } from '@/lib/runtime/mode'
import { getPrisma } from '@/lib/db/prisma'
import { seedMappings } from '@/lib/signals/engine'

export async function POST() {
  if (!writesEnabled()) {
    return NextResponse.json({ error: READ_ONLY_MESSAGE }, { status: 403 })
  }
  try {
    // Check if mappings already exist
    const existingCount = await (await getPrisma()).mapping.count()

    if (existingCount > 0) {
      return NextResponse.json({
        message: 'Mappings already seeded',
        count: existingCount
      })
    }

    // Create seed mappings
    for (const mapping of seedMappings) {
      await (await getPrisma()).mapping.create({
        data: {
          eventPattern: mapping.eventPattern,
          category: mapping.category,
          assets: {
            create: mapping.assets
          }
        }
      })
    }

    return NextResponse.json({
      message: 'Mappings seeded successfully',
      count: seedMappings.length
    })
  } catch (error) {
    console.error('Error seeding mappings:', error)
    return NextResponse.json(
      { error: 'Failed to seed mappings' },
      { status: 500 }
    )
  }
}
