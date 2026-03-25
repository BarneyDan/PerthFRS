'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { CalendarEvent, ShiftRoster, DateRange } from '@/lib/data/types'

const provider = getDataProvider()

export function useCalendarEvents(range: DateRange) {
  return useQuery({
    queryKey: ['calendar-events', range],
    queryFn: () => provider.getCalendarEvents(range),
    refetchInterval: 60_000,
  })
}

export function useShiftRoster(range: DateRange) {
  return useQuery({
    queryKey: ['shift-roster', range],
    queryFn: () => provider.getShiftRoster(range),
    refetchInterval: 60_000,
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CalendarEvent, 'id'>) =>
      provider.createCalendarEvent(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CalendarEvent> }) =>
      provider.updateCalendarEvent(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => provider.deleteCalendarEvent(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useUpsertRoster() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<ShiftRoster, 'id'>) =>
      provider.upsertShiftRoster(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shift-roster'] }),
  })
}
