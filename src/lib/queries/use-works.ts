'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { WorksRequest, WorksFilters } from '@/lib/data/types'

const provider = getDataProvider()

export function useWorksRequests(filters?: WorksFilters) {
  return useQuery({
    queryKey: ['works-requests', filters],
    queryFn: () => provider.getWorksRequests(filters),
    refetchInterval: 60_000,
  })
}

export function useCreateWorks() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<WorksRequest, 'id' | 'submitted_at'>) =>
      provider.createWorksRequest(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['works-requests'] }),
  })
}

export function useUpdateWorks() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<WorksRequest> }) =>
      provider.updateWorksRequest(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['works-requests'] }),
  })
}

export function useDeleteWorks() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteWorksRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['works-requests'] }),
  })
}
