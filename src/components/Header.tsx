'use client'

import { ThemeToggle } from './ThemeToggle'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Flame } from 'lucide-react'

export function Header() {
  const [time, setTime] = useState('')
  const [seconds, setSeconds] = useState(0)
  const pathname = usePathname()
  const isSubPage = !!pathname && pathname !== '/' && !pathname.startsWith('/admin')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(
        now.toLocaleDateString('en-AU', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }) +
          ' \u2022 ' +
          now.toLocaleTimeString('en-AU', {
            hour: '2-digit',
            minute: '2-digit',
          })
      )
      setSeconds(now.getSeconds())
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-16"
      style={{
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(20px) saturate(1.3)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.3)',
      }}
    >
      {/* Gradient accent line at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{ background: 'var(--header-gradient)' }}
      />

      <div className="flex items-center gap-3">
        {isSubPage && (
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm hover:opacity-80 transition-opacity mr-2"
            style={{ color: 'var(--accent-red)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        )}
        <div className="flex items-center gap-2">
          <Flame
            className="h-5 w-5"
            style={{ color: 'var(--accent-red)' }}
          />
          <h1
            className="text-base font-bold tracking-tight"
            style={{
              fontFamily: 'var(--font-bricolage)',
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
            }}
          >
            Perth <span style={{ color: 'var(--accent-red)' }}>FRS</span>
          </h1>
        </div>
      </div>

      {/* Clock with seconds indicator */}
      <div className="flex items-center gap-2">
        <span
          className="text-sm font-medium tabular-nums"
          style={{
            fontFamily: 'var(--font-fira-code)',
            color: 'var(--text-secondary)',
            letterSpacing: '0.02em',
          }}
        >
          {time}
        </span>
        {/* Subtle pulsing seconds dot */}
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: 'var(--accent-red)',
            opacity: seconds % 2 === 0 ? 1 : 0.3,
            transition: 'opacity 0.3s ease',
          }}
        />
      </div>

      <ThemeToggle />
    </header>
  )
}
