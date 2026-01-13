import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { seedMappings } from '@/lib/signals/engine'

export async function POST() {
  try {
    // Check if mappings already exist
    const existingCount = await prisma.mapping.count()

    if (existingCount > 0) {
      return NextResponse.json({
        message: 'Mappings already seeded',
        count: existingCount
      })
    }

    // Create seed mappings
    for (const mapping of seedMappings) {
      await prisma.mapping.create({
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
