import { RadioTower } from 'lucide-react'
import type { Advisory } from '../../domain/types'
import { riskClass } from '../ui/status'

type AdvisoryPanelProps = {
  advisories: Advisory[]
}

export function AdvisoryPanel({ advisories }: AdvisoryPanelProps) {
  return (
    <article className="panel advisory-panel">
      <div className="section-heading compact">
        <div>
          <h2>Official Advisory Feed</h2>
          <p>Source-labeled guidance to verify before action.</p>
        </div>
      </div>

      <div className="advisory-list">
        {advisories.map((advisory) => (
          <div className="advisory-row" key={advisory.id}>
            <div className="advisory-icon">
              <RadioTower size={18} aria-hidden="true" />
            </div>
            <div>
              <strong>{advisory.title}</strong>
              <span>
                {advisory.source} - {advisory.updatedAt}
              </span>
              <p>{advisory.message}</p>
            </div>
            <span className={riskClass(advisory.level)}>{advisory.level}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
