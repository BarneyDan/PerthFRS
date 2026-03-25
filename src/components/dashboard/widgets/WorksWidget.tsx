'use client'

import { useWorksRequests } from '@/lib/queries/use-works'
import type { WorksStatus } from '@/lib/data/types'

function statusBadgeClass(status: WorksStatus): string {
  switch (status) {
    case 'new':
      return 'badge-new'
    case 'in_progress':
      return 'badge-in-progress'
    case 'completed':
      return 'badge-completed'
  }
}

function statusLabel(status: WorksStatus): string {
  switch (status) {
    case 'new':
      return 'New'
    case 'in_progress':
      return 'In Progress'
    case 'completed':
      return 'Completed'
  }
}

export function WorksWidget() {
  const { data: requests, isLoading } = useWorksRequests()

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 flex-1 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
          ))}
        </div>
        <div className="h-10 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
      </div>
    )
  }

  const allRequests = requests ?? []

  if (allRequests.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        No works requests.
      </p>
    )
  }

  const newCount = allRequests.filter((r) => r.status === 'new').length
  const inProgressCount = allRequests.filter((r) => r.status === 'in_progress').length
  const completedCount = allRequests.filter((r) => r.status === 'completed').length

  const mostRecent = allRequests
    .slice()
    .sort(
      (a, b) =>
        new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
    )[0]

  return (
    <div className="space-y-3">
      {/* Status counts */}
      <div className="flex gap-2">
        <div
          className="flex-1 rounded-lg px-2 py-1.5 text-center"
          style={{ background: 'var(--border-subtle)' }}
        >
          <p className="badge-new text-sm font-semibold">{newCount}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>New</p>
        </div>
        <div
          className="flex-1 rounded-lg px-2 py-1.5 text-center"
          style={{ background: 'var(--border-subtle)' }}
        >
          <p className="badge-in-progress text-sm font-semibold">{inProgressCount}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>In Progress</p>
        </div>
        <div
          className="flex-1 rounded-lg px-2 py-1.5 text-center"
          style={{ background: 'var(--border-subtle)' }}
        >
          <p className="badge-completed text-sm font-semibold">{completedCount}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Completed</p>
        </div>
      </div>

      {/* Most recent request */}
      {mostRecent && (
        <div
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{ background: 'var(--border-subtle)' }}
        >
          <p
            className="text-xs truncate flex-1 mr-2"
            style={{ color: 'var(--text-primary)' }}
            title={mostRecent.title}
          >
            {mostRecent.title}
          </p>
          <span
            className={`${statusBadgeClass(mostRecent.status)} text-xs px-2 py-0.5 rounded font-medium flex-shrink-0`}
          >
            {statusLabel(mostRecent.status)}
          </span>
        </div>
      )}
    </div>
  )
}
