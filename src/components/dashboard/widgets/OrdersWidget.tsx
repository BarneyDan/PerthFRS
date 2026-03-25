'use client'

import { useStationOrders } from '@/lib/queries/use-orders'
import type { OrderStatus } from '@/lib/data/types'

function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'requested':
      return 'badge-new'
    case 'approved':
    case 'ordered':
      return 'badge-in-progress'
    case 'delivered':
      return 'badge-completed'
  }
}

function statusLabel(status: OrderStatus): string {
  switch (status) {
    case 'requested':
      return 'Requested'
    case 'approved':
      return 'Approved'
    case 'ordered':
      return 'Ordered'
    case 'delivered':
      return 'Delivered'
  }
}

export function OrdersWidget() {
  const { data: orders, isLoading } = useStationOrders()

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
        ))}
      </div>
    )
  }

  const allOrders = orders ?? []
  const openOrders = allOrders.filter((o) => o.status !== 'delivered')

  if (allOrders.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        No station orders.
      </p>
    )
  }

  const recent = allOrders
    .slice()
    .sort(
      (a, b) =>
        new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime()
    )
    .slice(0, 3)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {openOrders.length} open
        </span>
      </div>
      {recent.map((order) => (
        <div
          key={order.id}
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{ background: 'var(--border-subtle)' }}
        >
          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-medium truncate"
              style={{ color: 'var(--text-primary)' }}
              title={order.item}
            >
              {order.item}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Qty: {order.quantity}
            </p>
          </div>
          <span
            className={`${statusBadgeClass(order.status)} text-xs px-2 py-0.5 rounded font-medium ml-2 flex-shrink-0`}
          >
            {statusLabel(order.status)}
          </span>
        </div>
      ))}
    </div>
  )
}
