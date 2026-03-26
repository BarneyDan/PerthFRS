'use client'

import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCalendarEvents, useShiftRoster } from '@/lib/queries/use-calendar'
import type { EventType } from '@/lib/data/types'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const EVENT_TYPES: EventType[] = ['training', 'drill', 'inspection', 'meeting', 'other']

function eventTypeColor(type: EventType): string {
  switch (type) {
    case 'training':
      return 'var(--accent-blue)'
    case 'drill':
      return 'var(--accent-red-alert)'
    case 'inspection':
      return 'var(--accent-amber)'
    case 'meeting':
      return 'var(--accent-green)'
    default:
      return 'var(--text-muted)'
  }
}

function eventTypeBg(type: EventType): string {
  switch (type) {
    case 'training':
      return 'rgba(37,99,235,0.1)'
    case 'drill':
      return 'rgba(220,38,38,0.1)'
    case 'inspection':
      return 'rgba(217,119,6,0.1)'
    case 'meeting':
      return 'rgba(22,163,74,0.1)'
    default:
      return 'var(--border-subtle)'
  }
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function getMonthRange(year: number, month: number) {
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 0)
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

function getWeekRange(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diffToMon = day === 0 ? -6 : 1 - day
  const monday = new Date(d)
  monday.setDate(d.getDate() + diffToMon)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return {
    start: monday.toISOString().split('T')[0],
    end: sunday.toISOString().split('T')[0],
  }
}

export function CalendarFullPage() {
  const todayDate = useMemo(() => new Date(), [])
  const [currentYear, setCurrentYear] = useState(todayDate.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(todayDate.getMonth())
  const [view, setView] = useState<'month' | 'week'>('month')
  const [enabledTypes, setEnabledTypes] = useState<Set<EventType>>(
    new Set(EVENT_TYPES)
  )

  const range = useMemo(() => {
    if (view === 'month') {
      return getMonthRange(currentYear, currentMonth)
    }
    return getWeekRange(new Date(currentYear, currentMonth, todayDate.getDate()))
  }, [currentYear, currentMonth, view, todayDate])

  const { data: events, isLoading: eventsLoading } = useCalendarEvents(range)
  const { data: roster, isLoading: rosterLoading } = useShiftRoster(range)

  const isLoading = eventsLoading || rosterLoading

  // Build roster map: date -> platoon
  const rosterMap = useMemo(() => {
    const map: Record<string, string> = {}
    for (const r of roster ?? []) {
      map[r.date] = r.platoon
    }
    return map
  }, [roster])

  // Build events by date map
  const eventsByDate = useMemo(() => {
    const map: Record<string, typeof events> = {}
    for (const evt of events ?? []) {
      if (!enabledTypes.has(evt.type)) continue
      const date = evt.start_time.split('T')[0]
      if (!map[date]) map[date] = []
      map[date]!.push(evt)
    }
    return map
  }, [events, enabledTypes])

  // Calendar grid calculation
  const calendarDays = useMemo(() => {
    if (view === 'week') {
      const { start } = range
      const startDate = new Date(start + 'T00:00:00')
      const days: Date[] = []
      for (let i = 0; i < 7; i++) {
        const d = new Date(startDate)
        d.setDate(startDate.getDate() + i)
        days.push(d)
      }
      return days
    }

    // Month view
    const firstOfMonth = new Date(currentYear, currentMonth, 1)
    const lastOfMonth = new Date(currentYear, currentMonth + 1, 0)

    // getDay() returns 0=Sun, we want 0=Mon
    let startDow = firstOfMonth.getDay() - 1
    if (startDow < 0) startDow = 6

    const days: (Date | null)[] = []
    // Fill leading empty cells
    for (let i = 0; i < startDow; i++) {
      days.push(null)
    }
    // Fill days of month
    for (let d = 1; d <= lastOfMonth.getDate(); d++) {
      days.push(new Date(currentYear, currentMonth, d))
    }
    // Fill trailing empty cells to complete the grid
    while (days.length % 7 !== 0) {
      days.push(null)
    }

    return days
  }, [currentYear, currentMonth, view, range])

  const goToPrev = () => {
    if (view === 'month') {
      if (currentMonth === 0) {
        setCurrentMonth(11)
        setCurrentYear((y) => y - 1)
      } else {
        setCurrentMonth((m) => m - 1)
      }
    } else {
      const d = new Date(currentYear, currentMonth, todayDate.getDate() - 7)
      setCurrentYear(d.getFullYear())
      setCurrentMonth(d.getMonth())
    }
  }

  const goToNext = () => {
    if (view === 'month') {
      if (currentMonth === 11) {
        setCurrentMonth(0)
        setCurrentYear((y) => y + 1)
      } else {
        setCurrentMonth((m) => m + 1)
      }
    } else {
      const d = new Date(currentYear, currentMonth, todayDate.getDate() + 7)
      setCurrentYear(d.getFullYear())
      setCurrentMonth(d.getMonth())
    }
  }

  const toggleType = (type: EventType) => {
    setEnabledTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) {
        next.delete(type)
      } else {
        next.add(type)
      }
      return next
    })
  }

  const monthLabel = new Date(currentYear, currentMonth).toLocaleDateString('en-AU', {
    month: 'long',
    year: 'numeric',
  })

  const todayStr = todayDate.toISOString().split('T')[0]

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Calendar
      </h1>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPrev}
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
            style={{ background: 'var(--border-subtle)' }}
          >
            <ChevronLeft className="h-4 w-4" style={{ color: 'var(--text-primary)' }} />
          </button>
          <span
            className="text-sm font-semibold min-w-[160px] text-center"
            style={{ color: 'var(--text-primary)' }}
          >
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={goToNext}
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
            style={{ background: 'var(--border-subtle)' }}
          >
            <ChevronRight className="h-4 w-4" style={{ color: 'var(--text-primary)' }} />
          </button>
        </div>

        <Tabs
          value={view}
          onValueChange={(v) => setView(v as 'month' | 'week')}
        >
          <TabsList>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Event type filters */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {EVENT_TYPES.map((type) => (
            <label
              key={type}
              className="inline-flex items-center gap-1.5 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={enabledTypes.has(type)}
                onChange={() => toggleType(type)}
                className="h-3 w-3 rounded"
                style={{ accentColor: eventTypeColor(type) }}
              />
              <span
                className="text-xs capitalize"
                style={{ color: 'var(--text-secondary)' }}
              >
                {type}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div
          className="h-96 rounded-xl animate-pulse"
          style={{ background: 'var(--border-subtle)' }}
        />
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          {/* Day headers */}
          <div
            className="grid grid-cols-7 border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {DAY_NAMES.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-semibold uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[100px] border-b border-r p-1.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                )
              }

              const dateStr = day.toISOString().split('T')[0]
              const isToday = dateStr === todayStr
              const dayEvents = eventsByDate[dateStr] ?? []
              const platoon = rosterMap[dateStr]

              return (
                <div
                  key={dateStr}
                  className="min-h-[100px] border-b border-r p-1.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: isToday ? 'rgba(37,99,235,0.05)' : undefined,
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className="text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full"
                      style={{
                        color: isToday ? '#fff' : 'var(--text-primary)',
                        background: isToday ? 'var(--accent-blue)' : 'transparent',
                      }}
                    >
                      {day.getDate()}
                    </span>
                    {platoon && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{
                          background: 'rgba(22,163,74,0.1)',
                          color: 'var(--accent-green)',
                          fontSize: '0.6rem',
                        }}
                      >
                        {platoon}
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((evt) => (
                      <div
                        key={evt.id}
                        className="text-xs truncate rounded px-1 py-0.5"
                        style={{
                          background: eventTypeBg(evt.type),
                          color: eventTypeColor(evt.type),
                        }}
                        title={`${evt.title} (${evt.type})`}
                      >
                        {evt.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <span
                        className="text-xs"
                        style={{ color: 'var(--text-muted)', fontSize: '0.6rem' }}
                      >
                        +{dayEvents.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
    </PageTransition>
  )
}
