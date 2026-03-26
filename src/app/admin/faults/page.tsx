'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { FaultForm } from '@/components/admin/forms/FaultForm'
import { useFaultRequests, useCreateFault, useUpdateFault, useDeleteFault } from '@/lib/queries/use-faults'
import { useAppliances } from '@/lib/queries/use-crew'
import type { FaultRequest } from '@/lib/data/types'
import { Pencil, Trash2, Plus } from 'lucide-react'

export default function AdminFaultsPage() {
  const { data: faults, isLoading } = useFaultRequests()
  const { data: appliances } = useAppliances()

  const createFault = useCreateFault()
  const updateFault = useUpdateFault()
  const deleteFault = useDeleteFault()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FaultRequest | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const applianceMap = new Map((appliances ?? []).map(a => [a.appliance_id, a.call_sign]))

  const handleCreate = (data: Omit<FaultRequest, 'id' | 'reported_at'>) => {
    createFault.mutate(data, { onSuccess: () => setDialogOpen(false) })
  }

  const handleUpdate = (data: Omit<FaultRequest, 'id' | 'reported_at'>) => {
    if (editing) {
      updateFault.mutate({ id: editing.id, data }, { onSuccess: () => { setDialogOpen(false); setEditing(undefined) } })
    }
  }

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteFault.mutate(deleteConfirm, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Fault Requests</h1>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true) }}>
          <Plus className="h-4 w-4" data-icon="inline-start" /> Add Fault
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Appliance</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Reported At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(faults ?? []).map(fault => (
              <TableRow key={fault.id}>
                <TableCell>{applianceMap.get(fault.appliance_id) ?? fault.appliance_id}</TableCell>
                <TableCell className="max-w-xs truncate">{fault.description}</TableCell>
                <TableCell>
                  <Badge variant={fault.priority === 'urgent' ? 'destructive' : fault.priority === 'low' ? 'outline' : 'secondary'}>
                    {fault.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={fault.status === 'resolved' ? 'outline' : 'secondary'}>
                    {fault.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(fault.reported_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(fault); setDialogOpen(true) }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="destructive" size="icon-sm" onClick={() => setDeleteConfirm(fault.id)}>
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
            <DialogTitle>{editing ? 'Edit Fault' : 'Add Fault'}</DialogTitle>
          </DialogHeader>
          <FaultForm
            initial={editing}
            appliances={appliances ?? []}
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
            Are you sure you want to delete this fault request? This action cannot be undone.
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
