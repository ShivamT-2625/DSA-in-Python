import { Cpu, Database, LogIn, RefreshCw } from 'lucide-react'
import { getGoogleAuthUrl } from '../api/client'
import { StatusBadge } from './StatusBadge'

export function Header({ health, checkingHealth, onRefreshHealth }) {
  const apiVariant =
    health.api === 'ok' ? 'ok' : health.api === 'checking' ? 'warn' : 'error'
  const dbVariant =
    health.db === 'connected' ? 'ok' : health.db === 'checking' ? 'warn' : 'error'

  const apiLabel =
    health.api === 'ok'
      ? 'API Online'
      : health.api === 'checking'
        ? 'API Checking…'
        : 'API Offline'

  const dbLabel =
    health.db === 'connected'
      ? 'DB Connected'
      : health.db === 'checking'
        ? 'DB Checking…'
        : 'DB Unreachable'

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Cpu size={20} />
        </div>
        <div>
          <h1 className="brand-title">Model Server Console</h1>
          <p className="brand-subtitle">
            Upload versioned artifacts and run live inference
          </p>
        </div>
      </div>

      <div className="topbar-actions">
        <StatusBadge variant={apiVariant} label={apiLabel} />
        <span title={health.error || 'PostgreSQL connection status'}>
          <StatusBadge variant={dbVariant} label={dbLabel} />
        </span>

        <button
          type="button"
          className="btn btn--sm"
          onClick={onRefreshHealth}
          disabled={checkingHealth}
          aria-label="Refresh backend health status"
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>{checkingHealth ? 'Checking…' : 'Refresh'}</span>
        </button>

        <a
          className="btn btn--sm btn--ghost"
          href={getGoogleAuthUrl()}
          title="Redirect to FastAPI Google OAuth endpoint"
        >
          <LogIn size={14} aria-hidden="true" />
          <span>Google OAuth</span>
        </a>
      </div>
    </header>
  )
}
