import { logger } from './logger'

export interface MetricLabels {
  [key: string]: string | number
}

class MetricsCollector {
  private metrics: Map<string, any[]> = new Map()
  private enabled: boolean

  constructor() {
    this.enabled = process.env.ENABLE_METRICS === 'true'
  }

  recordCounter(name: string, value: number = 1, labels: MetricLabels = {}) {
    if (!this.enabled) return

    const key = `counter_${name}`
    if (!this.metrics.has(key)) {
      this.metrics.set(key, [])
    }

    this.metrics.get(key)?.push({
      timestamp: new Date(),
      value,
      labels,
    })

    logger.debug({ metric: name, value, labels }, 'Counter recorded')
  }

  recordGauge(name: string, value: number, labels: MetricLabels = {}) {
    if (!this.enabled) return

    const key = `gauge_${name}`
    if (!this.metrics.has(key)) {
      this.metrics.set(key, [])
    }

    this.metrics.get(key)?.push({
      timestamp: new Date(),
      value,
      labels,
    })

    logger.debug({ metric: name, value, labels }, 'Gauge recorded')
  }

  recordHistogram(name: string, value: number, labels: MetricLabels = {}) {
    if (!this.enabled) return

    const key = `histogram_${name}`
    if (!this.metrics.has(key)) {
      this.metrics.set(key, [])
    }

    this.metrics.get(key)?.push({
      timestamp: new Date(),
      value,
      labels,
    })

    logger.debug({ metric: name, value, labels }, 'Histogram recorded')
  }

  getMetrics(name?: string): any {
    if (name) {
      return this.metrics.get(name) || []
    }
    return Object.fromEntries(this.metrics)
  }

  reset() {
    this.metrics.clear()
  }
}

export const metrics = new MetricsCollector()

// Helper functions for common metrics
export const recordApiCall = (endpoint: string, method: string, statusCode: number) => {
  metrics.recordCounter('api_calls_total', 1, { endpoint, method, status: statusCode })
}

export const recordDatabaseQuery = (operation: string, duration: number) => {
  metrics.recordHistogram('db_query_duration_ms', duration, { operation })
  metrics.recordCounter('db_queries_total', 1, { operation })
}

export const recordPledgeCreated = (communityId: string) => {
  metrics.recordCounter('pledges_created_total', 1, { communityId })
}

export const recordCheckinCreated = (status: string) => {
  metrics.recordCounter('checkins_created_total', 1, { status })
}

export const recordPledgeStatusChanged = (from: string, to: string) => {
  metrics.recordCounter('pledge_status_changed_total', 1, { from, to })
}

export default metrics
