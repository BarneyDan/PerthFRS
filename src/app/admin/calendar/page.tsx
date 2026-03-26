'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { CalendarEventForm } from '@/components/admin/forms/CalendarEventForm'
import { ShiftRosterForm } from '@/components/admin/forms/ShiftRosterForm'
import {
  useCalendarEvents,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useShiftRoster,
  useUpsertRoster,
} from '@/lib/queries/use-calendar'
import { useCrewMembers } from '@/lib/queries/use-crew'
import type { CalendarEvent, ShiftRoster } from '@/lib/data/types'
import { Pencil, Trash2, Plus } from 'lucide-react'

const today = new Date().toISOString().split('T')[0]
const threeMonthsOut = new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]
const range = { start: today, end: threeMonthsOut }

export default function AdminCalendarPage() {
  const { data: events, isLoading: eventsLoading } = useCalendarEvents(range)
  const { data: roster, isLoading: rosterLoading } = useShiftRoster(range)
  const { data: crewMembers } = useCrewMembers()

  const createEvent = useCreateEvent()
  const updateEvent = useUpdateEvent()
  const deleteEvent = useDeleteEvent()
  const upsertRoster = useUpsertRoster()

  const [eventDialogOpen, setEventDialogOpen] = useState(false)
  const [rosterDialogOpen, setRosterDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | undefined>()
  const [editingRoster, setEditingRoster] = useState<ShiftRoster | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'event'; id: string } | null>(null)

  const crewMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const cm of crewMembers ?? []) {
      map.set(cm.id, cm.name)
    }
    return map
  }, [crewMembers])

  const handleCreateEvent = (data: Omit<CalendarEvent, 'id'>) => {
    createEvent.mutate(data, { onSuccess: () => setEventDialogOpen(false) })
  }

  const handleUpdateEvent = (data: Omit<CalendarEvent, 'id'>) => {
    if (editingEvent) {
      updateEvent.mutate({ id: editingEvent.id, data }, {
        onSuccess: () => { setEventDialogOpen(false); setEditingEvent(undefined) },
      })
    }
  }

  const handleUpsertRoster = (data: Omit<ShiftRoster, 'id'>) => {
    upsertRoster.mutate(data, {
      onSuccess: () => { setRosterDialogOpen(false); setEditingRoster(undefined) },
    })
  }

  const handleDelete = () => {
    if (deleteConfirm?.type === 'event') {
      deleteEvent.mutate(deleteConfirm.id, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  return (
    <div className="space-y-8">
      {/* Events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Calendar Events</h1>
          <Button onClick={() => { setEditingEvent(undefined); setEventDialogOpen(true) }}>
            <Plus className="h-4 w-4" data-icon="inline-start" /> Add Event
          </Button>
        </div>

        {eventsLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(events ?? []).map(event => (
                <TableRow key={event.id}>
                  <TableCell>{event.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{event.type}</Badge>
                  </TableCell>
                  <TableCell>{new Date(event.start_time).toLocaleString()}</TableCell>
                  <TableCell>{event.end_time ? new Date(event.end_time).toLocaleString() : '-'}</TableCell>
                  <TableCell className="max-w-xs truncate">{event.description ?? '-'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => { setEditingEvent(event); setEventDialogOpen(true) }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="destructive" size="icon-sm" onClick={() => setDeleteConfirm({ type: 'event', id: event.id })}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Shift Roster */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Shift Roster</h2>
          <Button onClick={() => { setEditingRoster(undefined); setRosterDialogOpen(true) }}>
            <Plus className="h-4 w-4" data-icon="inline-start" /> Add Roster Entry
          </Button>
        </div>

        {rosterLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Platoon</TableHead>
                <TableHead>Crew Count</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(roster ?? []).map(entry => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.date}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{entry.shift_type}</Badge>
                  </TableCell>
                  <TableCell>{entry.platoon}</TableCell>
                  <TableCell>{entry.crew_members.length}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditingRoster(entry); setRosterDialogOpen(true) }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Event Form Dialog */}
      <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEvent ? 'Edit Event' : 'Add Event'}</DialogTitle>
          </DialogHeader>
          <CalendarEventForm
            initial={editingEvent}
            onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
            onCancel={() => { setEventDialogOpen(false); setEditingEvent(undefined) }}
          />
        </DialogContent>
      </Dialog>

      {/* Roster Form Dialog */}
      <Dialog open={rosterDialogOpen} onOpenChange={setRosterDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingRoster ? 'Edit Roster Entry' : 'Add Roster Entry'}</DialogTitle>
          </DialogHeader>
          <ShiftRosterForm
            initial={editingRoster}
            crewMembers={crewMembers ?? []}
            onSubmit={handleUpsertRoster}
            onCancel={() => { setRosterDialogOpen(false); setEditingRoster(undefined) }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this event? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
