import { describe, expect, it } from 'vitest'
import { barangays } from '../data/baguio'
import { getActionRecommendations } from './recommendations'
import type { WeatherPoint } from './types'

const rainyForecast: WeatherPoint[] = [
  { time: 'Now', rainMm: 0.5, probability: 40 },
  { time: '+1h', rainMm: 2.4, probability: 70 },
]

describe('action recommendations', () => {
  it('gives urgent travel guidance for high risk areas', () => {
    const actions = getActionRecommendations('High', barangays[0], rainyForecast)

    expect(actions[0]).toMatchObject({
      title: 'Avoid steep roads',
      priority: 'urgent',
    })
  })

  it('always includes official advisory guidance', () => {
    const actions = getActionRecommendations('Low', barangays[3], [
      { time: 'Now', rainMm: 0.1, probability: 10 },
    ])

    expect(actions.some((action) => action.title === 'Use official advisories')).toBe(true)
  })
})
