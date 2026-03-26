'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ApplianceFormProps {
  onSubmit: (data: { call_sign: string }) => void
  onCancel: () => void
}

export function ApplianceForm({ onSubmit, onCancel }: ApplianceFormProps) {
  const [callSign, setCallSign] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ call_sign: callSign })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="call_sign">Call Sign</Label>
        <Input id="call_sign" value={callSign} onChange={e => setCallSign(e.target.value)} required />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create</Button>
      </div>
    </form>
  )
}
