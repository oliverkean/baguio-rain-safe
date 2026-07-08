import type { Barangay, RiskLevel, WeatherPoint } from './types'

export type ActionRecommendation = {
  title: string
  detail: string
  priority: 'urgent' | 'important' | 'normal'
}

export function getActionRecommendations(
  overallRisk: RiskLevel,
  barangay: Barangay,
  forecast: WeatherPoint[],
): ActionRecommendation[] {
  const peakRain = Math.max(...forecast.map((point) => point.rainMm))
  const actions: ActionRecommendation[] = []

  if (overallRisk === 'High') {
    actions.push({
      title: 'Avoid steep roads',
      detail: `${barangay.name} has ${barangay.risk.toLowerCase()} location sensitivity. Delay nonessential travel during heavy rain.`,
      priority: 'urgent',
    })
    actions.push({
      title: 'Prepare essentials now',
      detail: 'Keep phone power, water, documents, and emergency contacts ready before conditions worsen.',
      priority: 'important',
    })
  }

  if (overallRisk === 'Moderate') {
    actions.push({
      title: 'Check route before travel',
      detail: 'Review nearby reports and avoid shortcuts through steep or low-lying roads.',
      priority: 'important',
    })
  }

  if (peakRain >= 2) {
    actions.push({
      title: 'Monitor rain outlook',
      detail: `Peak rain in the next hours is ${peakRain.toFixed(1)} mm. Recheck conditions before leaving.`,
      priority: overallRisk === 'High' ? 'urgent' : 'important',
    })
  }

  actions.push({
    title: 'Use official advisories',
    detail: 'Confirm evacuation, class suspension, and road closure decisions with official city channels.',
    priority: 'normal',
  })

  return actions.slice(0, 4)
}
