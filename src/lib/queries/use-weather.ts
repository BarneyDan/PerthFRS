'use client'
import { useQuery } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'

const provider = getDataProvider()

export function useWeather(location: string) {
  return useQuery({
    queryKey: ['weather', location],
    queryFn: () => provider.getWeather(location),
    refetchInterval: 300_000,
  })
}
