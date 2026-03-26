'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { Shift, CrewAssignment, CrewMember, Appliance } from '@/lib/data/types'

export function useCrewMembers() {
  return useQuery({
    queryKey: ['crew-members'],
    queryFn: () => getDataProvider().getCrewMembers(),
    refetchInterval: 30_000,
  })
}

export function useAppliances() {
  return useQuery({
    queryKey: ['appliances'],
    queryFn: () => getDataProvider().getAppliances(),
    refetchInterval: 120_000,
  })
}

export function useCrewAssignments(shift: Shift) {
  return useQuery({
    queryKey: ['crew-assignments', shift],
    queryFn: () => getDataProvider().getCrewAssignments(shift),
    refetchInterval: 30_000,
  })
}

export function useTogglePresence() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ assignmentId, isPresent }: { assignmentId: string; isPresent: boolean }) =>
      getDataProvider().togglePresence(assignmentId, isPresent),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useUpdateCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CrewAssignment> }) =>
      getDataProvider().updateCrewAssignment(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useCreateCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CrewMember, 'id' | 'created_at'>) =>
      getDataProvider().createCrewMember(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useUpdateCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CrewMember> }) =>
      getDataProvider().updateCrewMember(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useDeleteCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => getDataProvider().deleteCrewMember(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useCreateAppliance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Appliance, 'appliance_id'>) =>
      getDataProvider().createAppliance(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appliances'] }),
  })
}

export function useDeleteAppliance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (appliance_id: string) => getDataProvider().deleteAppliance(appliance_id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appliances'] }),
  })
}

export function useCreateCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CrewAssignment, 'id' | 'assigned_at'>) =>
      getDataProvider().createCrewAssignment(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useDeleteCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => getDataProvider().deleteCrewAssignment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}
