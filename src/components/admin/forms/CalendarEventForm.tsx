'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import type { CalendarEvent, EventType } from '@/lib/data/types'

interface CalendarEventFormProps {
  initial?: CalendarEvent
  onSubmit: (data: Omit<CalendarEvent, 'id'>) => void
  onCancel: () => void
}

export function CalendarEventForm({ initial, onSubmit, onCancel }: CalendarEventFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [type, setType] = useState<EventType>(initial?.type ?? 'other')
  const [startTime, setStartTime] = useState(initial?.start_time ?? '')
  const [endTime, setEndTime] = useState(initial?.end_time ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      title,
      type,
      start_time: startTime,
      end_time: endTime || null,
      description: description || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label>Type</Label>
        <Select value={type} onValueChange={v => setType(v as EventType)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="training">Training</SelectItem>
            <SelectItem value="drill">Drill</SelectItem>
            <SelectItem value="inspection">Inspection</SelectItem>
            <SelectItem value="meeting">Meeting</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="start_time">Start Date/Time</Label>
        <Input id="start_time" type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label htmlFor="end_time">End Date/Time</Label>
        <Input id="end_time" type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
