import type { WeatherData } from '@/lib/data/types'

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast'

// Perth, Australia coordinates
const DEFAULT_LAT = -31.9505
const DEFAULT_LON = 115.8605

export async function fetchWeather(): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: DEFAULT_LAT.toString(),
    longitude: DEFAULT_LON.toString(),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max',
    forecast_days: '7',
    timezone: 'Australia/Perth',
  })

  const res = await fetch(`${OPEN_METEO_BASE}?${params}`)
  if (!res.ok) throw new Error('Weather API request failed')

  const data = await res.json()
  return mapOpenMeteoResponse(data)
}

function weatherCodeToCondition(code: number): { condition: string; icon: string } {
  if (code === 0) return { condition: 'Clear', icon: 'sun' }
  if (code <= 3) return { condition: 'Partly Cloudy', icon: 'cloud-sun' }
  if (code <= 48) return { condition: 'Foggy', icon: 'cloud-fog' }
  if (code <= 57) return { condition: 'Drizzle', icon: 'cloud-drizzle' }
  if (code <= 67) return { condition: 'Rain', icon: 'cloud-rain' }
  if (code <= 77) return { condition: 'Snow', icon: 'snowflake' }
  if (code <= 82) return { condition: 'Showers', icon: 'cloud-rain' }
  if (code <= 86) return { condition: 'Snow Showers', icon: 'snowflake' }
  if (code <= 99) return { condition: 'Thunderstorm', icon: 'cloud-lightning' }
  return { condition: 'Unknown', icon: 'cloud' }
}

function windDegreesToDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(degrees / 45) % 8]
}

interface OpenMeteoResponse {
  current: {
    weather_code: number
    temperature_2m: number
    wind_speed_10m: number
    wind_direction_10m: number
    relative_humidity_2m: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    weather_code: number[]
    precipitation_probability: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: number[]
    wind_speed_10m_max: number[]
    uv_index_max: number[]
  }
}

function mapOpenMeteoResponse(data: OpenMeteoResponse): WeatherData {
  const { condition, icon } = weatherCodeToCondition(data.current.weather_code)
  return {
    current: {
      temperature: Math.round(data.current.temperature_2m),
      condition,
      icon,
      wind_speed: Math.round(data.current.wind_speed_10m),
      wind_direction: windDegreesToDirection(data.current.wind_direction_10m),
      humidity: data.current.relative_humidity_2m,
      rain_chance: data.hourly?.precipitation_probability?.[0] ?? 0,
    },
    hourly: data.hourly.time.slice(0, 24).map((time: string, i: number) => ({
      time,
      temperature: Math.round(data.hourly.temperature_2m[i]),
      condition: weatherCodeToCondition(data.hourly.weather_code[i]).condition,
      rain_chance: data.hourly.precipitation_probability[i],
    })),
    daily: data.daily.time.map((date: string, i: number) => {
      const { condition: dCondition, icon: dIcon } = weatherCodeToCondition(data.daily.weather_code[i])
      return {
        date,
        high: Math.round(data.daily.temperature_2m_max[i]),
        low: Math.round(data.daily.temperature_2m_min[i]),
        condition: dCondition,
        icon: dIcon,
        rain_chance: data.daily.precipitation_probability_max[i],
        wind_speed: Math.round(data.daily.wind_speed_10m_max[i]),
        humidity: 0,
        uv_index: data.daily.uv_index_max[i],
      }
    }),
  }
}
