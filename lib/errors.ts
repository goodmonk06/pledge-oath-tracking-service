import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { logger } from './logger'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
    Error.captureStackTrace(this, this.constructor)
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, 'VALIDATION_ERROR', details)
    this.name = 'ValidationError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    const message = id ? `${resource} with id ${id} not found` : `${resource} not found`
    super(404, message, 'NOT_FOUND')
    this.name = 'NotFoundError'
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED')
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(403, message, 'FORBIDDEN')
    this.name = 'ForbiddenError'
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message, 'CONFLICT')
    this.name = 'ConflictError'
  }
}

export interface ErrorResponse {
  error: {
    message: string
    code?: string
    details?: any
    timestamp: string
  }
}

export function handleError(error: unknown): NextResponse<ErrorResponse> {
  logger.error({ error }, 'Error occurred')

  // Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          message: 'Validation error',
          code: 'VALIDATION_ERROR',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      },
      { status: 400 }
    )
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          error: {
            message: 'A record with this value already exists',
            code: 'UNIQUE_CONSTRAINT',
            details: error.meta,
            timestamp: new Date().toISOString(),
          },
        },
        { status: 409 }
      )
    }

    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          error: {
            message: 'Record not found',
            code: 'NOT_FOUND',
            timestamp: new Date().toISOString(),
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        error: {
          message: 'Database error',
          code: 'DATABASE_ERROR',
          timestamp: new Date().toISOString(),
        },
      },
      { status: 500 }
    )
  }

  // App errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: error.code,
          details: error.details,
          timestamp: new Date().toISOString(),
        },
      },
      { status: error.statusCode }
    )
  }

  // Unknown errors
  const message = error instanceof Error ? error.message : 'An unexpected error occurred'

  return NextResponse.json(
    {
      error: {
        message,
        code: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString(),
      },
    },
    { status: 500 }
  )
}

export async function withErrorHandling<T>(
  handler: () => Promise<T>
): Promise<NextResponse<T> | NextResponse<ErrorResponse>> {
  try {
    const result = await handler()
    return NextResponse.json(result as T)
  } catch (error) {
    return handleError(error)
  }
}
