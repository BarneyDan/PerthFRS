'use client'

import { useState, useMemo } from 'react'
import { useStationOrders } from '@/lib/queries/use-orders'
import type { OrderStatus } from '@/lib/data/types'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

const ORDER_STEPS: OrderStatus[] = ['requested', 'approved', 'ordered', 'delivered']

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

function StatusPipeline({ status }: { status: OrderStatus }) {
  const currentIdx = ORDER_STEPS.indexOf(status)

  return (
    <div className="flex items-center gap-1">
      {ORDER_STEPS.map((step, idx) => {
        const isActive = idx <= currentIdx
        return (
          <div key={step} className="flex items-center gap-1">
            <div className="flex flex-col items-center">
              <div
                className="w-3 h-3 rounded-full border-2 transition-colors"
                style={{
                  borderColor: isActive
                    ? idx === currentIdx
                      ? 'var(--accent-blue)'
                      : 'var(--accent-green)'
                    : 'var(--border-subtle)',
                  background: isActive
                    ? idx === currentIdx
                      ? 'var(--accent-blue)'
                      : 'var(--accent-green)'
                    : 'transparent',
                }}
              />
              <span
                className="text-xs mt-0.5 whitespace-nowrap"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontSize: '0.6rem',
                }}
              >
                {statusLabel(step)}
              </span>
            </div>
            {idx < ORDER_STEPS.length - 1 && (
              <div
                className="w-6 h-0.5 mb-3"
                style={{
                  background:
                    idx < currentIdx ? 'var(--accent-green)' : 'var(--border-subtle)',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function OrdersFullPage() {
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const queryFilters = useMemo(() => {
    if (filterStatus === 'all') return undefined
    return { status: filterStatus as OrderStatus }
  }, [filterStatus])

  const { data: orders, isLoading } = useStationOrders(queryFilters)

  const sorted = useMemo(
    () =>
      [...(orders ?? [])].sort(
        (a, b) =>
          new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime()
      ),
    [orders]
  )

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Station Orders
      </h1>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div>
          <label
            className="block text-xs font-medium mb-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Status
          </label>
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as string)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="requested">Requested</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="ordered">Ordered</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-12 rounded-lg"
              style={{ background: 'var(--border-subtle)' }}
            />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
          No orders match your filters.
        </p>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pipeline</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Date Requested</TableHead>
                <TableHead>Date Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((order) => (
                <TableRow key={order.id}>
                  <TableCell
                    className="font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {order.item}
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-secondary)' }}>
                    {order.quantity}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`${statusBadgeClass(order.status)} text-xs px-2 py-0.5 rounded font-medium`}
                    >
                      {statusLabel(order.status)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusPipeline status={order.status} />
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-secondary)' }}>
                    {order.requested_by}
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-muted)' }}>
                    {new Date(order.requested_at).toLocaleDateString('en-AU', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-muted)' }}>
                    {new Date(order.updated_at).toLocaleDateString('en-AU', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
    </PageTransition>
  )
}
