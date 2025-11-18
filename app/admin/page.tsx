import Link from 'next/link'
import prisma from '@/lib/prisma'
import { formatStatus, getStatusColor } from '@/lib/pledge-utils'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  // Get all pledges across all communities
  const pledges = await prisma.pledge.findMany({
    include: {
      checkins: {
        orderBy: { ts: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Calculate statistics
  const stats = {
    total: pledges.length,
    active: pledges.filter((p) => p.status === 'active').length,
    completed: pledges.filter((p) => p.status === 'completed').length,
    broken: pledges.filter((p) => p.status === 'broken').length,
    expired: pledges.filter((p) => p.status === 'expired').length,
  }

  // Get unique members and communities
  const uniqueMembers = new Set(pledges.map((p) => p.memberId)).size
  const uniqueCommunities = new Set(pledges.map((p) => p.communityId)).size

  // Get recent check-ins
  const recentCheckins = await prisma.pledgeCheckin.findMany({
    take: 10,
    orderBy: { ts: 'desc' },
    include: {
      pledge: {
        select: {
          id: true,
          title: true,
          memberId: true,
        },
      },
    },
  })

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-gray-600 dark:text-gray-400 hover:underline mb-2 block"
          >
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Overview of all pledges across the platform
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="p-6 border rounded-lg bg-blue-50 dark:bg-blue-900">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-200">
              {stats.total}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Total Pledges
            </div>
          </div>

          <div className="p-6 border rounded-lg bg-green-50 dark:bg-green-900">
            <div className="text-3xl font-bold text-green-600 dark:text-green-200">
              {stats.active}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Active Pledges
            </div>
          </div>

          <div className="p-6 border rounded-lg">
            <div className="text-3xl font-bold">{uniqueMembers}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Active Members
            </div>
          </div>

          <div className="p-6 border rounded-lg">
            <div className="text-3xl font-bold">{uniqueCommunities}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Communities
            </div>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="p-6 border rounded-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">Status Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl font-bold text-green-600">
                {stats.completed}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Completed
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">{stats.broken}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Broken
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-600">
                {stats.expired}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Expired
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {stats.completed > 0
                  ? Math.round((stats.completed / (stats.completed + stats.broken)) * 100)
                  : 0}
                %
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Success Rate
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Pledges */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Recent Pledges</h2>
            <div className="space-y-3">
              {pledges.slice(0, 10).map((pledge) => (
                <Link
                  key={pledge.id}
                  href={`/pledges/${pledge.id}`}
                  className="block p-4 border rounded-lg hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-semibold">{pledge.title}</div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                        pledge.status
                      )}`}
                    >
                      {formatStatus(pledge.status)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Member: {pledge.memberId} • Created:{' '}
                    {format(new Date(pledge.createdAt), 'MMM d, yyyy')}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Check-ins */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Recent Check-ins</h2>
            <div className="space-y-3">
              {recentCheckins.map((checkin) => (
                <Link
                  key={checkin.id}
                  href={`/pledges/${checkin.pledge.id}`}
                  className="block p-4 border rounded-lg hover:shadow-md transition"
                >
                  <div className="font-semibold mb-2">{checkin.pledge.title}</div>
                  <div className="text-sm mb-2 line-clamp-2">
                    {checkin.notesMarkdown}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>{checkin.pledge.memberId}</span>
                    <span>•</span>
                    <span>{format(new Date(checkin.ts), 'MMM d, h:mm a')}</span>
                    <span>•</span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        checkin.status === 'on_track'
                          ? 'bg-green-100 text-green-800'
                          : checkin.status === 'struggling'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {formatStatus(checkin.status)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
