'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NewPledgePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      memberId: 'member-001', // In a real app, this would come from auth
      communityId: 'community-001',
      title: formData.get('title'),
      descriptionMarkdown: formData.get('description'),
      dueAt: formData.get('dueAt') || null,
    }

    try {
      const response = await fetch('/api/pledges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to create pledge')
      }

      const pledge = await response.json()
      router.push(`/pledges/${pledge.id}`)
    } catch (err) {
      setError('Failed to create pledge. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/pledges"
          className="text-sm text-gray-600 dark:text-gray-400 hover:underline mb-4 block"
        >
          ← Back to Pledges
        </Link>

        <h1 className="text-4xl font-bold mb-8">Create New Pledge</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium mb-2"
            >
              Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              maxLength={200}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
              placeholder="e.g., Complete TypeScript Course"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium mb-2"
            >
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={10}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 font-mono text-sm"
              placeholder="Write your pledge description in Markdown...

# Why this matters

Explain your motivation and goals

# Daily commitment

What will you do each day?"
            />
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Supports Markdown formatting
            </p>
          </div>

          <div>
            <label
              htmlFor="dueAt"
              className="block text-sm font-medium mb-2"
            >
              Due Date (Optional)
            </label>
            <input
              type="date"
              id="dueAt"
              name="dueAt"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
            />
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Leave empty for open-ended pledges
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Pledge'}
            </button>
            <Link
              href="/pledges"
              className="px-6 py-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  )
}
