'use client'

import { useHandoverChecklist, useHandoverNotes } from '@/lib/queries/use-handover'
import type { Shift } from '@/lib/data/types'

function getCurrentShift(): Shift {
  const hour = new Date().getHours()
  return hour < 18 ? 'day' : 'night'
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

export function HandoverWidget() {
  const todayDate = getTodayDate()
  const currentShift = getCurrentShift()

  const { data: checklist, isLoading: checklistLoading } = useHandoverChecklist(todayDate, currentShift)
  const { data: notes, isLoading: notesLoading } = useHandoverNotes(todayDate)

  const isLoading = checklistLoading || notesLoading

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-4 w-32 rounded" style={{ background: 'var(--border-subtle)' }} />
        <div className="h-2 w-full rounded-full" style={{ background: 'var(--border-subtle)' }} />
        <div className="h-8 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
      </div>
    )
  }

  const items = checklist?.items ?? []
  const completedCount = items.filter((item) => item.checked).length
  const totalCount = items.length
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const recentNotes = (notes ?? [])
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 2)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            background:
              currentShift === 'day'
                ? 'rgba(37,99,235,0.1)'
                : 'rgba(22,163,74,0.1)',
            color:
              currentShift === 'day'
                ? 'var(--accent-blue)'
                : 'var(--accent-green)',
          }}
        >
          {currentShift === 'day' ? 'Day' : 'Night'} Shift
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {todayDate}
        </span>
      </div>

      {/* Checklist progress */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Checklist
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {completedCount}/{totalCount} complete
          </span>
        </div>
        <div
          className="w-full h-1.5 rounded-full overflow-hidden"
          style={{ background: 'var(--border-subtle)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background:
                progressPct === 100
                  ? 'var(--accent-green)'
                  : progressPct > 50
                  ? 'var(--accent-blue)'
                  : 'var(--accent-amber)',
            }}
          />
        </div>
      </div>

      {/* Recent notes */}
      {recentNotes.length > 0 ? (
        <div className="space-y-1.5">
          {recentNotes.map((note) => (
            <div
              key={note.id}
              className="rounded-lg px-2.5 py-1.5"
              style={{ background: 'var(--border-subtle)' }}
            >
              <p
                className="text-xs font-medium mb-0.5"
                style={{ color: 'var(--text-muted)' }}
              >
                {note.author}
              </p>
              <p
                className="text-xs"
                style={{ color: 'var(--text-secondary)' }}
                title={note.content}
              >
                {note.content.length > 50
                  ? `${note.content.slice(0, 50)}\u2026`
                  : note.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          No notes for this shift.
        </p>
      )}
    </div>
  )
}
