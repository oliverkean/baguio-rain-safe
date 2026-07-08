import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { AdminAccessPanel } from './components/admin/AdminAccessPanel'
import { ActionPlanPanel } from './components/advisories/ActionPlanPanel'
import { AdvisoryPanel } from './components/advisories/AdvisoryPanel'
import { BarangayRiskPanel } from './components/barangay/BarangayRiskPanel'
import { SummaryGrid } from './components/dashboard/SummaryGrid'
import { EmergencyChecklist } from './components/checklist/EmergencyChecklist'
import { EmergencyActionsPanel } from './components/emergency/EmergencyActionsPanel'
import { Sidebar } from './components/layout/Sidebar'
import { LocationPanel } from './components/location/LocationPanel'
import { AdminReviewPanel } from './components/reports/AdminReviewPanel'
import { RecentReportsPanel } from './components/reports/RecentReportsPanel'
import { ReportIssuePanel } from './components/reports/ReportIssuePanel'
import { riskClass } from './components/ui/status'
import { advisories } from './data/advisories'
import { barangays } from './data/baguio'
import { checklistItems } from './data/checklist'
import { emergencyContacts } from './data/emergencyContacts'
import { initialReports } from './data/reports'
import { findNearestBarangay } from './domain/geo'
import type { AppView } from './domain/navigation'
import { getActionRecommendations } from './domain/recommendations'
import {
  removeReport,
  sortReportsNewestFirst,
  upsertReport,
  validateReportDraft,
  validateReportEvidence,
} from './domain/reports'
import { calculateWeatherRisk, combineRisk } from './domain/risk'
import type { Coordinates, IssueReport, ReportStatus, ReportType, WeatherPoint } from './domain/types'
import { getAdminAccess, signInAdmin, signOutAdmin } from './services/auth'
import type { AdminAccess } from './services/auth'
import {
  createIssueReport,
  loadIssueReports,
  subscribeToIssueReports,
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
  label: 'Restricted review workspace.',
}

const selectedBarangayStorageKey = 'rainsafe.selectedBarangay'
const checklistStorageKey = 'rainsafe.checklist'
const defaultCheckedItems: Record<string, boolean> = {
  umbrella: true,
  powerbank: false,
  water: true,
  documents: false,
  contacts: true,
}

function readStoredBarangay() {
  const stored = localStorage.getItem(selectedBarangayStorageKey)

  return barangays.some((item) => item.name === stored) ? stored ?? barangays[0].name : barangays[0].name
}

function readStoredChecklist() {
  const stored = localStorage.getItem(checklistStorageKey)

  if (!stored) return defaultCheckedItems

  try {
    return { ...defaultCheckedItems, ...JSON.parse(stored) }
  } catch {
    return defaultCheckedItems
  }
}

function readOnlineStatus() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

function readInitialView(): AppView {
  return window.location.hash === '#admin' ? 'admin' : 'today'
}

function updateViewHash(view: AppView) {
  if (view === 'admin') {
    window.history.replaceState(null, '', '#admin')
    return
  }

  if (window.location.hash === '#admin') {
    window.history.replaceState(null, '', window.location.pathname)
  }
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
  const [activeView, setActiveView] = useState<AppView>(readInitialView)
  const [selectedBarangayName, setSelectedBarangayName] = useState(readStoredBarangay)
  const [forecast, setForecast] = useState<WeatherPoint[]>(fallbackForecast)
  const [weatherSource, setWeatherSource] = useState('Open-Meteo estimate')
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(readStoredChecklist)
  const [reports, setReports] = useState<IssueReport[]>(initialReports)
  const [reportSource, setReportSource] = useState<'supabase' | 'local'>('local')
  const [reportMessage, setReportMessage] = useState('Submitted reports are shown for review.')
  const [realtimeMessage, setRealtimeMessage] = useState('Live report updates are preparing.')
  const [reportError, setReportError] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)
  const [reportType, setReportType] = useState<ReportType>('flooding')
  const [reportArea, setReportArea] = useState(barangays[0].name)
  const [reportDescription, setReportDescription] = useState('')
  const [reportEvidence, setReportEvidence] = useState<File | null>(null)
  const [evidenceMessage, setEvidenceMessage] = useState(
    'Optional photo evidence can help admins verify reports.',
  )
  const [evidenceInputKey, setEvidenceInputKey] = useState(0)
  const [adminAccess, setAdminAccess] = useState<AdminAccess>(defaultAdminAccess)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [isAuthBusy, setIsAuthBusy] = useState(false)
  const [locationMessage, setLocationMessage] = useState('Selected manually. Use location for nearby risk.')
  const [lastKnownCoordinates, setLastKnownCoordinates] = useState<Coordinates | null>(null)
  const [quickActionMessage, setQuickActionMessage] = useState('Share your area when asking for help.')
  const [isOnline, setIsOnline] = useState(readOnlineStatus)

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
          setWeatherSource('Open-Meteo estimate')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function syncHashView() {
      setActiveView(window.location.hash === '#admin' ? 'admin' : 'today')
    }

    window.addEventListener('hashchange', syncHashView)

    return () => {
      window.removeEventListener('hashchange', syncHashView)
    }
  }, [])

  useEffect(() => {
    const unsubscribe = subscribeToIssueReports(
      (change) => {
        setReportSource('supabase')
        setReports((current) =>
          change.type === 'upsert'
            ? upsertReport(current, change.report)
            : removeReport(current, change.reportId),
        )
      },
      (status, message) => {
        if (status === 'connected') {
          setRealtimeMessage('Live report updates are connected.')
          return
        }

        if (status === 'unavailable') {
          setRealtimeMessage('Live report updates are not active.')
          return
        }

        setRealtimeMessage(message ?? 'Live report updates are not active.')
      },
    )

    return unsubscribe
  }, [])

  useEffect(() => {
    localStorage.setItem(selectedBarangayStorageKey, selectedBarangayName)
  }, [selectedBarangayName])

  useEffect(() => {
    localStorage.setItem(checklistStorageKey, JSON.stringify(checkedItems))
  }, [checkedItems])

  useEffect(() => {
    function syncOnlineStatus() {
      setIsOnline(navigator.onLine)
    }

    window.addEventListener('online', syncOnlineStatus)
    window.addEventListener('offline', syncOnlineStatus)

    return () => {
      window.removeEventListener('online', syncOnlineStatus)
      window.removeEventListener('offline', syncOnlineStatus)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.all([loadIssueReports(), getAdminAccess()])
      .then(([reportResult, access]) => {
        if (cancelled) return

        setReports(sortReportsNewestFirst(reportResult.reports))
        setReportSource(reportResult.source)
        setReportMessage(
          reportResult.source === 'supabase'
            ? 'Reports are synced for review.'
            : 'Submitted reports are shown for review.',
        )
        setAdminAccess(access)
      })
      .catch((error: Error) => {
        if (cancelled) return

        setReports(initialReports)
        setReportSource('local')
        setReportMessage('Submitted reports are shown for review.')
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
  const actionRecommendations = useMemo(
    () => getActionRecommendations(overallRisk, selectedBarangay, forecast),
    [forecast, overallRisk, selectedBarangay],
  )
  const activeContent = viewContent[activeView]

  function toggleChecklistItem(itemId: string, checked: boolean) {
    setCheckedItems((current) => ({
      ...current,
      [itemId]: checked,
    }))
  }

  function selectEvidence(file: File | null) {
    const validation = validateReportEvidence(file)

    setReportEvidence(validation.valid ? file : null)
    setEvidenceMessage(validation.message)

    if (!file || !validation.valid) {
      setEvidenceInputKey((current) => current + 1)
    }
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

    const evidenceValidation = validateReportEvidence(reportEvidence)

    if (!evidenceValidation.valid) {
      setReportError(evidenceValidation.message)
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
          evidenceFile: reportEvidence,
        },
        nextId,
      )

      setReports((current) => upsertReport(current, newReport))
      setReportDescription('')
      setReportEvidence(null)
      setEvidenceMessage('Optional photo evidence can help admins verify reports.')
      setEvidenceInputKey((current) => current + 1)
      setReportMessage(
        reportSource === 'supabase'
          ? 'Report submitted for review.'
          : 'Report added for review.',
      )
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Report submission failed.')
    } finally {
      setIsSubmittingReport(false)
    }
  }

  async function submitAdminSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsAuthBusy(true)

    try {
      const access = await signInAdmin({
        email: adminEmail.trim(),
        password: adminPassword,
      })

      setAdminAccess(access)
      setAdminPassword('')
    } finally {
      setIsAuthBusy(false)
    }
  }

  async function submitAdminSignOut() {
    setIsAuthBusy(true)

    try {
      const access = await signOutAdmin()

      setAdminAccess(access)
      setAdminEmail('')
      setAdminPassword('')
    } finally {
      setIsAuthBusy(false)
    }
  }

  function selectView(view: AppView) {
    updateViewHash(view)
    setActiveView(view)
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

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Location is not available in this browser.')
      return
    }

    setLocationMessage('Checking nearby barangay.')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates: Coordinates = [position.coords.latitude, position.coords.longitude]
        const nearest = findNearestBarangay(coordinates, barangays)

        setLastKnownCoordinates(coordinates)
        setSelectedBarangayName(nearest.name)
        setReportArea(nearest.name)
        setLocationMessage(`Nearest configured barangay is ${nearest.name}.`)
      },
      () => {
        setLocationMessage('Location permission was not granted. Barangay stays manual.')
      },
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }

  async function shareLocation() {
    const message = lastKnownCoordinates
      ? `I am near ${selectedBarangay.name}. Coordinates: ${lastKnownCoordinates[0].toFixed(5)}, ${lastKnownCoordinates[1].toFixed(5)}.`
      : `I am in ${selectedBarangay.name}. Please check on me.`

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Baguio RainSafe location', text: message })
        setQuickActionMessage('Location message shared.')
        return
      }

      await navigator.clipboard?.writeText(message)
      setQuickActionMessage('Location message copied.')
    } catch {
      setQuickActionMessage('Location sharing was cancelled or unavailable.')
    }
  }

  return (
    <main className="app-shell">
      <Sidebar
        activeView={activeView}
        showAdmin={adminAccess.signedIn}
        onSelectView={selectView}
      />

      <section className="workspace">
        <header className="topbar">
          <div>
            <h1>{activeContent.title}</h1>
            <p>{activeContent.description}</p>
            {!isOnline ? (
              <span className="offline-status">
                Offline mode. Showing last available dashboard data.
              </span>
            ) : null}
          </div>
          <div className={riskClass(overallRisk)}>
            <span>{overallRisk}</span>
            <small>overall risk</small>
          </div>
        </header>

        {activeView === 'today' ? (
          <>
            <LocationPanel
              selectedBarangay={selectedBarangay}
              locationMessage={locationMessage}
              onUseCurrentLocation={useCurrentLocation}
            />
            <ActionPlanPanel actions={actionRecommendations} />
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
            <AdvisoryPanel advisories={advisories} />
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
            <EmergencyActionsPanel
              contacts={emergencyContacts}
              selectedArea={selectedBarangay.name}
              message={quickActionMessage}
              onShareLocation={shareLocation}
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
              evidenceName={reportEvidence?.name ?? ''}
              evidenceMessage={evidenceMessage}
              evidenceInputKey={evidenceInputKey}
              onSelectType={setReportType}
              onSelectArea={setReportArea}
              onChangeDescription={setReportDescription}
              onSelectEvidence={selectEvidence}
              onSubmit={submitReport}
              message={reportMessage}
              error={reportError}
              isSubmitting={isSubmittingReport}
            />
            <RecentReportsPanel reports={reports} realtimeMessage={realtimeMessage} />
          </section>
        ) : null}

        {activeView === 'map' ? (
          <Suspense fallback={<div className="panel map-loading">Loading Baguio risk map</div>}>
            <RiskMap barangays={barangays} reports={reports} />
          </Suspense>
        ) : null}

        {activeView === 'admin' ? (
          <section className="admin-grid">
            <AdminAccessPanel
              signedIn={adminAccess.signedIn}
              canManageReports={adminAccess.canManageReports}
              email={adminEmail}
              password={adminPassword}
              message={adminAccess.label}
              isBusy={isAuthBusy}
              onChangeEmail={setAdminEmail}
              onChangePassword={setAdminPassword}
              onSignIn={submitAdminSignIn}
              onSignOut={submitAdminSignOut}
            />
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
