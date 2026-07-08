import { MapPin, Phone, Send } from 'lucide-react'
import type { EmergencyContact } from '../../domain/types'

type EmergencyActionsPanelProps = {
  contacts: EmergencyContact[]
  selectedArea: string
  message: string
  onShareLocation: () => void
}

export function EmergencyActionsPanel({
  contacts,
  selectedArea,
  message,
  onShareLocation,
}: EmergencyActionsPanelProps) {
  return (
    <article className="panel emergency-actions-panel">
      <div className="section-heading compact">
        <div>
          <h2>Quick Actions</h2>
          <p>Fast options for emergencies and official updates.</p>
        </div>
      </div>

      <div className="quick-action-grid">
        <a className="quick-action" href={contacts[0]?.href ?? 'tel:911'}>
          <Phone size={18} aria-hidden="true" />
          <span>Call {contacts[0]?.label ?? 'Emergency hotline'}</span>
        </a>
        <button className="quick-action" type="button" onClick={onShareLocation}>
          <Send size={18} aria-hidden="true" />
          <span>Share my location</span>
        </button>
        <a className="quick-action" href={contacts[1]?.href} target="_blank" rel="noreferrer">
          <MapPin size={18} aria-hidden="true" />
          <span>{selectedArea} updates</span>
        </a>
      </div>
      <p className="quick-action-message">{message}</p>
    </article>
  )
}
