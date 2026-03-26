'use client'

import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useCrewMembers } from '@/lib/queries/use-crew'
import { useFaultRequests } from '@/lib/queries/use-faults'
import { useStationOrders } from '@/lib/queries/use-orders'
import { useCalendarEvents } from '@/lib/queries/use-calendar'
import { useWorksRequests } from '@/lib/queries/use-works'
import { Users, AlertTriangle, ShoppingCart, Calendar, Wrench } from 'lucide-react'

const today = new Date().toISOString().split('T')[0]
const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]

export default function AdminOverviewPage() {
  const { data: crew } = useCrewMembers()
  const { data: faults } = useFaultRequests()
  const { data: orders } = useStationOrders()
  const { data: events } = useCalendarEvents({ start: today, end: nextMonth })
  const { data: works } = useWorksRequests()

  const openFaults = faults?.filter(f => f.status !== 'resolved').length ?? 0
  const pendingOrders = orders?.filter(o => o.status === 'requested' || o.status === 'approved').length ?? 0
  const openWorks = works?.filter(w => w.status !== 'completed').length ?? 0

  const summaryCards = [
    { href: '/admin/crew', label: 'Crew Members', count: crew?.length ?? 0, icon: Users },
    { href: '/admin/faults', label: 'Open Faults', count: openFaults, icon: AlertTriangle },
    { href: '/admin/orders', label: 'Pending Orders', count: pendingOrders, icon: ShoppingCart },
    { href: '/admin/calendar', label: 'Upcoming Events', count: events?.length ?? 0, icon: Calendar },
    { href: '/admin/works', label: 'Open Works', count: openWorks, icon: Wrench },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
        Admin Overview
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map(({ href, label, count, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="hover:ring-2 hover:ring-ring/30 transition-shadow cursor-pointer">
              <CardHeader>
                <CardDescription>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                </CardDescription>
                <CardTitle className="text-2xl">{count}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
