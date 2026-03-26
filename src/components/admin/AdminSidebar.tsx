'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Users, AlertTriangle, ShoppingCart, ClipboardList, Calendar, Wrench, Home, Flame } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: Home },
  { href: '/admin/crew', label: 'Crew & Appliances', icon: Users },
  { href: '/admin/faults', label: 'Fault Requests', icon: AlertTriangle },
  { href: '/admin/orders', label: 'Station Orders', icon: ShoppingCart },
  { href: '/admin/handover', label: 'Handover', icon: ClipboardList },
  { href: '/admin/calendar', label: 'Calendar & Roster', icon: Calendar },
  { href: '/admin/works', label: 'Works Requests', icon: Wrench },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="w-64 min-h-screen p-5 flex flex-col"
      style={{
        borderRight: '1px solid var(--border-card)',
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div className="flex items-center gap-2 mb-8">
        <Flame className="h-5 w-5" style={{ color: 'var(--accent-red)' }} />
        <h2
          className="text-sm font-bold uppercase tracking-widest"
          style={{
            fontFamily: 'var(--font-bricolage)',
            color: 'var(--text-secondary)',
          }}
        >
          Admin
        </h2>
      </div>

      <nav className="space-y-1 flex-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200"
              style={{
                background: isActive ? 'var(--accent-red-soft)' : 'transparent',
                color: isActive ? 'var(--accent-red)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 400,
                fontFamily: 'var(--font-instrument)',
                boxShadow: isActive ? 'inset 0 0 0 1px var(--accent-red-glow)' : 'none',
              }}
            >
              <Icon className="h-4 w-4" style={{ opacity: isActive ? 1 : 0.6 }} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-instrument)' }}
        >
          &larr; Back to Dashboard
        </Link>
      </div>
    </aside>
  )
}
