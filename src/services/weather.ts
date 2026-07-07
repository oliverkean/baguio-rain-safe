import { BAGUIO_COORDINATES } from '../data/baguio'
import type { WeatherPoint } from '../domain/types'

export const fallbackForecast: WeatherPoint[] = [
  { time: 'Now', rainMm: 0.6, probability: 38 },
  { time: '+1h', rainMm: 1.4, probability: 58 },
  { time: '+2h', rainMm: 2.6, probability: 72 },
  { time: '+3h', rainMm: 3.1, probability: 80 },
  { time: '+4h', rainMm: 1.8, probability: 64 },
  { time: '+5h', rainMm: 0.9, probability: 44 },
]

function formatWeatherTime(value: string, index: number) {
  if (index === 0) return 'Now'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return `+${index}h`

  return date.toLocaleTimeString([], { hour: 'numeric' })
}

export async function fetchBaguioForecast(): Promise<WeatherPoint[]> {
  const params = new URLSearchParams({
    latitude: BAGUIO_COORDINATES[0].toString(),
    longitude: BAGUIO_COORDINATES[1].toString(),
    hourly: 'rain,precipitation_probability',
    forecast_days: '1',
    timezone: 'Asia/Manila',
  })

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)

  if (!response.ok) {
    throw new Error('Weather service unavailable')
  }

  const payload = await response.json()
  const times = payload.hourly?.time ?? []
  const rain = payload.hourly?.rain ?? []
  const probability = payload.hourly?.precipitation_probability ?? []
  const now = new Date()
  const startIndex = Math.max(
    0,
    times.findIndex((time: string) => new Date(time) >= now),
  )

  return times.slice(startIndex, startIndex + 6).map((time: string, index: number) => ({
    time: formatWeatherTime(time, index),
    rainMm: Number(rain[startIndex + index] ?? 0),
    probability: Number(probability[startIndex + index] ?? 0),
  }))
}
