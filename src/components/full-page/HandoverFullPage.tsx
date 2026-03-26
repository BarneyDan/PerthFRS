'use client'

import { useState } from 'react'
import { useHandoverChecklist, useHandoverNotes } from '@/lib/queries/use-handover'
import type { Shift } from '@/lib/data/types'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

export function HandoverFullPage() {
  const [shiftDate, setShiftDate] = useState(getTodayDate())
  const [shiftType, setShiftType] = useState<Shift>('day')

  const { data: checklist, isLoading: checklistLoading } = useHandoverChecklist(
    shiftDate,
    shiftType
  )
  const { data: notes, isLoading: notesLoading } = useHandoverNotes(shiftDate, shiftType)

  const isLoading = checklistLoading || notesLoading

  const items = checklist?.items ?? []
  const completedCount = items.filter((item) => item.checked).length
  const totalCount = items.length
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const sortedNotes = [...(notes ?? [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Handover
      </h1>

      {/* Date picker and shift tabs */}
      <div className="flex flex-wrap items-end gap-4 mb-6">
        <div>
          <label
            className="block text-xs font-medium mb-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Date
          </label>
          <input
            type="date"
            value={shiftDate}
            onChange={(e) => setShiftDate(e.target.value)}
            className="rounded-lg border px-3 py-1.5 text-sm"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <Tabs
          value={shiftType}
          onValueChange={(v) => setShiftType(v as Shift)}
        >
          <TabsList>
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="night">Night</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          <div
            className="h-40 rounded-xl"
            style={{ background: 'var(--border-subtle)' }}
          />
          <div
            className="h-60 rounded-xl"
            style={{ background: 'var(--border-subtle)' }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Checklist */}
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Checklist
              </h2>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {completedCount}/{totalCount} complete
              </span>
            </div>

            {/* Progress bar */}
            <div
              className="w-full h-2 rounded-full overflow-hidden mb-4"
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

            {items.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No checklist items for this shift.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-lg px-3 py-2"
                    style={{ background: 'var(--border-subtle)' }}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      readOnly
                      className="h-4 w-4 rounded"
                      style={{ accentColor: 'var(--accent-green)' }}
                    />
                    <span
                      className="text-sm"
                      style={{
                        color: item.checked
                          ? 'var(--text-muted)'
                          : 'var(--text-primary)',
                        textDecoration: item.checked ? 'line-through' : 'none',
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="glass-card rounded-xl p-5">
            <h2
              className="text-lg font-semibold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Notes
            </h2>

            {sortedNotes.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No notes for this shift.
              </p>
            ) : (
              <div className="space-y-3">
                {sortedNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-lg px-4 py-3"
                    style={{ background: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {note.author}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(note.created_at).toLocaleString('en-AU', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {note.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </PageTransition>
  )
}
