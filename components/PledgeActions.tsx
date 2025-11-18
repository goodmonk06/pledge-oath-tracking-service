'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pledge } from '@prisma/client'

export default function PledgeActions({ pledge }: { pledge: Pledge }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const updateStatus = async (status: string) => {
    if (!confirm(`Are you sure you want to mark this pledge as ${status}?`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/pledges/${pledge.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error('Failed to update pledge')
      }

      router.refresh()
    } catch (err) {
      alert('Failed to update pledge. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const deletePledge = async () => {
    if (!confirm('Are you sure you want to delete this pledge? This action cannot be undone.')) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/pledges/${pledge.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete pledge')
      }

      router.push('/pledges')
    } catch (err) {
      alert('Failed to delete pledge. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="p-6 border rounded-lg">
      <h3 className="font-semibold mb-4">Actions</h3>
      <div className="space-y-2">
        {pledge.status === 'active' && (
          <>
            <button
              onClick={() => updateStatus('completed')}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              Mark as Completed
            </button>
            <button
              onClick={() => updateStatus('broken')}
              disabled={loading}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
            >
              Mark as Broken
            </button>
          </>
        )}

        {(pledge.status === 'completed' || pledge.status === 'broken') && (
          <button
            onClick={() => updateStatus('active')}
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            Reactivate Pledge
          </button>
        )}

        <button
          onClick={deletePledge}
          disabled={loading}
          className="w-full px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900 transition disabled:opacity-50"
        >
          Delete Pledge
        </button>
      </div>
    </div>
  )
}
