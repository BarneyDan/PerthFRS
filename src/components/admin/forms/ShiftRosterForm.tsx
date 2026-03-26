'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import type { ShiftRoster, Shift, CrewMember } from '@/lib/data/types'

interface ShiftRosterFormProps {
  initial?: ShiftRoster
  crewMembers: CrewMember[]
  onSubmit: (data: Omit<ShiftRoster, 'id'>) => void
  onCancel: () => void
}

export function ShiftRosterForm({ initial, crewMembers, onSubmit, onCancel }: ShiftRosterFormProps) {
  const [date, setDate] = useState(initial?.date ?? '')
  const [shiftType, setShiftType] = useState<Shift>(initial?.shift_type ?? 'day')
  const [platoon, setPlatoon] = useState(initial?.platoon ?? '')
  const [selectedCrew, setSelectedCrew] = useState<string[]>(initial?.crew_members ?? [])

  const toggleCrew = (id: string) => {
    setSelectedCrew(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      date,
      shift_type: shiftType,
      platoon,
      crew_members: selectedCrew,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="date">Date</Label>
        <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label>Shift Type</Label>
        <Select value={shiftType} onValueChange={v => setShiftType(v as Shift)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Day</SelectItem>
            <SelectItem value="night">Night</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="platoon">Platoon</Label>
        <Input id="platoon" value={platoon} onChange={e => setPlatoon(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label>Crew Members</Label>
        <div className="max-h-40 overflow-y-auto rounded-lg border p-2 space-y-1">
          {crewMembers.map(cm => (
            <label key={cm.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5">
              <input
                type="checkbox"
                checked={selectedCrew.includes(cm.id)}
                onChange={() => toggleCrew(cm.id)}
                className="rounded"
              />
              {cm.name} ({cm.rank})
            </label>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{selectedCrew.length} selected</p>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
