import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const createPledgeSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().min(1),
  title: z.string().min(1).max(200),
  descriptionMarkdown: z.string(),
  startAt: z.string().datetime().optional(),
  dueAt: z.string().datetime().optional().nullable(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const communityId = searchParams.get('communityId')
    const status = searchParams.get('status')

    const where: any = {}
    if (memberId) where.memberId = memberId
    if (communityId) where.communityId = communityId
    if (status) where.status = status

    const pledges = await prisma.pledge.findMany({
      where,
      include: {
        checkins: {
          orderBy: { ts: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(pledges)
  } catch (error) {
    console.error('Error fetching pledges:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pledges' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createPledgeSchema.parse(body)

    const pledge = await prisma.pledge.create({
      data: {
        ...validatedData,
        startAt: validatedData.startAt
          ? new Date(validatedData.startAt)
          : new Date(),
        dueAt: validatedData.dueAt ? new Date(validatedData.dueAt) : null,
      },
    })

    return NextResponse.json(pledge, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating pledge:', error)
    return NextResponse.json(
      { error: 'Failed to create pledge' },
      { status: 500 }
    )
  }
}
