import { useEffect, useState } from 'react'
import { AlertCircle, Check, Copy, Play, Sparkles } from 'lucide-react'
import { MODEL_NAME_PATTERN, predictModel } from '../api/client'
import { StatusBadge } from './StatusBadge'

const SAMPLE_TEXT_LINES = [
  'Congratulations! You won a free $1000 gift card, click here to claim now.',
  'Hey, are we still meeting at 4pm to review the FastAPI PR?',
].join('\n')

const SAMPLE_TABULAR_JSON = JSON.stringify([[5.1, 3.5, 1.4, 0.2]], null, 2)

export function PredictPanel({ selectedModel, knownModels }) {
  const [modelName, setModelName] = useState(selectedModel?.name || 'spamclassifier')
  const [version, setVersion] = useState(
    selectedModel?.version ? String(selectedModel.version) : ''
  )
  const [inputMode, setInputMode] = useState('lines')
  const [rawInput, setRawInput] = useState(SAMPLE_TEXT_LINES)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!selectedModel?.name) return
    setModelName(selectedModel.name)
    setVersion(selectedModel.version ? String(selectedModel.version) : '')
  }, [selectedModel])

  function switchMode(nextMode) {
    setInputMode(nextMode)
    setError('')
    if (nextMode === 'lines' && rawInput.trim().startsWith('[')) {
      setRawInput(SAMPLE_TEXT_LINES)
    } else if (nextMode === 'json' && !rawInput.trim().startsWith('[')) {
      setRawInput(SAMPLE_TABULAR_JSON)
    }
  }

  function parseInputPayload() {
    if (inputMode === 'lines') {
      const lines = rawInput
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
      if (lines.length === 0) {
        throw new Error('Enter at least one non-empty input line.')
      }
      return lines
    }

    let parsed
    try {
      parsed = JSON.parse(rawInput)
    } catch {
      throw new Error('Input payload must be valid JSON.')
    }
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('JSON payload must be a non-empty array matching input_data.')
    }
    return parsed
  }

  async function handlePredict(event) {
    event.preventDefault()
    setError('')
    setResult(null)

    const trimmedName = modelName.trim()
    if (!MODEL_NAME_PATTERN.test(trimmedName)) {
      setError('Model name must match ^[a-z0-9][a-z0-9-]{1,48}$.')
      return
    }

    let inputData
    try {
      inputData = parseInputPayload()
    } catch (err) {
      setError(err.message)
      return
    }

    setLoading(true)
    const startedAt = performance.now()
    try {
      const response = await predictModel({
        modelName: trimmedName,
        version,
        inputData,
      })
      const latencyMs = Math.round(performance.now() - startedAt)
      setResult({ ...response, latencyMs })
    } catch (err) {
      setError(err.message || 'Prediction request failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const quickChips = Array.from(
    new Set(['spamclassifier', 'pappu', ...knownModels.map((m) => m.name)])
  )

  return (
    <section className="card" aria-labelledby="predict-heading">
      <div className="card-header">
        <div className="card-title-row">
          <div className="card-icon" aria-hidden="true">
            <Sparkles size={17} />
          </div>
          <div>
            <h2 id="predict-heading" className="card-title">
              Prediction Playground
            </h2>
            <p className="card-desc">
              POST /predict/&#123;model_name&#125; — sends JSON &#123; input_data: [...] &#125;
            </p>
          </div>
        </div>
      </div>

      <form className="form-stack" onSubmit={handlePredict} noValidate>
        <div className="chip-row" aria-label="Quick model suggestions">
          {quickChips.map((chipName) => (
            <button
              key={chipName}
              type="button"
              className="chip mono"
              onClick={() => {
                setModelName(chipName)
                setVersion('')
              }}
            >
              {chipName}
            </button>
          ))}
        </div>

        <div className="form-row-2">
          <div className="field">
            <label className="field-label" htmlFor="predict-model-name">
              <span>Model Name</span>
            </label>
            <input
              id="predict-model-name"
              type="text"
              className="input mono"
              placeholder="spamclassifier"
              value={modelName}
              onChange={(e) => setModelName(e.target.value.toLowerCase())}
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="predict-version">
              <span>Version</span>
              <span className="field-hint">optional</span>
            </label>
            <input
              id="predict-version"
              type="number"
              min="1"
              step="1"
              className="input mono"
              placeholder="Active"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <div className="field-label">
            <label htmlFor="predict-input">Input Payload</label>
            <div className="segmented" role="group" aria-label="Input format">
              <button
                type="button"
                className={`segmented-btn ${inputMode === 'lines' ? 'segmented-btn--active' : ''}`}
                onClick={() => switchMode('lines')}
              >
                Text Lines
              </button>
              <button
                type="button"
                className={`segmented-btn ${inputMode === 'json' ? 'segmented-btn--active' : ''}`}
                onClick={() => switchMode('json')}
              >
                JSON Array
              </button>
            </div>
          </div>

          <textarea
            id="predict-input"
            className="textarea"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={
              inputMode === 'lines'
                ? 'One text sample per line…'
                : '[[5.1, 3.5, 1.4, 0.2]]'
            }
          />
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          <Play size={16} aria-hidden="true" />
          <span>{loading ? 'Running Inference…' : 'Run Prediction'}</span>
        </button>
      </form>

      {result && (
        <div className="result-box" aria-live="polite">
          <div className="result-header">
            <div className="chip-row">
              <StatusBadge variant="ok" label={`${result.model} v${result.version}`} />
              <StatusBadge variant="neutral" label={`${result.latencyMs} ms`} />
            </div>
            <button type="button" className="btn btn--sm" onClick={handleCopy}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>

          {Array.isArray(result.prediction) && (
            <div className="prediction-list">
              {result.prediction.map((item, idx) => (
                <div key={idx} className="prediction-pill">
                  <span className="prediction-index">#{idx + 1}</span>
                  <strong className="mono">{JSON.stringify(item)}</strong>
                </div>
              ))}
            </div>
          )}

          <pre className="result-pre">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </section>
  )
}
