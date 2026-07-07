import type { ReportStatus, RiskLevel } from '../../domain/types'

export function riskClass(risk: RiskLevel) {
  return `risk risk-${risk.toLowerCase()}`
}

export function statusClass(status: ReportStatus) {
  return `status status-${status.toLowerCase()}`
}
