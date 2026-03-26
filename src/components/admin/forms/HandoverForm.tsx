'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface HandoverFormProps {
  onSubmit: (label: string) => void
  onCancel: () => void
}

export function HandoverForm({ onSubmit, onCancel }: HandoverFormProps) {
  const [label, setLabel] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(label)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="label">Checklist Item Label</Label>
        <Input id="label" value={label} onChange={e => setLabel(e.target.value)} required />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Add Item</Button>
      </div>
    </form>
  )
}
