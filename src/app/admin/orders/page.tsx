'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { OrderForm } from '@/components/admin/forms/OrderForm'
import { useStationOrders, useCreateOrder, useUpdateOrder, useDeleteOrder } from '@/lib/queries/use-orders'
import type { StationOrder } from '@/lib/data/types'
import { Pencil, Trash2, Plus } from 'lucide-react'

export default function AdminOrdersPage() {
  const { data: orders, isLoading } = useStationOrders()

  const createOrder = useCreateOrder()
  const updateOrder = useUpdateOrder()
  const deleteOrder = useDeleteOrder()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<StationOrder | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleCreate = (data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>) => {
    createOrder.mutate(data, { onSuccess: () => setDialogOpen(false) })
  }

  const handleUpdate = (data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>) => {
    if (editing) {
      updateOrder.mutate({ id: editing.id, data }, { onSuccess: () => { setDialogOpen(false); setEditing(undefined) } })
    }
  }

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteOrder.mutate(deleteConfirm, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Station Orders</h1>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true) }}>
          <Plus className="h-4 w-4" data-icon="inline-start" /> Add Order
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Requested At</TableHead>
              <TableHead>Updated At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(orders ?? []).map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.item}</TableCell>
                <TableCell>{order.quantity}</TableCell>
                <TableCell>
                  <Badge variant={order.status === 'delivered' ? 'outline' : 'secondary'}>
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell>{order.requested_by}</TableCell>
                <TableCell>{new Date(order.requested_at).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(order.updated_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(order); setDialogOpen(true) }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="destructive" size="icon-sm" onClick={() => setDeleteConfirm(order.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Order' : 'Add Order'}</DialogTitle>
          </DialogHeader>
          <OrderForm
            initial={editing}
            onSubmit={editing ? handleUpdate : handleCreate}
            onCancel={() => { setDialogOpen(false); setEditing(undefined) }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this order? This action cannot be undone.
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
