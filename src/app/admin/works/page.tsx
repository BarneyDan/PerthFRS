'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { WorksForm } from '@/components/admin/forms/WorksForm'
import { useWorksRequests, useCreateWorks, useUpdateWorks, useDeleteWorks } from '@/lib/queries/use-works'
import type { WorksRequest } from '@/lib/data/types'
import { Pencil, Trash2, Plus } from 'lucide-react'

export default function AdminWorksPage() {
  const { data: works, isLoading } = useWorksRequests()

  const createWorks = useCreateWorks()
  const updateWorks = useUpdateWorks()
  const deleteWorks = useDeleteWorks()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<WorksRequest | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleCreate = (data: Omit<WorksRequest, 'id' | 'submitted_at'>) => {
    createWorks.mutate(data, { onSuccess: () => setDialogOpen(false) })
  }

  const handleUpdate = (data: Omit<WorksRequest, 'id' | 'submitted_at'>) => {
    if (editing) {
      updateWorks.mutate({ id: editing.id, data }, { onSuccess: () => { setDialogOpen(false); setEditing(undefined) } })
    }
  }

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteWorks.mutate(deleteConfirm, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  const priorityVariant = (p: string) => {
    if (p === 'high') return 'destructive' as const
    if (p === 'low') return 'outline' as const
    return 'secondary' as const
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Works Requests</h1>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true) }}>
          <Plus className="h-4 w-4" data-icon="inline-start" /> Add Request
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Submitted At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(works ?? []).map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.title}</TableCell>
                <TableCell className="max-w-xs truncate">{item.description}</TableCell>
                <TableCell>
                  <Badge variant={item.status === 'completed' ? 'outline' : 'secondary'}>
                    {item.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={priorityVariant(item.priority)}>
                    {item.priority}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(item.submitted_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(item); setDialogOpen(true) }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="destructive" size="icon-sm" onClick={() => setDeleteConfirm(item.id)}>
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
            <DialogTitle>{editing ? 'Edit Works Request' : 'Add Works Request'}</DialogTitle>
          </DialogHeader>
          <WorksForm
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
            Are you sure you want to delete this works request? This action cannot be undone.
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
