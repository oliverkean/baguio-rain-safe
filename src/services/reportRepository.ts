import { initialReports } from '../data/reports'
import type { Coordinates, IssueReport, ReportStatus, ReportType } from '../domain/types'
import { supabase } from './supabase'

type DbIssueReport = {
  id: number
  type: ReportType
  area: string
  status: ReportStatus
  description: string
  latitude: number
  longitude: number
  created_at: string
}

export type CreateIssueReportInput = {
  type: ReportType
  area: string
  description: string
  coordinates: Coordinates
}

export type ReportLoadResult = {
  reports: IssueReport[]
  source: 'supabase' | 'local'
}

function formatReportTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'recently'

  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function rowToReport(row: DbIssueReport): IssueReport {
  return {
    id: row.id,
    type: row.type,
    area: row.area,
    status: row.status,
    description: row.description,
    reportedAt: formatReportTime(row.created_at),
    coordinates: [row.latitude, row.longitude],
  }
}

export async function loadIssueReports(): Promise<ReportLoadResult> {
  if (!supabase) {
    return { reports: initialReports, source: 'local' }
  }

  const { data, error } = await supabase
    .from('issue_reports')
    .select('id,type,area,status,description,latitude,longitude,created_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return {
    reports: (data as DbIssueReport[]).map(rowToReport),
    source: 'supabase',
  }
}

export async function createIssueReport(
  input: CreateIssueReportInput,
  fallbackId: number,
): Promise<IssueReport> {
  if (!supabase) {
    return {
      id: fallbackId,
      type: input.type,
      area: input.area,
      status: 'Pending',
      description: input.description,
      reportedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      coordinates: input.coordinates,
    }
  }

  const { data, error } = await supabase
    .from('issue_reports')
    .insert({
      type: input.type,
      area: input.area,
      status: 'Pending',
      description: input.description,
      latitude: input.coordinates[0],
      longitude: input.coordinates[1],
    })
    .select('id,type,area,status,description,latitude,longitude,created_at')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return rowToReport(data as DbIssueReport)
}

export async function updateIssueReportStatus(
  reportId: number,
  status: ReportStatus,
): Promise<IssueReport | null> {
  if (!supabase) return null

  const { data, error } = await supabase
    .from('issue_reports')
    .update({ status })
    .eq('id', reportId)
    .select('id,type,area,status,description,latitude,longitude,created_at')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return rowToReport(data as DbIssueReport)
}
