import { describe, expect, it } from 'vitest'
import { barangays } from '../data/baguio'
import { findNearestBarangay } from './geo'

describe('geo helpers', () => {
  it('finds the nearest configured barangay', () => {
    const nearest = findNearestBarangay([16.414, 120.555], barangays)

    expect(nearest.name).toBe('Irisan')
  })
})
