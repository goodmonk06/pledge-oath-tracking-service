import { Pledge, PledgeStatus } from '@prisma/client'

/**
 * Check if a pledge should be marked as expired
 */
export function shouldMarkExpired(pledge: Pledge): boolean {
  if (!pledge.dueAt || pledge.status !== 'active') {
    return false
  }
  return new Date() > pledge.dueAt
}

/**
 * Get badge color for pledge status
 */
export function getStatusColor(status: PledgeStatus): string {
  switch (status) {
    case 'active':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'completed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'broken':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'expired':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

/**
 * Get badge color for check-in status
 */
export function getCheckinStatusColor(status: string): string {
  switch (status) {
    case 'on_track':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'struggling':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'celebrate':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

/**
 * Format status for display
 */
export function formatStatus(status: string): string {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Calculate days remaining for a pledge
 */
export function getDaysRemaining(dueAt: Date | null): number | null {
  if (!dueAt) return null
  const now = new Date()
  const diff = dueAt.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

/**
 * Get progress percentage based on time
 */
export function getTimeProgress(startAt: Date, dueAt: Date | null): number {
  if (!dueAt) return 0
  const now = new Date()
  const total = dueAt.getTime() - startAt.getTime()
  const elapsed = now.getTime() - startAt.getTime()
  return Math.min(100, Math.max(0, (elapsed / total) * 100))
}
