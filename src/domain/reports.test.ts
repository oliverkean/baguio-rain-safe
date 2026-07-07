import { describe, expect, it } from 'vitest'
import { barangays } from '../data/baguio'
import { isReportStatus, validateReportDraft } from './reports'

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
})
