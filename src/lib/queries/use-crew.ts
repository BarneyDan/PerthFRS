'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { Shift, CrewAssignment, CrewMember, Appliance } from '@/lib/data/types'

const provider = getDataProvider()

export function useCrewMembers() {
  return useQuery({
    queryKey: ['crew-members'],
    queryFn: () => provider.getCrewMembers(),
    refetchInterval: 15_000,
  })
}

export function useAppliances() {
  return useQuery({
    queryKey: ['appliances'],
    queryFn: () => provider.getAppliances(),
    refetchInterval: 60_000,
  })
}

export function useCrewAssignments(shift: Shift) {
  return useQuery({
    queryKey: ['crew-assignments', shift],
    queryFn: () => provider.getCrewAssignments(shift),
    refetchInterval: 15_000,
  })
}

export function useTogglePresence() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ assignmentId, isPresent }: { assignmentId: string; isPresent: boolean }) =>
      provider.togglePresence(assignmentId, isPresent),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useUpdateCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CrewAssignment> }) =>
      provider.updateCrewAssignment(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useCreateCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CrewMember, 'id' | 'created_at'>) =>
      provider.createCrewMember(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useUpdateCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CrewMember> }) =>
      provider.updateCrewMember(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useDeleteCrewMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteCrewMember(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-members'] }),
  })
}

export function useCreateAppliance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Appliance, 'appliance_id'>) =>
      provider.createAppliance(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appliances'] }),
  })
}

export function useDeleteAppliance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (appliance_id: string) => provider.deleteAppliance(appliance_id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appliances'] }),
  })
}

export function useCreateCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CrewAssignment, 'id' | 'assigned_at'>) =>
      provider.createCrewAssignment(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useDeleteCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteCrewAssignment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}
