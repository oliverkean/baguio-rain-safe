import type { RiskLevel, WeatherPoint } from './types'

const riskScore: Record<RiskLevel, number> = {
  Low: 1,
  Moderate: 2,
  High: 3,
}

export function calculateWeatherRisk(forecast: WeatherPoint[]): RiskLevel {
  const maxRain = Math.max(...forecast.map((point) => point.rainMm))
  const maxProbability = Math.max(...forecast.map((point) => point.probability))

  if (maxRain >= 3 || maxProbability >= 80) return 'High'
  if (maxRain >= 1.2 || maxProbability >= 55) return 'Moderate'
  return 'Low'
}

export function combineRisk(weatherRisk: RiskLevel, locationRisk: RiskLevel): RiskLevel {
  const value = Math.max(riskScore[weatherRisk], riskScore[locationRisk])

  if (value === riskScore.High) return 'High'
  if (value === riskScore.Moderate) return 'Moderate'
  return 'Low'
}
