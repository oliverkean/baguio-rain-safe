import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { BarangayRiskPanel } from './components/barangay/BarangayRiskPanel'
import { SummaryGrid } from './components/dashboard/SummaryGrid'
import { EmergencyChecklist } from './components/checklist/EmergencyChecklist'
import { Sidebar } from './components/layout/Sidebar'
import { AdminReviewPanel } from './components/reports/AdminReviewPanel'
import { RecentReportsPanel } from './components/reports/RecentReportsPanel'
import { ReportIssuePanel } from './components/reports/ReportIssuePanel'
import { riskClass } from './components/ui/status'
import { barangays } from './data/baguio'
import { checklistItems } from './data/checklist'
import { initialReports } from './data/reports'
import type { AppView } from './domain/navigation'
import { sortReportsNewestFirst, validateReportDraft } from './domain/reports'
import { calculateWeatherRisk, combineRisk } from './domain/risk'
import type { IssueReport, ReportStatus, ReportType, WeatherPoint } from './domain/types'
import { getAdminAccess } from './services/auth'
import type { AdminAccess } from './services/auth'
import {
  createIssueReport,
  loadIssueReports,
  updateIssueReportStatus,
} from './services/reportRepository'
import { fallbackForecast, fetchBaguioForecast } from './services/weather'
import './App.css'

const RiskMap = lazy(() =>
  import('./components/map/RiskMap').then((module) => ({ default: module.RiskMap })),
)
const ForecastChart = lazy(() =>
  import('./components/dashboard/ForecastChart').then((module) => ({
    default: module.ForecastChart,
  })),
)

const defaultAdminAccess: AdminAccess = {
  signedIn: false,
  canManageReports: false,
  label: 'Checking admin access.',
}

const viewContent: Record<AppView, { title: string; description: string }> = {
  today: {
    title: 'Today',
    description: 'Check rain risk, location notes, and what needs attention before you go out.',
  },
  prepare: {
    title: 'Prepare',
    description: 'Keep the essentials ready before rain conditions worsen.',
  },
  report: {
    title: 'Report',
    description: 'Submit a road or rain hazard for review.',
  },
  map: {
    title: 'Map',
    description: 'See reports, road-risk pins, and important locations around central Baguio.',
  },
  admin: {
    title: 'Admin Review',
    description: 'Verify or resolve submitted reports after field validation.',
  },
}

function App() {
  const [activeView, setActiveView] = useState<AppView>('today')
  const [selectedBarangayName, setSelectedBarangayName] = useState(barangays[0].name)
  const [forecast, setForecast] = useState<WeatherPoint[]>(fallbackForecast)
  const [weatherSource, setWeatherSource] = useState('Open-Meteo fallback')
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    umbrella: true,
    powerbank: false,
    water: true,
    documents: false,
    contacts: true,
  })
  const [reports, setReports] = useState<IssueReport[]>(initialReports)
  const [reportSource, setReportSource] = useState<'supabase' | 'local'>('local')
  const [reportMessage, setReportMessage] = useState('Reports are using local seed data.')
  const [reportError, setReportError] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)
  const [reportType, setReportType] = useState<ReportType>('flooding')
  const [reportArea, setReportArea] = useState(barangays[0].name)
  const [reportDescription, setReportDescription] = useState('')
  const [adminAccess, setAdminAccess] = useState<AdminAccess>(defaultAdminAccess)

  useEffect(() => {
    let cancelled = false

    fetchBaguioForecast()
      .then((points) => {
        if (!cancelled && points.length > 0) {
          setForecast(points)
          setWeatherSource('Open-Meteo live')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWeatherSource('Open-Meteo fallback')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (activeView === 'admin' && !adminAccess.canManageReports) {
      setActiveView('today')
    }
  }, [activeView, adminAccess.canManageReports])

  useEffect(() => {
    let cancelled = false

    Promise.all([loadIssueReports(), getAdminAccess()])
      .then(([reportResult, access]) => {
        if (cancelled) return

        setReports(sortReportsNewestFirst(reportResult.reports))
        setReportSource(reportResult.source)
        setReportMessage(
          reportResult.source === 'supabase'
            ? 'Reports are synced with Supabase.'
            : 'Reports are using local seed data.',
        )
        setAdminAccess(access)
      })
      .catch((error: Error) => {
        if (cancelled) return

        setReports(initialReports)
        setReportSource('local')
        setReportMessage('Supabase reports unavailable. Showing local seed data.')
        setReportError(error.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const selectedBarangay = useMemo(
    () => barangays.find((item) => item.name === selectedBarangayName) ?? barangays[0],
    [selectedBarangayName],
  )
  const weatherRisk = calculateWeatherRisk(forecast)
  const overallRisk = combineRisk(weatherRisk, selectedBarangay.risk)
  const activeContent = viewContent[activeView]

  function toggleChecklistItem(itemId: string, checked: boolean) {
    setCheckedItems((current) => ({
      ...current,
      [itemId]: checked,
    }))
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validation = validateReportDraft(
      {
        type: reportType,
        area: reportArea,
        description: reportDescription,
      },
      barangays,
    )

    if (!validation.valid) {
      setReportError(validation.message)
      return
    }

    const nextId = reports.length > 0 ? Math.max(...reports.map((report) => report.id)) + 1 : 1
    setIsSubmittingReport(true)
    setReportError('')

    try {
      const newReport = await createIssueReport(
        {
          type: reportType,
          area: reportArea,
          description: validation.description,
          coordinates: validation.coordinates,
        },
        nextId,
      )

      setReports((current) => sortReportsNewestFirst([newReport, ...current]))
      setReportDescription('')
      setReportMessage(
        reportSource === 'supabase'
          ? 'Report submitted to Supabase for review.'
          : 'Report added locally. Connect Supabase to persist it.',
      )
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Report submission failed.')
    } finally {
      setIsSubmittingReport(false)
    }
  }

  async function updateReportStatus(reportId: number, status: ReportStatus) {
    if (!adminAccess.canManageReports) {
      setReportError(adminAccess.label)
      return
    }

    setReportError('')

    try {
      const updatedReport = await updateIssueReportStatus(reportId, status)

      setReports((current) =>
        current.map((report) =>
          report.id === reportId ? { ...(updatedReport ?? report), status } : report,
        ),
      )
      setReportMessage('Report status updated.')
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Report status update failed.')
    }
  }

  return (
    <main className="app-shell">
      <Sidebar
        activeView={activeView}
        canManageReports={adminAccess.canManageReports}
        onSelectView={setActiveView}
      />

      <section className="workspace">
        <header className="topbar">
          <div>
            <h1>{activeContent.title}</h1>
            <p>{activeContent.description}</p>
          </div>
          <div className={riskClass(overallRisk)}>
            <span>{overallRisk}</span>
            <small>overall risk</small>
          </div>
        </header>

        {activeView === 'today' ? (
          <>
            <SummaryGrid
              forecast={forecast}
              weatherRisk={weatherRisk}
              barangay={selectedBarangay}
              reports={reports}
              weatherSource={weatherSource}
            />
            <section className="today-grid">
              <Suspense fallback={<div className="panel chart-loading">Loading rain forecast chart</div>}>
                <ForecastChart forecast={forecast} weatherRisk={weatherRisk} />
              </Suspense>
              <BarangayRiskPanel
                barangays={barangays}
                selectedBarangay={selectedBarangay}
                onSelectBarangay={setSelectedBarangayName}
              />
            </section>
            <div className="mobile-only-section">
              <EmergencyChecklist
                items={checklistItems}
                checkedItems={checkedItems}
                onToggleItem={toggleChecklistItem}
              />
            </div>
          </>
        ) : null}

        {activeView === 'prepare' ? (
          <section className="prepare-grid">
            <EmergencyChecklist
              items={checklistItems}
              checkedItems={checkedItems}
              onToggleItem={toggleChecklistItem}
            />
            <BarangayRiskPanel
              barangays={barangays}
              selectedBarangay={selectedBarangay}
              onSelectBarangay={setSelectedBarangayName}
            />
          </section>
        ) : null}

        {activeView === 'report' ? (
          <section className="report-grid">
            <ReportIssuePanel
              barangays={barangays}
              reportType={reportType}
              reportArea={reportArea}
              reportDescription={reportDescription}
              onSelectType={setReportType}
              onSelectArea={setReportArea}
              onChangeDescription={setReportDescription}
              onSubmit={submitReport}
              message={reportMessage}
              error={reportError}
              isSubmitting={isSubmittingReport}
            />
            <RecentReportsPanel reports={reports} />
          </section>
        ) : null}

        {activeView === 'map' ? (
          <Suspense fallback={<div className="panel map-loading">Loading Baguio risk map</div>}>
            <RiskMap barangays={barangays} reports={reports} />
          </Suspense>
        ) : null}

        {activeView === 'admin' ? (
          <section className="view-grid narrow-view">
            <AdminReviewPanel
              reports={reports}
              adminAccessLabel={adminAccess.label}
              canManageReports={adminAccess.canManageReports}
              onUpdateStatus={updateReportStatus}
            />
          </section>
        ) : null}
      </section>
    </main>
  )
}

export default App
