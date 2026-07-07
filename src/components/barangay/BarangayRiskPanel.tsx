import { AlertTriangle, ChevronDown } from 'lucide-react'
import type { Barangay } from '../../domain/types'
import { riskClass } from '../ui/status'

type BarangayRiskPanelProps = {
  barangays: Barangay[]
  selectedBarangay: Barangay
  onSelectBarangay: (barangayName: string) => void
}

export function BarangayRiskPanel({
  barangays,
  selectedBarangay,
  onSelectBarangay,
}: BarangayRiskPanelProps) {
  return (
    <article className="panel barangay-panel" id="barangay-risk">
      <div className="section-heading compact">
        <div>
          <h2>Barangay Risk Notes</h2>
          <p>Location-based safety notes for travel decisions.</p>
        </div>
      </div>

      <label className="select-field">
        <span>Barangay</span>
        <select
          value={selectedBarangay.name}
          onChange={(event) => onSelectBarangay(event.target.value)}
        >
          {barangays.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </label>

      <div className={riskClass(selectedBarangay.risk)}>
        <span>{selectedBarangay.risk}</span>
        <small>area sensitivity</small>
      </div>

      <ul className="risk-notes">
        {selectedBarangay.notes.map((note) => (
          <li key={note}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{note}</span>
          </li>
        ))}
      </ul>
      <p className="avoid-note">{selectedBarangay.avoid}</p>
    </article>
  )
}
