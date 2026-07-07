import type { Coordinates, IssueReport, ReportStatus, ReportType } from './types'

export const reportTypes: ReportType[] = [
  'fallen tree',
  'road blocked',
  'flooding',
  'landslide',
  'power outage',
]

export const reportStatuses: ReportStatus[] = ['Pending', 'Verified', 'Resolved']

export type ReportDraft = {
  type: ReportType
  area: string
  description: string
}

export type ReportAreaOption = {
  name: string
  coordinates: Coordinates
}

export type ReportValidationResult =
  | { valid: true; description: string; coordinates: Coordinates }
  | { valid: false; message: string }

export function validateReportDraft(
  draft: ReportDraft,
  areaOptions: ReportAreaOption[],
): ReportValidationResult {
  const area = areaOptions.find((item) => item.name === draft.area)
  const description = draft.description.trim()

  if (!reportTypes.includes(draft.type)) {
    return { valid: false, message: 'Choose a supported issue type.' }
  }

  if (!area) {
    return { valid: false, message: 'Choose a valid Baguio barangay.' }
  }

  if (description.length < 8) {
    return { valid: false, message: 'Add a clear landmark or hazard detail.' }
  }

  if (description.length > 180) {
    return { valid: false, message: 'Keep details under 180 characters.' }
  }

  return {
    valid: true,
    description,
    coordinates: area.coordinates,
  }
}

export function isReportStatus(value: string): value is ReportStatus {
  return reportStatuses.includes(value as ReportStatus)
}

export function sortReportsNewestFirst(reports: IssueReport[]) {
  return [...reports].sort((left, right) => right.id - left.id)
}
