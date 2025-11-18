import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">Pledge & Oath Tracking Service</h1>
        <p className="text-lg mb-8">
          Track your pledges, commitments, and follow through with your goals.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/pledges"
            className="p-6 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            <h2 className="text-2xl font-semibold mb-2">My Pledges</h2>
            <p>View and manage your personal pledges</p>
          </Link>

          <Link
            href="/admin"
            className="p-6 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            <h2 className="text-2xl font-semibold mb-2">Admin Dashboard</h2>
            <p>Overview of all community pledges</p>
          </Link>
        </div>
      </div>
    </main>
  )
}
