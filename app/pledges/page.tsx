import Link from 'next/link'
import prisma from '@/lib/prisma'
import PledgeCard from '@/components/PledgeCard'

export const dynamic = 'force-dynamic'

export default async function PledgesPage() {
  // In a real app, this would be filtered by the current user's memberId
  const memberId = 'member-001'

  const pledges = await prisma.pledge.findMany({
    where: { memberId },
    include: {
      checkins: {
        orderBy: { ts: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const activePledges = pledges.filter((p) => p.status === 'active')
  const completedPledges = pledges.filter((p) => p.status === 'completed')
  const otherPledges = pledges.filter(
    (p) => p.status !== 'active' && p.status !== 'completed'
  )

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link
              href="/"
              className="text-sm text-gray-600 dark:text-gray-400 hover:underline mb-2 block"
            >
              ← Back to Home
            </Link>
            <h1 className="text-4xl font-bold">My Pledges</h1>
          </div>
          <Link
            href="/pledges/new"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + New Pledge
          </Link>
        </div>

        {pledges.length === 0 ? (
          <div className="text-center py-12 border rounded-lg">
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
              You haven't created any pledges yet.
            </p>
            <Link
              href="/pledges/new"
              className="text-blue-600 hover:underline text-lg"
            >
              Create your first pledge →
            </Link>
          </div>
        ) : (
          <>
            {activePledges.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">
                  Active Pledges ({activePledges.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activePledges.map((pledge) => (
                    <PledgeCard key={pledge.id} pledge={pledge} />
                  ))}
                </div>
              </section>
            )}

            {completedPledges.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-semibold mb-4">
                  Completed Pledges ({completedPledges.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completedPledges.map((pledge) => (
                    <PledgeCard key={pledge.id} pledge={pledge} />
                  ))}
                </div>
              </section>
            )}

            {otherPledges.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold mb-4">
                  Past Pledges ({otherPledges.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {otherPledges.map((pledge) => (
                    <PledgeCard key={pledge.id} pledge={pledge} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}
