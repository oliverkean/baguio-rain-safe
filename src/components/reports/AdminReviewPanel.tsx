import type { IssueReport, ReportStatus } from '../../domain/types'
import { statusClass } from '../ui/status'
import { getReportIcon } from './reportOptions'

const statusOptions: ReportStatus[] = ['Pending', 'Verified', 'Resolved']

type AdminReviewPanelProps = {
  reports: IssueReport[]
  title?: string
  adminAccessLabel: string
  canManageReports: boolean
  onUpdateStatus: (reportId: number, status: ReportStatus) => void
}

export function AdminReviewPanel({
  reports,
  title = 'Admin Review',
  adminAccessLabel,
  canManageReports,
  onUpdateStatus,
}: AdminReviewPanelProps) {
  return (
    <article className="panel admin-panel" id="admin">
      <div className="section-heading compact">
        <div>
          <h2>{title}</h2>
          <p>{adminAccessLabel}</p>
        </div>
      </div>

      <div className="report-list">
        {reports.slice(0, 5).map((report) => {
          const Icon = getReportIcon(report.type)

          return (
            <div className="report-row" key={report.id}>
              <div className="report-icon">
                <Icon size={18} aria-hidden="true" />
              </div>
              <div>
                <strong>{report.type}</strong>
                <span>
                  {report.area} at {report.reportedAt}
                </span>
                <p>{report.description}</p>
                {report.evidenceUrl ? (
                  <a className="evidence-link" href={report.evidenceUrl} target="_blank" rel="noreferrer">
                    View photo evidence
                  </a>
                ) : null}
              </div>
              <select
                className={statusClass(report.status)}
                value={report.status}
                disabled={!canManageReports}
                onChange={(event) => onUpdateStatus(report.id, event.target.value as ReportStatus)}
                aria-label={`Status for ${report.type} in ${report.area}`}
              >
                {statusOptions.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
          )
        })}
      </div>
    </article>
  )
}
