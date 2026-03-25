'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { FaultRequest, FaultFilters } from '@/lib/data/types'

const provider = getDataProvider()

export function useFaultRequests(filters?: FaultFilters) {
  return useQuery({
    queryKey: ['fault-requests', filters],
    queryFn: () => provider.getFaultRequests(filters),
    refetchInterval: 30_000,
  })
}

export function useCreateFault() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<FaultRequest, 'id' | 'reported_at'>) =>
      provider.createFaultRequest(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fault-requests'] }),
  })
}

export function useUpdateFault() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FaultRequest> }) =>
      provider.updateFaultRequest(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fault-requests'] }),
  })
}

export function useDeleteFault() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteFaultRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fault-requests'] }),
  })
}
