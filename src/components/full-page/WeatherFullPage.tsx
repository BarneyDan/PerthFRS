'use client'

import { Cloud, Droplets, Wind, Thermometer, Sun, Eye } from 'lucide-react'
import { useWeather } from '@/lib/queries/use-weather'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'

export function WeatherFullPage() {
  const { data, isLoading, isError } = useWeather('Perth,AU')

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Weather
      </h1>

      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          <div
            className="h-48 rounded-xl"
            style={{ background: 'var(--border-subtle)' }}
          />
          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-32 flex-1 rounded-xl"
                style={{ background: 'var(--border-subtle)' }}
              />
            ))}
          </div>
        </div>
      ) : isError || !data ? (
        <div className="glass-card rounded-xl p-8 text-center">
          <Cloud className="h-12 w-12 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Weather data unavailable
          </p>
        </div>
      ) : (
        <>
          {/* Current conditions - large card */}
          <div className="glass-card rounded-xl p-6 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div>
                <span
                  className="font-semibold leading-none"
                  style={{ fontSize: '4rem', color: 'var(--text-primary)' }}
                >
                  {Math.round(data.current.temperature)}°
                </span>
                <p
                  className="text-lg mt-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {data.current.condition}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  Perth, WA
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                <div
                  className="rounded-lg p-3 text-center"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <Wind className="h-5 w-5 mx-auto mb-1" style={{ color: 'var(--accent-blue)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {data.current.wind_speed} km/h
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Wind {data.current.wind_direction}
                  </p>
                </div>
                <div
                  className="rounded-lg p-3 text-center"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <Droplets className="h-5 w-5 mx-auto mb-1" style={{ color: 'var(--accent-blue)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {data.current.humidity}%
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Humidity
                  </p>
                </div>
                <div
                  className="rounded-lg p-3 text-center"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <Cloud className="h-5 w-5 mx-auto mb-1" style={{ color: 'var(--accent-blue)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {data.current.rain_chance}%
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Rain chance
                  </p>
                </div>
                <div
                  className="rounded-lg p-3 text-center"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <Thermometer className="h-5 w-5 mx-auto mb-1" style={{ color: 'var(--accent-amber)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {data.current.icon}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Conditions
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Daily forecast */}
          <h2
            className="text-lg font-semibold mb-3"
            style={{ color: 'var(--text-primary)' }}
          >
            Daily Forecast
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 mb-6">
            {data.daily.map((day) => (
              <div
                key={day.date}
                className="glass-card rounded-xl p-4 min-w-[140px] flex-shrink-0"
              >
                <p
                  className="text-xs font-medium mb-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {new Date(day.date + 'T00:00:00').toLocaleDateString('en-AU', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
                <p
                  className="text-sm mb-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {day.condition}
                </p>
                <div className="flex items-baseline gap-1 mb-2">
                  <span
                    className="text-lg font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {Math.round(day.high)}°
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    / {Math.round(day.low)}°
                  </span>
                </div>
                <div className="space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <div className="flex items-center gap-1">
                    <Droplets className="h-3 w-3" />
                    {day.rain_chance}%
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind className="h-3 w-3" />
                    {day.wind_speed} km/h
                  </div>
                  <div className="flex items-center gap-1">
                    <Cloud className="h-3 w-3" />
                    {day.humidity}%
                  </div>
                  <div className="flex items-center gap-1">
                    <Sun className="h-3 w-3" />
                    UV {day.uv_index}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Hourly breakdown */}
          <h2
            className="text-lg font-semibold mb-3"
            style={{ color: 'var(--text-primary)' }}
          >
            Hourly Breakdown
          </h2>
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="flex gap-3 overflow-x-auto p-4">
              {data.hourly.map((hour, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-3 min-w-[90px] flex-shrink-0 text-center"
                  style={{ background: 'var(--border-subtle)' }}
                >
                  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                    {hour.time}
                  </p>
                  <p
                    className="text-sm font-semibold mb-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {Math.round(hour.temperature)}°
                  </p>
                  <p
                    className="text-xs mb-1"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {hour.condition}
                  </p>
                  <div className="flex items-center justify-center gap-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Droplets className="h-3 w-3" />
                    {hour.rain_chance}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
    </PageTransition>
  )
}
