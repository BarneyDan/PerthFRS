'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { HandoverForm } from '@/components/admin/forms/HandoverForm'
import { useHandoverChecklist, useUpsertChecklist, useHandoverNotes, useDeleteNote } from '@/lib/queries/use-handover'
import type { Shift } from '@/lib/data/types'
import { Trash2, Plus, ArrowUp, ArrowDown } from 'lucide-react'

export default function AdminHandoverPage() {
  const today = new Date().toISOString().split('T')[0]
  const [shiftDate, setShiftDate] = useState(today)
  const [shiftType, setShiftType] = useState<Shift>('day')

  const { data: checklist, isLoading: checklistLoading } = useHandoverChecklist(shiftDate, shiftType)
  const { data: notes, isLoading: notesLoading } = useHandoverNotes(shiftDate, shiftType)
  const upsertChecklist = useUpsertChecklist()
  const deleteNote = useDeleteNote()

  const [addItemOpen, setAddItemOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const items = checklist?.items ?? []

  const handleAddItem = (label: string) => {
    const newItems = [...items, { label, checked: false }]
    upsertChecklist.mutate({
      shift_date: shiftDate,
      shift_type: shiftType,
      items: newItems,
    }, { onSuccess: () => setAddItemOpen(false) })
  }

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    upsertChecklist.mutate({
      shift_date: shiftDate,
      shift_type: shiftType,
      items: newItems,
    })
  }

  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...items]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= newItems.length) return
    ;[newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]]
    upsertChecklist.mutate({
      shift_date: shiftDate,
      shift_type: shiftType,
      items: newItems,
    })
  }

  const handleDeleteNote = () => {
    if (deleteConfirm) {
      deleteNote.mutate(deleteConfirm, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Handover Management</h1>

        <div className="flex items-end gap-4 mb-6">
          <div className="space-y-1">
            <Label htmlFor="shift_date">Shift Date</Label>
            <Input id="shift_date" type="date" value={shiftDate} onChange={e => setShiftDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Shift Type</Label>
            <Select value={shiftType} onValueChange={v => setShiftType(v as Shift)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day</SelectItem>
                <SelectItem value="night">Night</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Checklist Items */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Checklist Template</h2>
          <Button onClick={() => setAddItemOpen(true)}>
            <Plus className="h-4 w-4" data-icon="inline-start" /> Add Item
          </Button>
        </div>

        {checklistLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-muted-foreground text-sm">No checklist items. Add one to get started.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Label</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{item.label}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleMoveItem(index, 'up')}
                        disabled={index === 0}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleMoveItem(index, 'down')}
                        disabled={index === items.length - 1}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon-sm"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Notes */}
      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Handover Notes</h2>

        {notesLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (notes ?? []).length === 0 ? (
          <p className="text-muted-foreground text-sm">No notes for this shift.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Author</TableHead>
                <TableHead>Content</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(notes ?? []).map(note => (
                <TableRow key={note.id}>
                  <TableCell>{note.author}</TableCell>
                  <TableCell className="max-w-md truncate">{note.content}</TableCell>
                  <TableCell>{new Date(note.created_at).toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => setDeleteConfirm(note.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Add Checklist Item Dialog */}
      <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Checklist Item</DialogTitle>
          </DialogHeader>
          <HandoverForm
            onSubmit={handleAddItem}
            onCancel={() => setAddItemOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Note Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this note? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteNote}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
