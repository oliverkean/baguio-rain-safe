import { LogIn, LogOut, ShieldCheck } from 'lucide-react'
import type { FormEvent } from 'react'

type AdminAccessPanelProps = {
  signedIn: boolean
  canManageReports: boolean
  email: string
  password: string
  message: string
  isBusy: boolean
  onChangeEmail: (email: string) => void
  onChangePassword: (password: string) => void
  onSignIn: (event: FormEvent<HTMLFormElement>) => void
  onSignOut: () => void
}

export function AdminAccessPanel({
  signedIn,
  canManageReports,
  email,
  password,
  message,
  isBusy,
  onChangeEmail,
  onChangePassword,
  onSignIn,
  onSignOut,
}: AdminAccessPanelProps) {
  return (
    <article className="panel admin-access-panel">
      <div className="section-heading compact">
        <div>
          <h2>Admin Access</h2>
          <p>{message}</p>
        </div>
        <div className={canManageReports ? 'status status-verified' : 'status status-pending'}>
          <ShieldCheck size={16} aria-hidden="true" />
          {canManageReports ? 'Verified' : 'Locked'}
        </div>
      </div>

      {signedIn ? (
        <button className="secondary-button" type="button" onClick={onSignOut} disabled={isBusy}>
          <LogOut size={17} aria-hidden="true" />
          Sign out
        </button>
      ) : (
        <form className="admin-auth-form" onSubmit={onSignIn}>
          <label>
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => onChangeEmail(event.target.value)}
              placeholder="Email address"
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => onChangePassword(event.target.value)}
              placeholder="Enter password"
            />
          </label>
          <button className="submit-button" type="submit" disabled={isBusy}>
            <LogIn size={17} aria-hidden="true" />
            {isBusy ? 'Checking access' : 'Sign in'}
          </button>
        </form>
      )}
    </article>
  )
}
