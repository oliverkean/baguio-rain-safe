import type { IssueReport } from '../../domain/types'
import { statusClass } from '../ui/status'
import { getReportIcon } from './reportOptions'

type RecentReportsPanelProps = {
  reports: IssueReport[]
  realtimeMessage: string
}

export function RecentReportsPanel({ reports, realtimeMessage }: RecentReportsPanelProps) {
  return (
    <article className="panel recent-reports-panel">
      <div className="section-heading compact">
        <div>
          <h2>Recent Reports</h2>
          <p>Latest submitted hazards and review status.</p>
          <span className="realtime-status">{realtimeMessage}</span>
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
                <span className="source-label">{report.source}</span>
                <p>{report.description}</p>
                {report.evidenceUrl ? (
                  <a className="evidence-link" href={report.evidenceUrl} target="_blank" rel="noreferrer">
                    View photo evidence
                  </a>
                ) : null}
              </div>
              <span className={statusClass(report.status)}>{report.status}</span>
            </div>
          )
        })}
      </div>
    </article>
  )
}
