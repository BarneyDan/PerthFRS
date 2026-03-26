'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import type { StationOrder, OrderStatus } from '@/lib/data/types'

interface OrderFormProps {
  initial?: StationOrder
  onSubmit: (data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>) => void
  onCancel: () => void
}

export function OrderForm({ initial, onSubmit, onCancel }: OrderFormProps) {
  const [item, setItem] = useState(initial?.item ?? '')
  const [quantity, setQuantity] = useState(initial?.quantity ?? 1)
  const [status, setStatus] = useState<OrderStatus>(initial?.status ?? 'requested')
  const [requestedBy, setRequestedBy] = useState(initial?.requested_by ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      item,
      quantity,
      status,
      requested_by: requestedBy,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="item">Item</Label>
        <Input id="item" value={item} onChange={e => setItem(e.target.value)} required />
      </div>
      <div className="space-y-1">
        <Label htmlFor="quantity">Quantity</Label>
        <Input id="quantity" type="number" min={1} value={quantity} onChange={e => setQuantity(Number(e.target.value))} required />
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select value={status} onValueChange={v => setStatus(v as OrderStatus)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="requested">Requested</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="ordered">Ordered</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="requested_by">Requested By</Label>
        <Input id="requested_by" value={requestedBy} onChange={e => setRequestedBy(e.target.value)} required />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  )
}
