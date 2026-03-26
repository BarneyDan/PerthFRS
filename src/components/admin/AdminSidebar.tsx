'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Users, AlertTriangle, ShoppingCart, ClipboardList, Calendar, Wrench, Home } from 'lucide-react'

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
    <aside className="w-60 min-h-screen border-r p-4" style={{ borderColor: 'var(--border-card)', background: 'var(--bg-surface)' }}>
      <h2 className="text-lg font-bold mb-6" style={{ color: 'var(--accent-red)' }}>
        Admin Panel
      </h2>
      <nav className="space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'font-medium' : ''}`}
              style={{
                background: isActive ? 'var(--accent-red-soft)' : 'transparent',
                color: isActive ? 'var(--accent-red)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-8 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <Link href="/" className="text-xs hover:opacity-80" style={{ color: 'var(--text-muted)' }}>
          &larr; Back to Dashboard
        </Link>
      </div>
    </aside>
  )
}
