import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { ActionRecommendation } from '../../domain/recommendations'

type ActionPlanPanelProps = {
  actions: ActionRecommendation[]
}

const priorityIcon = {
  urgent: AlertTriangle,
  important: CheckCircle2,
  normal: Info,
}

export function ActionPlanPanel({ actions }: ActionPlanPanelProps) {
  return (
    <article className="panel action-panel">
      <div className="section-heading compact">
        <div>
          <h2>What to do next</h2>
          <p>Action steps based on today&apos;s risk and location.</p>
        </div>
      </div>

      <div className="action-list">
        {actions.map((action) => {
          const Icon = priorityIcon[action.priority]

          return (
            <div className={`action-row action-${action.priority}`} key={action.title}>
              <Icon size={18} aria-hidden="true" />
              <div>
                <strong>{action.title}</strong>
                <p>{action.detail}</p>
              </div>
            </div>
          )
        })}
      </div>
    </article>
  )
}
