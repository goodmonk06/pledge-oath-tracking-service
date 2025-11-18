import Link from 'next/link'
import { Pledge, PledgeCheckin } from '@prisma/client'
import { formatStatus, getStatusColor, getDaysRemaining } from '@/lib/pledge-utils'
import { format } from 'date-fns'

type PledgeWithCheckins = Pledge & {
  checkins: PledgeCheckin[]
}

export default function PledgeCard({ pledge }: { pledge: PledgeWithCheckins }) {
  const daysRemaining = getDaysRemaining(pledge.dueAt)
  const lastCheckin = pledge.checkins[0]

  return (
    <Link
      href={`/pledges/${pledge.id}`}
      className="block p-6 border rounded-lg hover:shadow-lg transition-shadow"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-semibold">{pledge.title}</h3>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
            pledge.status
          )}`}
        >
          {formatStatus(pledge.status)}
        </span>
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
        <div>Started: {format(new Date(pledge.startAt), 'MMM d, yyyy')}</div>
        {pledge.dueAt && (
          <div>
            Due: {format(new Date(pledge.dueAt), 'MMM d, yyyy')}
            {daysRemaining !== null && pledge.status === 'active' && (
              <span
                className={`ml-2 ${
                  daysRemaining < 7 ? 'text-red-600 font-semibold' : ''
                }`}
              >
                ({daysRemaining} days remaining)
              </span>
            )}
          </div>
        )}
      </div>

      {lastCheckin && (
        <div className="mt-3 pt-3 border-t text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">
              Last check-in:
            </span>
            <span className="font-medium">
              {format(new Date(lastCheckin.ts), 'MMM d')}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-xs ${
                lastCheckin.status === 'on_track'
                  ? 'bg-green-100 text-green-800'
                  : lastCheckin.status === 'struggling'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-purple-100 text-purple-800'
              }`}
            >
              {formatStatus(lastCheckin.status)}
            </span>
          </div>
        </div>
      )}
    </Link>
  )
}
