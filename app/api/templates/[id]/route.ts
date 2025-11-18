import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { handleError, NotFoundError } from '@/lib/errors'
import { logger } from '@/lib/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const template = await prisma.pledgeTemplate.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: { pledges: true },
        },
      },
    })

    if (!template) {
      throw new NotFoundError('Template', params.id)
    }

    return NextResponse.json(template)
  } catch (error) {
    return handleError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    const template = await prisma.pledgeTemplate.update({
      where: { id: params.id },
      data: body,
    })

    logger.info({ templateId: template.id }, 'Template updated')

    return NextResponse.json(template)
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.pledgeTemplate.delete({
      where: { id: params.id },
    })

    logger.info({ templateId: params.id }, 'Template deleted')

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleError(error)
  }
}
