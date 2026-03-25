'use client'

import { useCrewAssignments, useAppliances } from '@/lib/queries/use-crew'

export function CrewWidget() {
  const { data: assignments, isLoading: assignmentsLoading } = useCrewAssignments('day')
  const { data: appliances, isLoading: appliancesLoading } = useAppliances()

  const isLoading = assignmentsLoading || appliancesLoading

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
        ))}
      </div>
    )
  }

  if (!assignments || assignments.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        No crew assignments for this shift.
      </p>
    )
  }

  // Group assignments by call_sign
  const grouped = assignments.reduce<Record<string, typeof assignments>>(
    (acc, a) => {
      if (!acc[a.call_sign]) acc[a.call_sign] = []
      acc[a.call_sign].push(a)
      return acc
    },
    {}
  )

  // Determine ordered call_signs using appliances list if available
  const orderedCallSigns = appliances
    ? appliances.map((ap) => ap.call_sign).filter((cs) => grouped[cs])
    : Object.keys(grouped)

  // Include any call_signs in assignments not in appliances list
  const extraCallSigns = Object.keys(grouped).filter(
    (cs) => !orderedCallSigns.includes(cs)
  )
  const allCallSigns = [...orderedCallSigns, ...extraCallSigns]

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            background: 'rgba(37,99,235,0.1)',
            color: 'var(--accent-blue)',
          }}
        >
          Day Shift
        </span>
      </div>
      {allCallSigns.map((callSign) => {
        const positions = grouped[callSign]
        return (
          <div
            key={callSign}
            className="rounded-lg px-3 py-2"
            style={{ background: 'var(--border-subtle)' }}
          >
            <p
              className="text-xs font-semibold mb-1.5 uppercase tracking-wide"
              style={{ color: 'var(--text-secondary)' }}
            >
              {callSign}
            </p>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {positions.map((a) => (
                <div key={a.id} className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 rounded-full flex-shrink-0"
                    style={{
                      background: a.is_present
                        ? 'var(--accent-green)'
                        : 'var(--text-muted)',
                    }}
                  />
                  <span
                    className="text-xs"
                    style={{
                      color: a.is_present
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {a.position}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
