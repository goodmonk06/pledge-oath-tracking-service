// Notification Adapter Interface

export interface NotificationPayload {
  to: string | string[]
  subject?: string
  message: string
  data?: Record<string, any>
  priority?: 'low' | 'normal' | 'high'
}

export interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>
  sendBatch(payloads: NotificationPayload[]): Promise<void>
}

// In-Memory Implementation (for development/testing)
export class InMemoryNotificationAdapter implements INotificationAdapter {
  private notifications: NotificationPayload[] = []

  async send(payload: NotificationPayload): Promise<void> {
    this.notifications.push(payload)
    console.log('[Notification]', payload)
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    this.notifications.push(...payloads)
    console.log('[Notifications]', `Sent ${payloads.length} notifications`)
  }

  getNotifications(): NotificationPayload[] {
    return this.notifications
  }

  clear(): void {
    this.notifications = []
  }
}

// Console Implementation (logs to console)
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    console.log('=== NOTIFICATION ===')
    console.log('To:', payload.to)
    if (payload.subject) console.log('Subject:', payload.subject)
    console.log('Message:', payload.message)
    if (payload.data) console.log('Data:', JSON.stringify(payload.data, null, 2))
    console.log('===================')
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    console.log(`=== BATCH NOTIFICATION (${payloads.length}) ===`)
    for (const payload of payloads) {
      await this.send(payload)
    }
    console.log('===================================')
  }
}

// Webhook Implementation
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<void> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Webhook notification failed:', error)
      throw error
    }
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    await Promise.all(payloads.map((p) => this.send(p)))
  }
}

// Factory function
export function createNotificationAdapter(): INotificationAdapter {
  const webhookUrl = process.env.WEBHOOK_URL

  if (webhookUrl) {
    return new WebhookNotificationAdapter(webhookUrl)
  }

  if (process.env.NODE_ENV === 'production') {
    return new ConsoleNotificationAdapter()
  }

  return new InMemoryNotificationAdapter()
}

// Singleton instance
export const notificationAdapter = createNotificationAdapter()
