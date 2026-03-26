import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackToDashboard() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-sm mb-6 px-3 py-1.5 rounded-full transition-all duration-200 hover:gap-3"
      style={{
        color: 'var(--accent-red)',
        background: 'var(--accent-red-soft)',
        fontFamily: 'var(--font-instrument)',
        fontWeight: 500,
      }}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Dashboard
    </Link>
  )
}
