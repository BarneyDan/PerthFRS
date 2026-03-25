'use client'

import { useFaultRequests } from '@/lib/queries/use-faults'
import { useAppliances } from '@/lib/queries/use-crew'
import type { FaultPriority } from '@/lib/data/types'

function priorityBadgeClass(priority: FaultPriority) {
  switch (priority) {
    case 'urgent':
      return 'badge-urgent'
    case 'standard':
      return 'badge-standard'
    case 'low':
      return 'badge-low'
  }
}

export function FaultsWidget() {
  const { data: faults, isLoading: faultsLoading } = useFaultRequests({ status: 'open' })
  const { data: appliances, isLoading: appliancesLoading } = useAppliances()

  const isLoading = faultsLoading || appliancesLoading

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2].map((i) => (
          <div key={i} className="h-14 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
        ))}
      </div>
    )
  }

  const openFaults = faults ?? []

  if (openFaults.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        No open faults.
      </p>
    )
  }

  // Build appliance_id → call_sign map
  const applianceMap = (appliances ?? []).reduce<Record<string, string>>(
    (acc, ap) => {
      acc[ap.appliance_id] = ap.call_sign
      return acc
    },
    {}
  )

  // Group faults by appliance_id
  const grouped = openFaults.reduce<Record<string, typeof openFaults>>(
    (acc, fault) => {
      const key = fault.appliance_id
      if (!acc[key]) acc[key] = []
      acc[key].push(fault)
      return acc
    },
    {}
  )

  return (
    <div className="space-y-2">
      {Object.entries(grouped).map(([applianceId, appFaults]) => {
        const callSign = applianceMap[applianceId] ?? applianceId
        const mostRecent = appFaults.sort(
          (a, b) => new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime()
        )[0]
        // Count by priority
        const urgentCount = appFaults.filter((f) => f.priority === 'urgent').length
        const standardCount = appFaults.filter((f) => f.priority === 'standard').length
        const lowCount = appFaults.filter((f) => f.priority === 'low').length

        return (
          <div
            key={applianceId}
            className="rounded-lg px-3 py-2"
            style={{ background: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--text-secondary)' }}
              >
                {callSign}
              </span>
              <div className="flex gap-1">
                {urgentCount > 0 && (
                  <span className={`badge-urgent text-xs px-1.5 py-0.5 rounded font-medium`}>
                    {urgentCount} urgent
                  </span>
                )}
                {standardCount > 0 && (
                  <span className={`badge-standard text-xs px-1.5 py-0.5 rounded font-medium`}>
                    {standardCount} std
                  </span>
                )}
                {lowCount > 0 && (
                  <span className={`badge-low text-xs px-1.5 py-0.5 rounded font-medium`}>
                    {lowCount} low
                  </span>
                )}
              </div>
            </div>
            <p
              className="text-xs truncate"
              style={{ color: 'var(--text-muted)' }}
              title={mostRecent.description}
            >
              {mostRecent.description}
            </p>
          </div>
        )
      })}
    </div>
  )
}
