import { useCallback, useEffect, useState } from 'react'
import { checkDbHealth, checkRootHealth } from './api/client'
import { Header } from './components/Header'
import { PredictPanel } from './components/PredictPanel'
import { RecentModelsPanel } from './components/RecentModelsPanel'
import { UploadPanel } from './components/UploadPanel'

const STORAGE_KEY = 'model_server_recent_uploads_v1'

function loadStoredModels() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const [health, setHealth] = useState({ api: 'checking', db: 'checking', error: '' })
  const [checkingHealth, setCheckingHealth] = useState(false)
  const [recentModels, setRecentModels] = useState(loadStoredModels)
  const [selectedForPredict, setSelectedForPredict] = useState(null)

  const refreshHealth = useCallback(async () => {
    setCheckingHealth(true)
    setHealth((prev) => ({ ...prev, api: 'checking', db: 'checking', error: '' }))

    const [rootRes, dbRes] = await Promise.allSettled([checkRootHealth(), checkDbHealth()])

    const apiOk = rootRes.status === 'fulfilled'
    const dbOk = dbRes.status === 'fulfilled' && dbRes.value?.status === 'connected'
    const errorMsg =
      dbRes.status === 'rejected'
        ? dbRes.reason?.message
        : rootRes.status === 'rejected'
          ? rootRes.reason?.message
          : ''

    setHealth({
      api: apiOk ? 'ok' : 'error',
      db: dbOk ? 'connected' : 'error',
      error: errorMsg || '',
    })
    setCheckingHealth(false)
  }, [])

  useEffect(() => {
    refreshHealth()
  }, [refreshHealth])

  function handleModelUploaded(entry) {
    setRecentModels((prev) => {
      const deactivatedSameName = prev.map((item) =>
        item.name === entry.name ? { ...item, active: false } : item
      )
      const filtered = deactivatedSameName.filter(
        (item) => !(item.name === entry.name && item.version === entry.version)
      )
      const next = [entry, ...filtered].slice(0, 20)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage quota errors
      }
      return next
    })
  }

  function handleClearHistory() {
    setRecentModels([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  function handleSelectForPredict(name, version) {
    setSelectedForPredict({ name, version, ts: Date.now() })
  }

  return (
    <div className="app-shell">
      <Header
        health={health}
        checkingHealth={checkingHealth}
        onRefreshHealth={refreshHealth}
      />

      <main className="main-grid">
        <UploadPanel
          onUploaded={handleModelUploaded}
          onSelectForPredict={handleSelectForPredict}
        />
        <PredictPanel selectedModel={selectedForPredict} knownModels={recentModels} />
      </main>

      <RecentModelsPanel
        models={recentModels}
        onSelectModel={handleSelectForPredict}
        onClear={handleClearHistory}
      />
    </div>
  )
}
