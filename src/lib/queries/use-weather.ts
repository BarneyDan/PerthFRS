'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchWeather } from '@/lib/weather'

export function useWeather(location: string) {
  return useQuery({
    queryKey: ['weather', location],
    queryFn: () => fetchWeather(),
    refetchInterval: 300_000,
  })
}
