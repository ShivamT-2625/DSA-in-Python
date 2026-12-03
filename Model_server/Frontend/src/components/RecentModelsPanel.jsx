import { Layers, Trash2 } from 'lucide-react'
import { formatBytes } from '../api/client'
import { StatusBadge } from './StatusBadge'

export function RecentModelsPanel({ models, onSelectModel, onClear }) {
  return (
    <section className="card" aria-labelledby="registry-heading">
      <div className="card-header">
        <div className="card-title-row">
          <div className="card-icon" aria-hidden="true">
            <Layers size={17} />
          </div>
          <div>
            <h2 id="registry-heading" className="card-title">
              Recent Uploads (Local Browser History)
            </h2>
            <p className="card-desc">
              Models uploaded from this console are remembered locally for quick re-testing
            </p>
          </div>
        </div>

        {models.length > 0 && (
          <button type="button" className="btn btn--sm btn--ghost" onClick={onClear}>
            <Trash2 size={14} aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {models.length === 0 ? (
        <div className="empty-state">
          No models uploaded in this browser yet. Upload an artifact above or test an existing
          backend model like <span className="mono">spamclassifier</span> in the playground.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="registry-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Version</th>
                <th>Framework</th>
                <th>Input</th>
                <th>Size</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {models.map((item) => (
                <tr key={`${item.name}-${item.version}`}>
                  <td className="mono">{item.name}</td>
                  <td className="mono">v{item.version}</td>
                  <td>{item.framework}</td>
                  <td>{item.input_type || '—'}</td>
                  <td>{formatBytes(item.size_bytes)}</td>
                  <td>
                    <StatusBadge
                      variant={item.active ? 'ok' : 'neutral'}
                      label={item.active ? 'active' : 'inactive'}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => onSelectModel(item.name, item.version)}
                    >
                      Predict
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
