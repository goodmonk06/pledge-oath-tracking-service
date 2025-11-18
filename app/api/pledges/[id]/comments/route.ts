import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { handleError, NotFoundError } from '@/lib/errors'
import { logger } from '@/lib/logger'

const createCommentSchema = z.object({
  authorId: z.string(),
  content: z.string().min(1),
  parentId: z.string().optional(),
  mentions: z.array(z.string()).default([]),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pledgeId = params.id

    // Verify pledge exists
    const pledge = await prisma.pledge.findUnique({
      where: { id: pledgeId },
    })

    if (!pledge) {
      throw new NotFoundError('Pledge', pledgeId)
    }

    // Fetch comments with nested replies
    const comments = await prisma.pledgeComment.findMany({
      where: {
        pledgeId,
        parentId: null, // Only root comments
      },
      include: {
        replies: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(comments)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pledgeId = params.id
    const body = await request.json()
    const { authorId, content, parentId, mentions } = createCommentSchema.parse(body)

    // Verify pledge exists
    const pledge = await prisma.pledge.findUnique({
      where: { id: pledgeId },
    })

    if (!pledge) {
      throw new NotFoundError('Pledge', pledgeId)
    }

    // If parentId provided, verify parent comment exists
    if (parentId) {
      const parentComment = await prisma.pledgeComment.findUnique({
        where: { id: parentId },
      })

      if (!parentComment || parentComment.pledgeId !== pledgeId) {
        throw new NotFoundError('Parent comment', parentId)
      }
    }

    // Create comment and history entry in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const comment = await tx.pledgeComment.create({
        data: {
          pledgeId,
          authorId,
          content,
          parentId,
          mentions,
        },
      })

      await tx.pledgeHistory.create({
        data: {
          pledgeId,
          action: 'comment_added',
          actorId: authorId,
          changes: {
            commentId: comment.id,
            isReply: !!parentId,
          },
        },
      })

      return comment
    })

    logger.info(
      { pledgeId, commentId: result.id, isReply: !!parentId },
      'Comment created'
    )

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
