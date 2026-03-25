'use client'

import { Cloud, Droplets, Wind } from 'lucide-react'
import { useWeather } from '@/lib/queries/use-weather'

export function WeatherWidget() {
  const { data, isLoading, isError } = useWeather('Perth,AU')

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-12 w-24 rounded-lg" style={{ background: 'var(--border-subtle)' }} />
        <div className="h-4 w-32 rounded" style={{ background: 'var(--border-subtle)' }} />
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 w-16 rounded" style={{ background: 'var(--border-subtle)' }} />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex items-center gap-2 py-2">
        <Cloud className="h-5 w-5" style={{ color: 'var(--text-muted)' }} />
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Weather unavailable
        </p>
      </div>
    )
  }

  const { current } = data

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <span
          className="font-semibold leading-none"
          style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}
        >
          {Math.round(current.temperature)}°
        </span>
        <span
          className="text-sm mb-1"
          style={{ color: 'var(--text-secondary)' }}
        >
          {current.condition}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-1.5">
          <Wind className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {current.wind_speed} km/h {current.wind_direction}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {current.rain_chance}% rain
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Cloud className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {current.humidity}% humidity
          </span>
        </div>
      </div>
    </div>
  )
}
