import { LocateFixed } from 'lucide-react'
import type { Barangay } from '../../domain/types'

type LocationPanelProps = {
  selectedBarangay: Barangay
  locationMessage: string
  onUseCurrentLocation: () => void
}

export function LocationPanel({
  selectedBarangay,
  locationMessage,
  onUseCurrentLocation,
}: LocationPanelProps) {
  return (
    <article className="panel location-panel">
      <div>
        <span className="utility-label">Current area</span>
        <strong>{selectedBarangay.name}</strong>
        <p>{locationMessage}</p>
      </div>
      <button type="button" onClick={onUseCurrentLocation}>
        <LocateFixed size={17} aria-hidden="true" />
        Use my location
      </button>
    </article>
  )
}
