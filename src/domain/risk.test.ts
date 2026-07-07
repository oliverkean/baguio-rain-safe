import { describe, expect, it } from 'vitest'
import { calculateWeatherRisk, combineRisk } from './risk'
import type { WeatherPoint } from './types'

function forecast(rainMm: number, probability: number): WeatherPoint[] {
  return [{ time: 'Now', rainMm, probability }]
}

describe('risk rules', () => {
  it('classifies high weather risk from heavy rain', () => {
    expect(calculateWeatherRisk(forecast(3, 40))).toBe('High')
  })

  it('classifies high weather risk from high rain probability', () => {
    expect(calculateWeatherRisk(forecast(0.4, 80))).toBe('High')
  })

  it('classifies moderate weather risk from meaningful rainfall', () => {
    expect(calculateWeatherRisk(forecast(1.2, 20))).toBe('Moderate')
  })

  it('keeps the higher risk between weather and location', () => {
    expect(combineRisk('Low', 'High')).toBe('High')
    expect(combineRisk('Moderate', 'Low')).toBe('Moderate')
  })
})
