'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import type { FaultRequest, FaultPriority, FaultStatus, Appliance } from '@/lib/data/types'

interface FaultFormProps {
  initial?: FaultRequest
  appliances: Appliance[]
  onSubmit: (data: Omit<FaultRequest, 'id' | 'reported_at'>) => void
  onCancel: () => void
}

export function FaultForm({ initial, appliances, onSubmit, onCancel }: FaultFormProps) {
  const [applianceId, setApplianceId] = useState(initial?.appliance_id ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [priority, setPriority] = useState<FaultPriority>(initial?.priority ?? 'standard')
  const [status, setStatus] = useState<FaultStatus>(initial?.status ?? 'open')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      appliance_id: applianceId,
      description,
      priority,
      status,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label>Appliance</Label>
        <Select value={applianceId} onValueChange={v => setApplianceId(v as string)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select appliance" />
          </SelectTrigger>
          <SelectContent>
            {appliances.map(a => (
              <SelectItem key={a.appliance_id} value={a.appliance_id}>
                {a.call_sign}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label>Priority</Label>
        <Select value={priority} onValueChange={v => setPriority(v as FaultPriority)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select value={status} onValueChange={v => setStatus(v as FaultStatus)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
