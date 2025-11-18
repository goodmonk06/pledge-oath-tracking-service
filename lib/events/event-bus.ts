import { DomainEvent, EventHandler, EventType } from './types'
import { logger } from '../logger'
import { randomUUID } from 'crypto'

class EventBus {
  private handlers: Map<EventType, Set<EventHandler>> = new Map()
  private globalHandlers: Set<EventHandler> = new Set()

  /**
   * Subscribe to a specific event type
   */
  on<T extends DomainEvent>(eventType: EventType, handler: EventHandler<T>): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set())
    }

    this.handlers.get(eventType)!.add(handler as EventHandler)

    logger.debug({ eventType }, 'Event handler registered')

    // Return unsubscribe function
    return () => {
      this.handlers.get(eventType)?.delete(handler as EventHandler)
    }
  }

  /**
   * Subscribe to all events
   */
  onAll(handler: EventHandler): () => void {
    this.globalHandlers.add(handler)

    logger.debug('Global event handler registered')

    return () => {
      this.globalHandlers.delete(handler)
    }
  }

  /**
   * Emit an event
   */
  async emit<T extends DomainEvent>(
    eventType: EventType,
    data: T['data'],
    metadata?: Record<string, any>
  ): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      type: eventType,
      timestamp: new Date(),
      data,
      metadata,
    }

    logger.info({ eventType, eventId: event.id }, 'Event emitted')

    // Execute specific handlers
    const specificHandlers = this.handlers.get(eventType)
    if (specificHandlers) {
      await Promise.all(
        Array.from(specificHandlers).map(async (handler) => {
          try {
            await handler(event)
          } catch (error) {
            logger.error(
              { error, eventType, eventId: event.id },
              'Error in event handler'
            )
          }
        })
      )
    }

    // Execute global handlers
    await Promise.all(
      Array.from(this.globalHandlers).map(async (handler) => {
        try {
          await handler(event)
        } catch (error) {
          logger.error(
            { error, eventType, eventId: event.id },
            'Error in global event handler'
          )
        }
      })
    )
  }

  /**
   * Remove all handlers for a specific event type
   */
  removeAllListeners(eventType?: EventType): void {
    if (eventType) {
      this.handlers.delete(eventType)
      logger.debug({ eventType }, 'Event handlers removed')
    } else {
      this.handlers.clear()
      this.globalHandlers.clear()
      logger.debug('All event handlers removed')
    }
  }

  /**
   * Get the number of handlers for an event type
   */
  listenerCount(eventType: EventType): number {
    return this.handlers.get(eventType)?.size || 0
  }
}

// Singleton instance
export const eventBus = new EventBus()

// Helper function to create events
export function createEvent<T extends DomainEvent>(
  type: EventType,
  data: T['data'],
  metadata?: Record<string, any>
): DomainEvent {
  return {
    id: randomUUID(),
    type,
    timestamp: new Date(),
    data,
    metadata,
  }
}

export default eventBus
