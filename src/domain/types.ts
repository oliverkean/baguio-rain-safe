export type RiskLevel = 'Low' | 'Moderate' | 'High'

export type ReportStatus = 'Pending' | 'Verified' | 'Resolved'

export type ReportType =
  | 'fallen tree'
  | 'road blocked'
  | 'flooding'
  | 'landslide'
  | 'power outage'

export type Coordinates = [number, number]

export type ReportSource = 'Community' | 'Verified official'

export type AdvisorySource = 'PAGASA' | 'Baguio CDRRMO' | 'City advisory'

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
  source: ReportSource
  description: string
  reportedAt: string
  coordinates: Coordinates
  evidenceUrl?: string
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

export type Advisory = {
  id: number
  title: string
  source: AdvisorySource
  level: RiskLevel
  message: string
  updatedAt: string
}

export type EmergencyContact = {
  label: string
  value: string
  href: string
}
