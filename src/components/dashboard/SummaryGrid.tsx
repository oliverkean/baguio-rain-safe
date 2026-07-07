import { CloudRain, FileWarning, MapPinned, ShieldAlert } from 'lucide-react'
import type { Barangay, IssueReport, RiskLevel, WeatherPoint } from '../../domain/types'

type SummaryGridProps = {
  forecast: WeatherPoint[]
  weatherRisk: RiskLevel
  barangay: Barangay
  reports: IssueReport[]
  weatherSource: string
}

export function SummaryGrid({
  forecast,
  weatherRisk,
  barangay,
  reports,
  weatherSource,
}: SummaryGridProps) {
  return (
    <section className="summary-grid" id="dashboard">
      <article className="metric-panel primary-panel">
        <div className="panel-title">
          <CloudRain size={21} aria-hidden="true" />
          <span>Current weather</span>
        </div>
        <strong>{forecast[0]?.rainMm.toFixed(1)} mm</strong>
        <p>{forecast[0]?.probability ?? 0}% chance of rain in the current hour</p>
        <small>{weatherSource}</small>
      </article>

      <article className="metric-panel">
        <div className="panel-title">
          <ShieldAlert size={21} aria-hidden="true" />
          <span>Weather risk</span>
        </div>
        <strong>{weatherRisk}</strong>
        <p>Based on rain amount and precipitation probability.</p>
      </article>

      <article className="metric-panel">
        <div className="panel-title">
          <MapPinned size={21} aria-hidden="true" />
          <span>Selected barangay</span>
        </div>
        <strong>{barangay.name}</strong>
        <p>{barangay.risk} location sensitivity during heavy rain.</p>
      </article>

      <article className="metric-panel">
        <div className="panel-title">
          <FileWarning size={21} aria-hidden="true" />
          <span>Active reports</span>
        </div>
        <strong>{reports.filter((report) => report.status !== 'Resolved').length}</strong>
        <p>Pending and verified issues visible on the map.</p>
      </article>
    </section>
  )
}
