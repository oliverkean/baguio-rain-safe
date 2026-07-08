import { initialReports } from '../data/reports'
import type { Coordinates, IssueReport, ReportStatus, ReportType } from '../domain/types'
import { supabase } from './supabase'

type DbIssueReport = {
  id: number
  type: ReportType
  area: string
  status: ReportStatus
  description: string
  evidence_url: string | null
  latitude: number
  longitude: number
  created_at: string
}

type RealtimeReportEvent = 'INSERT' | 'UPDATE' | 'DELETE'

type RealtimeReportPayload = {
  eventType: RealtimeReportEvent
  new: Partial<DbIssueReport>
  old: Partial<DbIssueReport>
}

export type ReportRealtimeChange =
  | { type: 'upsert'; report: IssueReport }
  | { type: 'delete'; reportId: number }

export type ReportRealtimeStatus = 'connected' | 'disconnected' | 'error' | 'unavailable'

export type CreateIssueReportInput = {
  type: ReportType
  area: string
  description: string
  coordinates: Coordinates
  evidenceFile?: File | null
}

export type ReportLoadResult = {
  reports: IssueReport[]
  source: 'supabase' | 'local'
}

export type UnsubscribeReports = () => void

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
    source: row.status === 'Verified' || row.status === 'Resolved' ? 'Verified official' : 'Community',
    description: row.description,
    reportedAt: formatReportTime(row.created_at),
    coordinates: [row.latitude, row.longitude],
    evidenceUrl: row.evidence_url ?? undefined,
  }
}

function isCompleteReportRow(row: Partial<DbIssueReport>): row is DbIssueReport {
  return (
    typeof row.id === 'number' &&
    typeof row.type === 'string' &&
    typeof row.area === 'string' &&
    typeof row.status === 'string' &&
    typeof row.description === 'string' &&
    typeof row.latitude === 'number' &&
    typeof row.longitude === 'number' &&
    typeof row.created_at === 'string'
  )
}

function getEvidenceExtension(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase()

  if (extension && ['jpg', 'jpeg', 'png', 'webp'].includes(extension)) return extension
  if (file.type === 'image/png') return 'png'
  if (file.type === 'image/webp') return 'webp'

  return 'jpg'
}

async function uploadReportEvidence(file: File) {
  if (!supabase) return undefined

  const extension = getEvidenceExtension(file)
  const path = `${Date.now()}-${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage.from('report-evidence').upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  })

  if (error) {
    throw new Error(error.message)
  }

  const { data } = supabase.storage.from('report-evidence').getPublicUrl(path)

  return data.publicUrl
}

export async function loadIssueReports(): Promise<ReportLoadResult> {
  if (!supabase) {
    return { reports: initialReports, source: 'local' }
  }

  const { data, error } = await supabase
    .from('issue_reports')
    .select('id,type,area,status,description,evidence_url,latitude,longitude,created_at')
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
      source: 'Community',
      description: input.description,
      reportedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      coordinates: input.coordinates,
    }
  }

  const evidenceUrl = input.evidenceFile ? await uploadReportEvidence(input.evidenceFile) : undefined

  const { data, error } = await supabase
    .from('issue_reports')
    .insert({
      type: input.type,
      area: input.area,
      status: 'Pending',
      description: input.description,
      evidence_url: evidenceUrl,
      latitude: input.coordinates[0],
      longitude: input.coordinates[1],
    })
    .select('id,type,area,status,description,evidence_url,latitude,longitude,created_at')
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
    .select('id,type,area,status,description,evidence_url,latitude,longitude,created_at')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return rowToReport(data as DbIssueReport)
}

export function subscribeToIssueReports(
  onChange: (change: ReportRealtimeChange) => void,
  onStatusChange?: (status: ReportRealtimeStatus, message?: string) => void,
): UnsubscribeReports {
  if (!supabase) {
    onStatusChange?.('unavailable', 'Realtime is unavailable without Supabase env vars.')
    return () => undefined
  }

  const client = supabase
  const channel = client
    .channel('issue-reports')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'issue_reports' },
      (payload: RealtimeReportPayload) => {
        if (payload.eventType === 'DELETE') {
          const reportId = payload.old.id

          if (typeof reportId === 'number') {
            onChange({ type: 'delete', reportId })
          }

          return
        }

        if (isCompleteReportRow(payload.new)) {
          onChange({ type: 'upsert', report: rowToReport(payload.new) })
        }
      },
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        onStatusChange?.('connected', 'Live report updates are connected.')
        return
      }

      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onStatusChange?.('error', error?.message ?? 'Live report updates are unavailable.')
        return
      }

      if (status === 'CLOSED') {
        onStatusChange?.('disconnected', 'Live report updates are disconnected.')
      }
    })

  return () => {
    void client.removeChannel(channel)
  }
}
