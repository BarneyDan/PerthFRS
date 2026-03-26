'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CrewForm } from '@/components/admin/forms/CrewForm'
import { ApplianceForm } from '@/components/admin/forms/ApplianceForm'
import {
  useCrewMembers,
  useCreateCrewMember,
  useUpdateCrewMember,
  useDeleteCrewMember,
  useAppliances,
  useCreateAppliance,
  useDeleteAppliance,
} from '@/lib/queries/use-crew'
import type { CrewMember } from '@/lib/data/types'
import { Pencil, Trash2, Plus } from 'lucide-react'

export default function AdminCrewPage() {
  const { data: crewMembers, isLoading: crewLoading } = useCrewMembers()
  const { data: appliances, isLoading: appliancesLoading } = useAppliances()

  const createCrew = useCreateCrewMember()
  const updateCrew = useUpdateCrewMember()
  const deleteCrew = useDeleteCrewMember()
  const createAppliance = useCreateAppliance()
  const deleteAppliance = useDeleteAppliance()

  const [crewDialogOpen, setCrewDialogOpen] = useState(false)
  const [applianceDialogOpen, setApplianceDialogOpen] = useState(false)
  const [editingCrew, setEditingCrew] = useState<CrewMember | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'crew' | 'appliance'; id: string } | null>(null)

  const handleCreateCrew = (data: Omit<CrewMember, 'id' | 'created_at'>) => {
    createCrew.mutate(data, { onSuccess: () => setCrewDialogOpen(false) })
  }

  const handleUpdateCrew = (data: Omit<CrewMember, 'id' | 'created_at'>) => {
    if (editingCrew) {
      updateCrew.mutate({ id: editingCrew.id, data }, { onSuccess: () => { setCrewDialogOpen(false); setEditingCrew(undefined) } })
    }
  }

  const handleDelete = () => {
    if (!deleteConfirm) return
    if (deleteConfirm.type === 'crew') {
      deleteCrew.mutate(deleteConfirm.id, { onSuccess: () => setDeleteConfirm(null) })
    } else {
      deleteAppliance.mutate(deleteConfirm.id, { onSuccess: () => setDeleteConfirm(null) })
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Crew Members</h1>
          <Button onClick={() => { setEditingCrew(undefined); setCrewDialogOpen(true) }}>
            <Plus className="h-4 w-4" data-icon="inline-start" /> Add Member
          </Button>
        </div>

        {crewLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Number</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Rank</TableHead>
                <TableHead>AL Group</TableHead>
                <TableHead>Platoon (Sub)</TableHead>
                <TableHead>Platoon (Temp)</TableHead>
                <TableHead>Position Type</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(crewMembers ?? []).map(member => (
                <TableRow key={member.id}>
                  <TableCell>{member.id_number}</TableCell>
                  <TableCell>{member.name}</TableCell>
                  <TableCell>{member.rank}</TableCell>
                  <TableCell>{member.al_group ?? '-'}</TableCell>
                  <TableCell>{member.platoon_sub ?? '-'}</TableCell>
                  <TableCell>{member.platoon_temp ?? '-'}</TableCell>
                  <TableCell>{member.position_type ?? '-'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => { setEditingCrew(member); setCrewDialogOpen(true) }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon-sm"
                        onClick={() => setDeleteConfirm({ type: 'crew', id: member.id })}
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

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Appliances</h2>
          <Button onClick={() => setApplianceDialogOpen(true)}>
            <Plus className="h-4 w-4" data-icon="inline-start" /> Add Appliance
          </Button>
        </div>

        {appliancesLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Call Sign</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(appliances ?? []).map(appliance => (
                <TableRow key={appliance.appliance_id}>
                  <TableCell>{appliance.call_sign}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => setDeleteConfirm({ type: 'appliance', id: appliance.appliance_id })}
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

      {/* Crew Form Dialog */}
      <Dialog open={crewDialogOpen} onOpenChange={setCrewDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCrew ? 'Edit Crew Member' : 'Add Crew Member'}</DialogTitle>
          </DialogHeader>
          <CrewForm
            initial={editingCrew}
            onSubmit={editingCrew ? handleUpdateCrew : handleCreateCrew}
            onCancel={() => { setCrewDialogOpen(false); setEditingCrew(undefined) }}
          />
        </DialogContent>
      </Dialog>

      {/* Appliance Form Dialog */}
      <Dialog open={applianceDialogOpen} onOpenChange={setApplianceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Appliance</DialogTitle>
          </DialogHeader>
          <ApplianceForm
            onSubmit={data => createAppliance.mutate(data, { onSuccess: () => setApplianceDialogOpen(false) })}
            onCancel={() => setApplianceDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this {deleteConfirm?.type === 'crew' ? 'crew member' : 'appliance'}? This action cannot be undone.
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
