'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { StationOrder, OrderFilters } from '@/lib/data/types'

const provider = getDataProvider()

export function useStationOrders(filters?: OrderFilters) {
  return useQuery({
    queryKey: ['station-orders', filters],
    queryFn: () => provider.getStationOrders(filters),
    refetchInterval: 60_000,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>) =>
      provider.createStationOrder(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['station-orders'] }),
  })
}

export function useUpdateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<StationOrder> }) =>
      provider.updateStationOrder(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['station-orders'] }),
  })
}

export function useDeleteOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteStationOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['station-orders'] }),
  })
}
