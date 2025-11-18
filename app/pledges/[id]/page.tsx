import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { formatStatus, getStatusColor, getDaysRemaining, getTimeProgress } from '@/lib/pledge-utils'
import { format } from 'date-fns'
import ReactMarkdown from 'react-markdown'
import CheckinForm from '@/components/CheckinForm'
import CheckinList from '@/components/CheckinList'
import PledgeActions from '@/components/PledgeActions'

export const dynamic = 'force-dynamic'

export default async function PledgeDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const pledge = await prisma.pledge.findUnique({
    where: { id: params.id },
    include: {
      checkins: {
        orderBy: { ts: 'desc' },
      },
    },
  })

  if (!pledge) {
    notFound()
  }

  const daysRemaining = getDaysRemaining(pledge.dueAt)
  const timeProgress = pledge.dueAt ? getTimeProgress(pledge.startAt, pledge.dueAt) : null

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/pledges"
          className="text-sm text-gray-600 dark:text-gray-400 hover:underline mb-4 block"
        >
          ← Back to Pledges
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-4xl font-bold">{pledge.title}</h1>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                    pledge.status
                  )}`}
                >
                  {formatStatus(pledge.status)}
                </span>
              </div>

              <div className="prose dark:prose-invert max-w-none">
                <ReactMarkdown>{pledge.descriptionMarkdown}</ReactMarkdown>
              </div>
            </div>

            {/* Check-ins Section */}
            <div className="mt-8">
              <h2 className="text-2xl font-semibold mb-4">Check-ins</h2>

              {pledge.status === 'active' && (
                <div className="mb-6">
                  <CheckinForm pledgeId={pledge.id} />
                </div>
              )}

              <CheckinList checkins={pledge.checkins} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Timeline Info */}
              <div className="p-6 border rounded-lg">
                <h3 className="font-semibold mb-4">Timeline</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">
                      Started:
                    </span>
                    <div className="font-medium">
                      {format(new Date(pledge.startAt), 'MMM d, yyyy')}
                    </div>
                  </div>

                  {pledge.dueAt && (
                    <>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">
                          Due:
                        </span>
                        <div className="font-medium">
                          {format(new Date(pledge.dueAt), 'MMM d, yyyy')}
                        </div>
                      </div>

                      {daysRemaining !== null && pledge.status === 'active' && (
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">
                            Remaining:
                          </span>
                          <div
                            className={`font-semibold ${
                              daysRemaining < 7 ? 'text-red-600' : 'text-green-600'
                            }`}
                          >
                            {daysRemaining} days
                          </div>
                        </div>
                      )}

                      {timeProgress !== null && pledge.status === 'active' && (
                        <div>
                          <span className="text-gray-600 dark:text-gray-400 block mb-2">
                            Progress:
                          </span>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(100, timeProgress)}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {Math.round(timeProgress)}% time elapsed
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {!pledge.dueAt && (
                    <div className="text-gray-600 dark:text-gray-400 italic">
                      No due date set (open-ended)
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="p-6 border rounded-lg">
                <h3 className="font-semibold mb-4">Statistics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Total check-ins:
                    </span>
                    <span className="font-medium">{pledge.checkins.length}</span>
                  </div>
                  {pledge.checkins.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Last check-in:
                      </span>
                      <span className="font-medium">
                        {format(new Date(pledge.checkins[0].ts), 'MMM d')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <PledgeActions pledge={pledge} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
