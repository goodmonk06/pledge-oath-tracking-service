import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pledge & Oath Tracking Service',
  description: 'Track your pledges, commitments, and follow through',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
