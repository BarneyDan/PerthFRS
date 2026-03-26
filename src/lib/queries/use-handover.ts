'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { Shift, HandoverChecklist, HandoverNote } from '@/lib/data/types'

export function useHandoverChecklist(shiftDate: string, shiftType: Shift) {
  return useQuery({
    queryKey: ['handover-checklist', shiftDate, shiftType],
    queryFn: () => getDataProvider().getHandoverChecklist(shiftDate, shiftType),
    refetchInterval: 60_000,
  })
}

export function useHandoverNotes(shiftDate: string, shiftType?: Shift) {
  return useQuery({
    queryKey: ['handover-notes', shiftDate, shiftType],
    queryFn: () => getDataProvider().getHandoverNotes(shiftDate, shiftType),
    refetchInterval: 60_000,
  })
}

export function useUpsertChecklist() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HandoverChecklist, 'id' | 'updated_at'>) =>
      getDataProvider().upsertHandoverChecklist(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-checklist'] }),
  })
}

export function useCreateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HandoverNote, 'id' | 'created_at'>) =>
      getDataProvider().createHandoverNote(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-notes'] }),
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => getDataProvider().deleteHandoverNote(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-notes'] }),
  })
}
