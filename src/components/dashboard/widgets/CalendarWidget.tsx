'use client'

import { useCalendarEvents, useShiftRoster } from '@/lib/queries/use-calendar'
import type { EventType } from '@/lib/data/types'

function eventTypeStyle(type: EventType): React.CSSProperties {
  switch (type) {
    case 'training':
      return { background: 'rgba(37,99,235,0.1)', color: 'var(--accent-blue)' }
    case 'drill':
      return { background: 'rgba(220,38,38,0.1)', color: 'var(--accent-red-alert)' }
    case 'inspection':
      return { background: 'rgba(217,119,6,0.1)', color: 'var(--accent-amber)' }
    case 'meeting':
      return { background: 'rgba(22,163,74,0.1)', color: 'var(--accent-green)' }
    default:
      return { background: 'var(--border-subtle)', color: 'var(--text-muted)' }
  }
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  return d.toLocaleDateString('en-AU', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function CalendarWidget() {
  const today = new Date()
  const threeDaysAhead = new Date(today)
  threeDaysAhead.setDate(today.getDate() + 3)

  const range = {
    start: today.toISOString().split('T')[0],
    end: threeDaysAhead.toISOString().split('T')[0],
  }

  const { data: events, isLoading: eventsLoading } = useCalendarEvents(range)
  const { data: roster, isLoading: rosterLoading } = useShiftRoster(range)

  const isLoading = eventsLoading || rosterLoading

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
        ))}
      </div>
    )
  }

  // Find today's roster entry
  const todayStr = today.toISOString().split('T')[0]
  const todayRoster = (roster ?? []).find((r) => r.date === todayStr)

  // Sort events and take first 4
  const upcomingEvents = (events ?? [])
    .slice()
    .sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    )
    .slice(0, 4)

  return (
    <div className="space-y-2">
      {/* Shift/platoon indicator */}
      {todayRoster && (
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(37,99,235,0.1)', color: 'var(--accent-blue)' }}
          >
            {todayRoster.shift_type === 'day' ? 'Day' : 'Night'} Shift
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Platoon {todayRoster.platoon}
          </span>
        </div>
      )}

      {upcomingEvents.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No upcoming events.
        </p>
      ) : (
        upcomingEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-start gap-2 rounded-lg px-3 py-2"
            style={{ background: 'var(--border-subtle)' }}
          >
            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-medium truncate"
                style={{ color: 'var(--text-primary)' }}
                title={event.title}
              >
                {event.title}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {formatDate(event.start_time)} · {formatTime(event.start_time)}
              </p>
            </div>
            <span
              className="text-xs px-1.5 py-0.5 rounded font-medium capitalize flex-shrink-0"
              style={eventTypeStyle(event.type)}
            >
              {event.type}
            </span>
          </div>
        ))
      )}
    </div>
  )
}
