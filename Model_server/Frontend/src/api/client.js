const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export const MODEL_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{1,48}$/

async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }
  const text = await response.text()
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function extractErrorMessage(payload, status) {
  if (!payload) return `Request failed with status ${status}`
  if (typeof payload === 'string') return payload
  if (Array.isArray(payload.detail)) {
    return payload.detail
      .map((item) => {
        const loc = Array.isArray(item.loc) ? item.loc.join('.') : ''
        return loc ? `${loc}: ${item.msg}` : item.msg
      })
      .join('; ')
  }
  if (typeof payload.detail === 'string') return payload.detail
  if (typeof payload.error === 'string') return payload.error
  return `Request failed with status ${status}`
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
  })
  const data = await parseResponseBody(response)
  if (!response.ok) {
    throw new Error(extractErrorMessage(data, response.status))
  }
  return data
}

export function checkRootHealth() {
  return request('/')
}

export function checkDbHealth() {
  return request('/health/db')
}

export function uploadModelVersion({ name, inputType, modelFile, codeFile }) {
  const formData = new FormData()
  formData.append('input_type', inputType)
  formData.append('file', modelFile)
  if (codeFile) {
    formData.append('code', codeFile)
  }

  return request(`/upload/${encodeURIComponent(name)}/versions`, {
    method: 'POST',
    body: formData,
  })
}

export function predictModel({ modelName, version, inputData }) {
  const query =
    version !== undefined && version !== null && String(version).trim() !== ''
      ? `?version=${encodeURIComponent(String(version).trim())}`
      : ''

  return request(`/predict/${encodeURIComponent(modelName)}${query}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input_data: inputData }),
  })
}

export function getGoogleAuthUrl() {
  return `${API_BASE}/auth/google`
}

export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
