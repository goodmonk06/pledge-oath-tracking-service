import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { handleError } from '@/lib/errors'
import { logger } from '@/lib/logger'

const createTemplateSchema = z.object({
  title: z.string().min(1).max(200),
  descriptionMarkdown: z.string(),
  category: z.enum([
    'health',
    'learning',
    'productivity',
    'social',
    'creative',
    'financial',
    'spiritual',
    'other',
  ]),
  suggestedDuration: z.number().int().positive().optional(),
  variables: z.array(z.object({
    name: z.string(),
    label: z.string(),
    type: z.enum(['text', 'number', 'date']),
    placeholder: z.string().optional(),
    defaultValue: z.any().optional(),
  })),
  tags: z.array(z.string()),
  isPublic: z.boolean().default(true),
  creatorId: z.string(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const isPublic = searchParams.get('isPublic')
    const creatorId = searchParams.get('creatorId')

    const where: any = {}
    if (category) where.category = category
    if (isPublic !== null) where.isPublic = isPublic === 'true'
    if (creatorId) where.creatorId = creatorId

    const templates = await prisma.pledgeTemplate.findMany({
      where,
      orderBy: [
        { usageCount: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    logger.info({ count: templates.length, filters: where }, 'Templates fetched')

    return NextResponse.json(templates)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createTemplateSchema.parse(body)

    const template = await prisma.pledgeTemplate.create({
      data: validatedData,
    })

    logger.info({ templateId: template.id }, 'Template created')

    return NextResponse.json(template, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
