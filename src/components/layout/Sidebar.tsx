import {
  ClipboardCheck,
  CloudRain,
  FileWarning,
  Landmark,
  MapPinned,
  ShieldAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { AppView } from '../../domain/navigation'

type NavItem = {
  label: string
  view: AppView
  icon: LucideIcon
}

const publicNavItems: NavItem[] = [
  { label: 'Today', view: 'today', icon: ShieldAlert },
  { label: 'Prepare', view: 'prepare', icon: ClipboardCheck },
  { label: 'Report', view: 'report', icon: FileWarning },
  { label: 'Map', view: 'map', icon: MapPinned },
]

const adminNavItem: NavItem = { label: 'Admin', view: 'admin', icon: Landmark }

type AppNavigationProps = {
  activeView: AppView
  canManageReports: boolean
  onSelectView: (view: AppView) => void
}

export function Sidebar({ activeView, canManageReports, onSelectView }: AppNavigationProps) {
  const navItems = canManageReports ? [...publicNavItems, adminNavItem] : publicNavItems

  return (
    <>
      <header className="app-header">
        <button
          className="brand-button"
          type="button"
          onClick={() => onSelectView('today')}
          aria-label="Open Today view"
        >
          <span className="brand-mark">
            <CloudRain size={22} aria-hidden="true" />
          </span>
          <span>
            <strong>Baguio RainSafe</strong>
            <small>Rain and road readiness</small>
          </span>
        </button>

        <nav className="desktop-tabs" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <button
                className={activeView === item.view ? 'active' : ''}
                type="button"
                onClick={() => onSelectView(item.view)}
                key={item.label}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <nav className="mobile-tabs" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              className={activeView === item.view ? 'active' : ''}
              type="button"
              onClick={() => onSelectView(item.view)}
              key={item.label}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
