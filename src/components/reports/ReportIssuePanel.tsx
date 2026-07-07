import { FileWarning } from 'lucide-react'
import type { FormEvent } from 'react'
import type { Barangay, ReportType } from '../../domain/types'
import { reportOptions } from './reportOptions'

type ReportIssuePanelProps = {
  barangays: Barangay[]
  reportType: ReportType
  reportArea: string
  reportDescription: string
  onSelectType: (type: ReportType) => void
  onSelectArea: (area: string) => void
  onChangeDescription: (description: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  message: string
  error: string
  isSubmitting: boolean
}

export function ReportIssuePanel({
  barangays,
  reportType,
  reportArea,
  reportDescription,
  onSelectType,
  onSelectArea,
  onChangeDescription,
  onSubmit,
  message,
  error,
  isSubmitting,
}: ReportIssuePanelProps) {
  return (
    <article className="panel report-panel" id="reports">
      <div className="section-heading compact">
        <div>
          <h2>Report an Issue</h2>
          <p>Submit road and rain hazards for review.</p>
        </div>
      </div>

      <form className="report-form" onSubmit={onSubmit}>
        <div className="type-grid" role="radiogroup" aria-label="Issue type">
          {reportOptions.map((option) => {
            const Icon = option.icon

            return (
              <button
                className={reportType === option.type ? 'type-button selected' : 'type-button'}
                key={option.type}
                type="button"
                onClick={() => onSelectType(option.type)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{option.type}</span>
              </button>
            )
          })}
        </div>

        <div className="form-row">
          <label>
            <span>Area</span>
            <select value={reportArea} onChange={(event) => onSelectArea(event.target.value)}>
              {barangays.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Details</span>
            <input
              value={reportDescription}
              onChange={(event) => onChangeDescription(event.target.value)}
              placeholder="Nearest landmark"
              minLength={8}
              maxLength={180}
            />
          </label>
        </div>
        {error ? <p className="form-message error-message">{error}</p> : null}
        {!error ? <p className="form-message">{message}</p> : null}
        <button className="submit-button" type="submit" disabled={isSubmitting}>
          <FileWarning size={18} aria-hidden="true" />
          {isSubmitting ? 'Submitting report' : 'Submit report'}
        </button>
      </form>
    </article>
  )
}
