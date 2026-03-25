import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackToDashboard() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-sm mb-4 hover:opacity-80 transition-opacity"
      style={{ color: 'var(--accent-red)' }}
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Dashboard
    </Link>
  )
}
