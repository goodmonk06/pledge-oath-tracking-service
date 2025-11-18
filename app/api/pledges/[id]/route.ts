import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const updatePledgeSchema = z.object({
  status: z.enum(['active', 'completed', 'broken', 'expired']).optional(),
  title: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().optional(),
  dueAt: z.string().datetime().optional().nullable(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pledge = await prisma.pledge.findUnique({
      where: { id: params.id },
      include: {
        checkins: {
          orderBy: { ts: 'desc' },
        },
      },
    })

    if (!pledge) {
      return NextResponse.json({ error: 'Pledge not found' }, { status: 404 })
    }

    return NextResponse.json(pledge)
  } catch (error) {
    console.error('Error fetching pledge:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pledge' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = updatePledgeSchema.parse(body)

    const updateData: any = { ...validatedData }
    if (validatedData.dueAt !== undefined) {
      updateData.dueAt = validatedData.dueAt ? new Date(validatedData.dueAt) : null
    }

    const pledge = await prisma.pledge.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(pledge)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating pledge:', error)
    return NextResponse.json(
      { error: 'Failed to update pledge' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.pledge.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting pledge:', error)
    return NextResponse.json(
      { error: 'Failed to delete pledge' },
      { status: 500 }
    )
  }
}
