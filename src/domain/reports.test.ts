import { describe, expect, it } from 'vitest'
import { barangays } from '../data/baguio'
import { initialReports } from '../data/reports'
import {
  isReportStatus,
  removeReport,
  upsertReport,
  validateReportDraft,
  validateReportEvidence,
} from './reports'

describe('report validation', () => {
  it('accepts a clear report for a supported barangay', () => {
    const result = validateReportDraft(
      {
        type: 'landslide',
        area: 'Irisan',
        description: 'Loose soil near jeepney stop',
      },
      barangays,
    )

    expect(result.valid).toBe(true)
  })

  it('rejects vague report details', () => {
    const result = validateReportDraft(
      {
        type: 'flooding',
        area: 'Irisan',
        description: 'rain',
      },
      barangays,
    )

    expect(result).toEqual({
      valid: false,
      message: 'Add a clear landmark or hazard detail.',
    })
  })

  it('rejects areas outside the configured barangays', () => {
    const result = validateReportDraft(
      {
        type: 'road blocked',
        area: 'Unknown area',
        description: 'Blocked lane near waiting shed',
      },
      barangays,
    )

    expect(result).toEqual({
      valid: false,
      message: 'Choose a valid Baguio barangay.',
    })
  })

  it('narrows report status values', () => {
    expect(isReportStatus('Verified')).toBe(true)
    expect(isReportStatus('Closed')).toBe(false)
  })

  it('upserts realtime reports without duplicating existing rows', () => {
    const updatedReport = {
      ...initialReports[1],
      status: 'Verified' as const,
      source: 'Verified official' as const,
    }

    const reports = upsertReport(initialReports, updatedReport)

    expect(reports).toHaveLength(initialReports.length)
    expect(reports.find((report) => report.id === updatedReport.id)).toEqual(updatedReport)
  })

  it('sorts new realtime reports ahead of older rows', () => {
    const reports = upsertReport(initialReports, {
      id: 9,
      type: 'road blocked',
      area: 'Irisan',
      status: 'Pending',
      source: 'Community',
      description: 'Road obstruction near school gate',
      reportedAt: '2:10 PM',
      coordinates: [16.415, 120.558],
    })

    expect(reports[0].id).toBe(9)
  })

  it('removes realtime deleted reports', () => {
    const reports = removeReport(initialReports, 2)

    expect(reports.map((report) => report.id)).toEqual([1, 3])
  })

  it('accepts supported report evidence', () => {
    expect(
      validateReportEvidence({
        name: 'flooded-road.webp',
        size: 800_000,
        type: 'image/webp',
      }),
    ).toEqual({
      valid: true,
      message: 'flooded-road.webp attached.',
    })
  })

  it('rejects unsupported report evidence', () => {
    expect(
      validateReportEvidence({
        name: 'notes.pdf',
        size: 120_000,
        type: 'application/pdf',
      }),
    ).toEqual({
      valid: false,
      message: 'Use a JPG, PNG, or WebP image.',
    })
  })

  it('rejects oversized report evidence', () => {
    expect(
      validateReportEvidence({
        name: 'large-road-photo.jpg',
        size: 5 * 1024 * 1024,
        type: 'image/jpeg',
      }),
    ).toEqual({
      valid: false,
      message: 'Keep photo evidence under 4 MB.',
    })
  })
})
