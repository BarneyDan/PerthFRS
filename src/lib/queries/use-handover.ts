'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { Shift, HandoverChecklist, HandoverNote } from '@/lib/data/types'

const provider = getDataProvider()

export function useHandoverChecklist(shiftDate: string, shiftType: Shift) {
  return useQuery({
    queryKey: ['handover-checklist', shiftDate, shiftType],
    queryFn: () => provider.getHandoverChecklist(shiftDate, shiftType),
    refetchInterval: 30_000,
  })
}

export function useHandoverNotes(shiftDate: string, shiftType?: Shift) {
  return useQuery({
    queryKey: ['handover-notes', shiftDate, shiftType],
    queryFn: () => provider.getHandoverNotes(shiftDate, shiftType),
    refetchInterval: 30_000,
  })
}

export function useUpsertChecklist() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HandoverChecklist, 'id' | 'updated_at'>) =>
      provider.upsertHandoverChecklist(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-checklist'] }),
  })
}

export function useCreateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HandoverNote, 'id' | 'created_at'>) =>
      provider.createHandoverNote(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-notes'] }),
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteHandoverNote(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handover-notes'] }),
  })
}
