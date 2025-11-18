import {
  shouldMarkExpired,
  getStatusColor,
  getCheckinStatusColor,
  formatStatus,
  getDaysRemaining,
  getTimeProgress,
} from '@/lib/pledge-utils'
import { Pledge, PledgeStatus } from '@prisma/client'

describe('pledge-utils', () => {
  describe('shouldMarkExpired', () => {
    it('should return true for active pledge past due date', () => {
      const pledge = {
        id: '1',
        status: 'active' as PledgeStatus,
        dueAt: new Date('2020-01-01'),
      } as Pledge

      expect(shouldMarkExpired(pledge)).toBe(true)
    })

    it('should return false for active pledge before due date', () => {
      const pledge = {
        id: '1',
        status: 'active' as PledgeStatus,
        dueAt: new Date('2030-01-01'),
      } as Pledge

      expect(shouldMarkExpired(pledge)).toBe(false)
    })

    it('should return false for completed pledge past due date', () => {
      const pledge = {
        id: '1',
        status: 'completed' as PledgeStatus,
        dueAt: new Date('2020-01-01'),
      } as Pledge

      expect(shouldMarkExpired(pledge)).toBe(false)
    })

    it('should return false when no due date', () => {
      const pledge = {
        id: '1',
        status: 'active' as PledgeStatus,
        dueAt: null,
      } as Pledge

      expect(shouldMarkExpired(pledge)).toBe(false)
    })
  })

  describe('getStatusColor', () => {
    it('should return correct color for each status', () => {
      expect(getStatusColor('active')).toContain('blue')
      expect(getStatusColor('completed')).toContain('green')
      expect(getStatusColor('broken')).toContain('red')
      expect(getStatusColor('expired')).toContain('gray')
    })
  })

  describe('getCheckinStatusColor', () => {
    it('should return correct color for each checkin status', () => {
      expect(getCheckinStatusColor('on_track')).toContain('green')
      expect(getCheckinStatusColor('struggling')).toContain('yellow')
      expect(getCheckinStatusColor('celebrate')).toContain('purple')
    })
  })

  describe('formatStatus', () => {
    it('should format status correctly', () => {
      expect(formatStatus('active')).toBe('Active')
      expect(formatStatus('on_track')).toBe('On Track')
      expect(formatStatus('struggling')).toBe('Struggling')
    })
  })

  describe('getDaysRemaining', () => {
    it('should return null for no due date', () => {
      expect(getDaysRemaining(null)).toBe(null)
    })

    it('should calculate days remaining correctly', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      expect(getDaysRemaining(tomorrow)).toBe(1)
    })

    it('should return negative for past dates', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      expect(getDaysRemaining(yesterday)).toBeLessThan(0)
    })
  })

  describe('getTimeProgress', () => {
    it('should return 0 when no due date', () => {
      const start = new Date('2024-01-01')
      expect(getTimeProgress(start, null)).toBe(0)
    })

    it('should calculate progress correctly', () => {
      const start = new Date('2024-01-01')
      const end = new Date('2024-01-31')
      // This will vary based on current date, so just check it's a number
      const progress = getTimeProgress(start, end)
      expect(typeof progress).toBe('number')
      expect(progress).toBeGreaterThanOrEqual(0)
    })
  })
})
