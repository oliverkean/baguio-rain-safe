import type { IssueReport } from '../../domain/types'
import { statusClass } from '../ui/status'
import { getReportIcon } from './reportOptions'

type RecentReportsPanelProps = {
  reports: IssueReport[]
}

export function RecentReportsPanel({ reports }: RecentReportsPanelProps) {
  return (
    <article className="panel recent-reports-panel">
      <div className="section-heading compact">
        <div>
          <h2>Recent Reports</h2>
          <p>Latest submitted hazards and review status.</p>
        </div>
      </div>

      <div className="report-list">
        {reports.slice(0, 5).map((report) => {
          const Icon = getReportIcon(report.type)

          return (
            <div className="report-row readonly-report-row" key={report.id}>
              <div className="report-icon">
                <Icon size={18} aria-hidden="true" />
              </div>
              <div>
                <strong>{report.type}</strong>
                <span>
                  {report.area} at {report.reportedAt}
                </span>
                <p>{report.description}</p>
              </div>
              <span className={statusClass(report.status)}>{report.status}</span>
            </div>
          )
        })}
      </div>
    </article>
  )
}
