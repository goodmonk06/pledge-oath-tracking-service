import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const createCheckinSchema = z.object({
  pledgeId: z.string().min(1),
  status: z.enum(['on_track', 'struggling', 'celebrate']),
  notesMarkdown: z.string(),
  ts: z.string().datetime().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const pledgeId = searchParams.get('pledgeId')

    const where: any = {}
    if (pledgeId) where.pledgeId = pledgeId

    const checkins = await prisma.pledgeCheckin.findMany({
      where,
      include: {
        pledge: {
          select: {
            id: true,
            title: true,
            memberId: true,
          },
        },
      },
      orderBy: { ts: 'desc' },
    })

    return NextResponse.json(checkins)
  } catch (error) {
    console.error('Error fetching check-ins:', error)
    return NextResponse.json(
      { error: 'Failed to fetch check-ins' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createCheckinSchema.parse(body)

    // Verify pledge exists
    const pledge = await prisma.pledge.findUnique({
      where: { id: validatedData.pledgeId },
    })

    if (!pledge) {
      return NextResponse.json({ error: 'Pledge not found' }, { status: 404 })
    }

    const checkin = await prisma.pledgeCheckin.create({
      data: {
        ...validatedData,
        ts: validatedData.ts ? new Date(validatedData.ts) : new Date(),
      },
    })

    return NextResponse.json(checkin, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating check-in:', error)
    return NextResponse.json(
      { error: 'Failed to create check-in' },
      { status: 500 }
    )
  }
}
