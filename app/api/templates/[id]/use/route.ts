import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { handleError, NotFoundError } from '@/lib/errors'
import { logger } from '@/lib/logger'

const useTemplateSchema = z.object({
  memberId: z.string(),
  communityId: z.string(),
  variables: z.record(z.any()), // Key-value pairs for variable substitution
  dueAt: z.string().datetime().optional(),
})

// Utility function to replace variables in text
function replaceVariables(text: string, variables: Record<string, any>): string {
  let result = text
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    result = result.replace(regex, String(value))
  })
  return result
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { memberId, communityId, variables, dueAt } = useTemplateSchema.parse(body)

    // Fetch the template
    const template = await prisma.pledgeTemplate.findUnique({
      where: { id: params.id },
    })

    if (!template) {
      throw new NotFoundError('Template', params.id)
    }

    // Replace variables in title and description
    const title = replaceVariables(template.title, variables)
    const descriptionMarkdown = replaceVariables(template.descriptionMarkdown, variables)

    // Calculate due date if suggested duration is provided
    let calculatedDueAt: Date | null = null
    if (dueAt) {
      calculatedDueAt = new Date(dueAt)
    } else if (template.suggestedDuration) {
      calculatedDueAt = new Date()
      calculatedDueAt.setDate(calculatedDueAt.getDate() + template.suggestedDuration)
    }

    // Create the pledge from template
    const pledge = await prisma.$transaction(async (tx) => {
      // Create pledge
      const newPledge = await tx.pledge.create({
        data: {
          memberId,
          communityId,
          title,
          descriptionMarkdown,
          templateId: template.id,
          dueAt: calculatedDueAt,
          status: 'active',
        },
      })

      // Increment template usage count
      await tx.pledgeTemplate.update({
        where: { id: template.id },
        data: {
          usageCount: {
            increment: 1,
          },
        },
      })

      // Create history entry
      await tx.pledgeHistory.create({
        data: {
          pledgeId: newPledge.id,
          action: 'created',
          actorId: memberId,
          changes: {
            templateId: template.id,
            templateTitle: template.title,
          },
        },
      })

      return newPledge
    })

    logger.info(
      { pledgeId: pledge.id, templateId: template.id },
      'Pledge created from template'
    )

    return NextResponse.json(pledge, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
