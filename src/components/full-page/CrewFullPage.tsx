'use client'

import { useState, useCallback } from 'react'
import {
  useCrewAssignments,
  useAppliances,
  useCrewMembers,
  useTogglePresence,
  useUpdateCrewAssignment,
} from '@/lib/queries/use-crew'
import type { Shift, CrewAssignment } from '@/lib/data/types'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'

export function CrewFullPage() {
  const [shift, setShift] = useState<Shift>('day')
  const [filterAppliance, setFilterAppliance] = useState<string>('all')
  const [filterPosition, setFilterPosition] = useState<string>('all')
  const [filterPresence, setFilterPresence] = useState<string>('all')

  const { data: assignments, isLoading: assignmentsLoading } = useCrewAssignments(shift)
  const { data: appliances, isLoading: appliancesLoading } = useAppliances()
  const { data: crewMembers, isLoading: crewLoading } = useCrewMembers()
  const togglePresence = useTogglePresence()
  const updateAssignment = useUpdateCrewAssignment()

  const isLoading = assignmentsLoading || appliancesLoading || crewLoading

  // Build crew member lookup
  const crewMap = (crewMembers ?? []).reduce<Record<string, string>>((acc, m) => {
    acc[m.id] = m.name
    return acc
  }, {})

  // Get all unique positions from assignments
  const allPositions = Array.from(
    new Set((assignments ?? []).map((a) => a.position))
  ).sort()

  // Filter assignments
  const filtered = (assignments ?? []).filter((a) => {
    if (filterAppliance !== 'all' && a.call_sign !== filterAppliance) return false
    if (filterPosition !== 'all' && a.position !== filterPosition) return false
    if (filterPresence === 'present' && !a.is_present) return false
    if (filterPresence === 'absent' && a.is_present) return false
    return true
  })

  // Group filtered assignments by call_sign
  const grouped = filtered.reduce<Record<string, CrewAssignment[]>>((acc, a) => {
    if (!acc[a.call_sign]) acc[a.call_sign] = []
    acc[a.call_sign].push(a)
    return acc
  }, {})

  // Determine ordered call_signs
  const orderedCallSigns = appliances
    ? appliances.map((ap) => ap.call_sign).filter((cs) => grouped[cs])
    : Object.keys(grouped)
  const extraCallSigns = Object.keys(grouped).filter(
    (cs) => !orderedCallSigns.includes(cs)
  )
  const allCallSigns = [...orderedCallSigns, ...extraCallSigns]

  // Drag and drop handlers
  const handleDragStart = useCallback(
    (e: React.DragEvent, assignmentId: string) => {
      e.dataTransfer.setData('text/plain', assignmentId)
      e.dataTransfer.effectAllowed = 'move'
    },
    []
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent, targetCallSign: string) => {
      e.preventDefault()
      const assignmentId = e.dataTransfer.getData('text/plain')
      if (!assignmentId) return

      const assignment = (assignments ?? []).find((a) => a.id === assignmentId)
      if (!assignment || assignment.call_sign === targetCallSign) return

      updateAssignment.mutate({
        id: assignmentId,
        data: { call_sign: targetCallSign },
      })
    },
    [assignments, updateAssignment]
  )

  const handleTogglePresence = useCallback(
    (assignmentId: string, currentPresence: boolean) => {
      togglePresence.mutate({
        assignmentId,
        isPresent: !currentPresence,
      })
    },
    [togglePresence]
  )

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Crew Position
      </h1>

      <Tabs
        value={shift}
        onValueChange={(v) => setShift(v as Shift)}
      >
        <TabsList className="mb-4">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="night">Night</TabsTrigger>
        </TabsList>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div>
            <label
              className="block text-xs font-medium mb-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              Appliance
            </label>
            <Select
              value={filterAppliance}
              onValueChange={(v) => setFilterAppliance(v as string)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Appliances" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Appliances</SelectItem>
                {(appliances ?? []).map((ap) => (
                  <SelectItem key={ap.appliance_id} value={ap.call_sign}>
                    {ap.call_sign}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              className="block text-xs font-medium mb-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              Position
            </label>
            <Select
              value={filterPosition}
              onValueChange={(v) => setFilterPosition(v as string)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Positions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Positions</SelectItem>
                {allPositions.map((pos) => (
                  <SelectItem key={pos} value={pos}>
                    {pos}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              className="block text-xs font-medium mb-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              Presence
            </label>
            <Select
              value={filterPresence}
              onValueChange={(v) => setFilterPresence(v as string)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="day">
          <CrewGrid
            callSigns={allCallSigns}
            grouped={grouped}
            crewMap={crewMap}
            isLoading={isLoading}
            shift="day"
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onTogglePresence={handleTogglePresence}
          />
        </TabsContent>
        <TabsContent value="night">
          <CrewGrid
            callSigns={allCallSigns}
            grouped={grouped}
            crewMap={crewMap}
            isLoading={isLoading}
            shift="night"
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onTogglePresence={handleTogglePresence}
          />
        </TabsContent>
      </Tabs>
    </div>
    </PageTransition>
  )
}

function CrewGrid({
  callSigns,
  grouped,
  crewMap,
  isLoading,
  shift,
  onDragStart,
  onDragOver,
  onDrop,
  onTogglePresence,
}: {
  callSigns: string[]
  grouped: Record<string, CrewAssignment[]>
  crewMap: Record<string, string>
  isLoading: boolean
  shift: Shift
  onDragStart: (e: React.DragEvent, id: string) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, callSign: string) => void
  onTogglePresence: (id: string, current: boolean) => void
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="glass-card rounded-xl p-4 animate-pulse"
            style={{ minHeight: 200 }}
          >
            <div
              className="h-5 w-24 rounded mb-4"
              style={{ background: 'var(--border-subtle)' }}
            />
            {[1, 2, 3].map((j) => (
              <div
                key={j}
                className="h-8 rounded mb-2"
                style={{ background: 'var(--border-subtle)' }}
              />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (callSigns.length === 0) {
    return (
      <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
        No crew assignments for the {shift} shift matching your filters.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {callSigns.map((callSign) => {
        const positions = grouped[callSign] ?? []
        return (
          <div
            key={callSign}
            className="glass-card rounded-xl p-4"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, callSign)}
          >
            <h3
              className="text-sm font-bold uppercase tracking-wide mb-3 pb-2"
              style={{
                color: 'var(--text-primary)',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              {callSign}
            </h3>
            <div className="space-y-1.5">
              {positions.map((a) => (
                <div
                  key={a.id}
                  draggable
                  onDragStart={(e) => onDragStart(e, a.id)}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 cursor-grab active:cursor-grabbing transition-colors"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => onTogglePresence(a.id, a.is_present)}
                    className="flex-shrink-0 focus:outline-none"
                    title={a.is_present ? 'Mark absent' : 'Mark present'}
                  >
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full transition-colors"
                      style={{
                        background: a.is_present
                          ? 'var(--accent-green)'
                          : 'var(--text-muted)',
                      }}
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-xs font-medium truncate"
                      style={{
                        color: a.is_present
                          ? 'var(--text-primary)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {crewMap[a.crew_member_id] ?? 'Unknown'}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {a.position}
                    </p>
                  </div>
                </div>
              ))}
              {positions.length === 0 && (
                <p
                  className="text-xs py-2 text-center"
                  style={{ color: 'var(--text-muted)' }}
                >
                  No crew assigned
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
