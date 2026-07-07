export type RiskLevel = 'Low' | 'Moderate' | 'High'

export type ReportStatus = 'Pending' | 'Verified' | 'Resolved'

export type ReportType =
  | 'fallen tree'
  | 'road blocked'
  | 'flooding'
  | 'landslide'
  | 'power outage'

export type Coordinates = [number, number]

export type Barangay = {
  name: string
  risk: RiskLevel
  notes: string[]
  avoid: string
  coordinates: Coordinates
}

export type IssueReport = {
  id: number
  type: ReportType
  area: string
  status: ReportStatus
  description: string
  reportedAt: string
  coordinates: Coordinates
}

export type WeatherPoint = {
  time: string
  rainMm: number
  probability: number
}

export type ChecklistItem = {
  id: string
  label: string
}
