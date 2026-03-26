'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CrewMember } from '@/lib/data/types'

interface CrewFormProps {
  initial?: CrewMember
  onSubmit: (data: Omit<CrewMember, 'id' | 'created_at'>) => void
  onCancel: () => void
}

export function CrewForm({ initial, onSubmit, onCancel }: CrewFormProps) {
  const [idNumber, setIdNumber] = useState(initial?.id_number ?? '')
  const [name, setName] = useState(initial?.name ?? '')
  const [rank, setRank] = useState(initial?.rank ?? '')
  const [qualifications, setQualifications] = useState(initial?.qualifications?.join(', ') ?? '')
  const [alGroup, setAlGroup] = useState(initial?.al_group ?? '')
  const [platoonSub, setPlatoonSub] = useState(initial?.platoon_sub ?? '')
  const [platoonTemp, setPlatoonTemp] = useState(initial?.platoon_temp ?? '')
  const [positionType, setPositionType] = useState(initial?.position_type ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      id_number: idNumber,
      name,
      rank,
      qualifications: qualifications.split(',').map(q => q.trim()).filter(Boolean),
      al_group: alGroup || null,
      platoon_sub: platoonSub || null,
      platoon_temp: platoonTemp || null,
      position_type: positionType || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="id_number">ID Number</Label>
        <Input id="id_number" value={idNumber} onChange={e => setIdNumber(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label htmlFor="rank">Rank</Label>
        <Input id="rank" value={rank} onChange={e => setRank(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label htmlFor="qualifications">Qualifications (comma-separated)</Label>
        <Input id="qualifications" value={qualifications} onChange={e => setQualifications(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="al_group">AL Group</Label>
        <Input id="al_group" value={alGroup} onChange={e => setAlGroup(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="platoon_sub">Platoon (Sub)</Label>
        <Input id="platoon_sub" value={platoonSub} onChange={e => setPlatoonSub(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="platoon_temp">Platoon (Temp)</Label>
        <Input id="platoon_temp" value={platoonTemp} onChange={e => setPlatoonTemp(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="position_type">Position Type</Label>
        <Input id="position_type" value={positionType} onChange={e => setPositionType(e.target.value)} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
