'use client'

import { ThemeToggle } from './ThemeToggle'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function Header() {
  const [time, setTime] = useState('')
  const pathname = usePathname()
  const isSubPage = !!pathname && pathname !== '/' && !pathname.startsWith('/admin')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleDateString('en-AU', {
        weekday: 'short', day: 'numeric', month: 'short',
      }) + ' — ' + now.toLocaleTimeString('en-AU', {
        hour: '2-digit', minute: '2-digit',
      }))
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-14"
      style={{
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(12px)',
        borderBottom: '2px solid var(--accent-red)',
      }}
    >
      <div className="flex items-center gap-3">
        {isSubPage && (
          <Link
            href="/"
            className="flex items-center gap-1 text-sm hover:opacity-80 transition-opacity"
            style={{ color: 'var(--accent-red)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        )}
        <h1
          className="text-lg font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Perth FRS
        </h1>
      </div>

      <span className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
        {time}
      </span>

      <ThemeToggle />
    </header>
  )
}
