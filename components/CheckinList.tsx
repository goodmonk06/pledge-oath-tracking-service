import { PledgeCheckin } from '@prisma/client'
import { format } from 'date-fns'
import { formatStatus, getCheckinStatusColor } from '@/lib/pledge-utils'
import ReactMarkdown from 'react-markdown'

export default function CheckinList({ checkins }: { checkins: PledgeCheckin[] }) {
  if (checkins.length === 0) {
    return (
      <div className="text-center py-8 border rounded-lg">
        <p className="text-gray-600 dark:text-gray-400">
          No check-ins yet. Add your first check-in above!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {checkins.map((checkin) => (
        <div
          key={checkin.id}
          className="p-6 border rounded-lg hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {format(new Date(checkin.ts), 'MMM d, yyyy h:mm a')}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getCheckinStatusColor(
                  checkin.status
                )}`}
              >
                {formatStatus(checkin.status)}
              </span>
            </div>
          </div>
          <div className="prose dark:prose-invert prose-sm max-w-none">
            <ReactMarkdown>{checkin.notesMarkdown}</ReactMarkdown>
          </div>
        </div>
      ))}
    </div>
  )
}
