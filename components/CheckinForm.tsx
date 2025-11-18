'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CheckinForm({ pledgeId }: { pledgeId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'on_track' | 'struggling' | 'celebrate'>('on_track')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      pledgeId,
      status,
      notesMarkdown: formData.get('notes'),
    }

    try {
      const response = await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to create check-in')
      }

      // Reset form
      ;(e.target as HTMLFormElement).reset()
      setStatus('on_track')
      router.refresh()
    } catch (err) {
      setError('Failed to create check-in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 border rounded-lg bg-gray-50 dark:bg-gray-900">
      <h3 className="font-semibold mb-4">Add Check-in</h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Status</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStatus('on_track')}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition ${
                status === 'on_track'
                  ? 'border-green-500 bg-green-50 dark:bg-green-900'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              ✓ On Track
            </button>
            <button
              type="button"
              onClick={() => setStatus('struggling')}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition ${
                status === 'struggling'
                  ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900'
                  : 'border-gray-300 hover:border-yellow-300'
              }`}
            >
              ⚠ Struggling
            </button>
            <button
              type="button"
              onClick={() => setStatus('celebrate')}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition ${
                status === 'celebrate'
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900'
                  : 'border-gray-300 hover:border-purple-300'
              }`}
            >
              🎉 Celebrate
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium mb-2">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            required
            rows={4}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
            placeholder="How are things going? What progress have you made?"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Submit Check-in'}
        </button>
      </form>
    </div>
  )
}
