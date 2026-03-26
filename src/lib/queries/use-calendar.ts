'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { CalendarEvent, ShiftRoster, DateRange } from '@/lib/data/types'

export function useCalendarEvents(range: DateRange) {
  return useQuery({
    queryKey: ['calendar-events', range],
    queryFn: () => getDataProvider().getCalendarEvents(range),
    refetchInterval: 120_000,
  })
}

export function useShiftRoster(range: DateRange) {
  return useQuery({
    queryKey: ['shift-roster', range],
    queryFn: () => getDataProvider().getShiftRoster(range),
    refetchInterval: 120_000,
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CalendarEvent, 'id'>) =>
      getDataProvider().createCalendarEvent(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CalendarEvent> }) =>
      getDataProvider().updateCalendarEvent(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => getDataProvider().deleteCalendarEvent(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-events'] }),
  })
}

export function useUpsertRoster() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<ShiftRoster, 'id'>) =>
      getDataProvider().upsertShiftRoster(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shift-roster'] }),
  })
}
