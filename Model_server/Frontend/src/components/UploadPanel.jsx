import { useState } from 'react'
import { AlertCircle, ArrowRight, CheckCircle2, FileCode2, FileUp, Upload } from 'lucide-react'
import { MODEL_NAME_PATTERN, formatBytes, uploadModelVersion } from '../api/client'
import { StatusBadge } from './StatusBadge'

const ACCEPTED_MODEL_EXTS = ['.joblib', '.pkl', '.onnx']

function hasAllowedExtension(filename, allowed) {
  const lower = filename.toLowerCase()
  return allowed.some((ext) => lower.endsWith(ext))
}

export function UploadPanel({ onUploaded, onSelectForPredict }) {
  const [name, setName] = useState('')
  const [inputType, setInputType] = useState('text')
  const [modelFile, setModelFile] = useState(null)
  const [codeFile, setCodeFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)

  const trimmedName = name.trim()
  const isNameValid = MODEL_NAME_PATTERN.test(trimmedName)

  function handleModelSelection(file) {
    if (!file) return
    if (!hasAllowedExtension(file.name, ACCEPTED_MODEL_EXTS)) {
      setError('Model artifact must be a .joblib, .pkl, or .onnx file.')
      return
    }
    setError('')
    setModelFile(file)
  }

  function handleCodeSelection(file) {
    if (!file) return
    if (!hasAllowedExtension(file.name, ['.py'])) {
      setError('Preprocessing helper must be a .py file.')
      return
    }
    setError('')
    setCodeFile(file)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setReceipt(null)

    if (!isNameValid) {
      setError(
        'Model name must be 2–49 characters, lowercase letters/numbers/hyphens, starting with a letter or digit.'
      )
      return
    }

    if (!modelFile) {
      setError('Please select a model artifact (.joblib, .pkl, or .onnx).')
      return
    }

    setSubmitting(true)
    try {
      const result = await uploadModelVersion({
        name: trimmedName,
        inputType,
        modelFile,
        codeFile,
      })
      const enriched = { ...result, input_type: inputType }
      setReceipt(enriched)
      onUploaded?.(enriched)
    } catch (err) {
      setError(err.message || 'Failed to upload model version.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="card" aria-labelledby="upload-heading">
      <div className="card-header">
        <div className="card-title-row">
          <div className="card-icon" aria-hidden="true">
            <Upload size={17} />
          </div>
          <div>
            <h2 id="upload-heading" className="card-title">
              Upload Model Version
            </h2>
            <p className="card-desc">
              POST /upload/&#123;name&#125;/versions — activates the newest version automatically
            </p>
          </div>
        </div>
      </div>

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-row-2">
          <div className="field">
            <label className="field-label" htmlFor="upload-model-name">
              <span>Model Name</span>
              <span className="field-hint">a-z, 0-9, -</span>
            </label>
            <input
              id="upload-model-name"
              type="text"
              className="input mono"
              placeholder="e.g. spamclassifier"
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase())}
              autoComplete="off"
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="upload-input-type">
              <span>Input Type</span>
            </label>
            <select
              id="upload-input-type"
              className="select"
              value={inputType}
              onChange={(e) => setInputType(e.target.value)}
            >
              <option value="text">text</option>
              <option value="tabular">tabular</option>
            </select>
          </div>
        </div>

        <div className="field">
          <span className="field-label">
            <span>Model Artifact</span>
            <span className="field-hint">.joblib, .pkl, .onnx</span>
          </span>
          <label
            className={`dropzone ${dragActive ? 'dropzone--active' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragActive(false)
              handleModelSelection(e.dataTransfer.files?.[0])
            }}
          >
            <input
              type="file"
              accept=".joblib,.pkl,.onnx"
              onChange={(e) => handleModelSelection(e.target.files?.[0])}
              aria-label="Upload model artifact"
            />
            <div className="dropzone-info">
              <FileUp size={18} aria-hidden="true" />
              <div className="dropzone-text">
                <p className="dropzone-title">
                  {modelFile ? modelFile.name : 'Choose or drop model artifact'}
                </p>
                <p className="dropzone-meta">
                  {modelFile
                    ? formatBytes(modelFile.size)
                    : 'Supports scikit-learn (.joblib, .pkl) or ONNX (.onnx)'}
                </p>
              </div>
            </div>
            {modelFile && (
              <button
                type="button"
                className="btn btn--sm btn--ghost"
                onClick={(e) => {
                  e.preventDefault()
                  setModelFile(null)
                }}
              >
                Clear
              </button>
            )}
          </label>
        </div>

        <div className="field">
          <span className="field-label">
            <span>Preprocessing Script (optional)</span>
            <span className="field-hint">preprocess.py</span>
          </span>
          <label className="dropzone">
            <input
              type="file"
              accept=".py"
              onChange={(e) => handleCodeSelection(e.target.files?.[0])}
              aria-label="Upload optional preprocessing Python script"
            />
            <div className="dropzone-info">
              <FileCode2 size={18} aria-hidden="true" />
              <div className="dropzone-text">
                <p className="dropzone-title">
                  {codeFile ? codeFile.name : 'Attach optional preprocess.py'}
                </p>
                <p className="dropzone-meta">
                  {codeFile
                    ? formatBytes(codeFile.size)
                    : 'Must expose a preprocess(inputs) function'}
                </p>
              </div>
            </div>
            {codeFile && (
              <button
                type="button"
                className="btn btn--sm btn--ghost"
                onClick={(e) => {
                  e.preventDefault()
                  setCodeFile(null)
                }}
              >
                Clear
              </button>
            )}
          </label>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <Upload size={16} aria-hidden="true" />
          <span>{submitting ? 'Uploading Artifact…' : 'Upload & Activate Version'}</span>
        </button>
      </form>

      {receipt && (
        <div className="result-box" aria-live="polite">
          <div className="result-header">
            <div className="chip-row">
              <StatusBadge variant="ok" label={`v${receipt.version} active`} />
              <StatusBadge variant="neutral" label={receipt.framework} />
              <StatusBadge variant="neutral" label={formatBytes(receipt.size_bytes)} />
            </div>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => onSelectForPredict?.(receipt.name, receipt.version)}
            >
              <span>Test in Predictor</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="alert alert--success">
            <CheckCircle2 size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Registered <strong className="mono">{receipt.name}</strong> version{' '}
              <strong>v{receipt.version}</strong>
              {receipt.helper_function ? ' with custom preprocess.py.' : '.'}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
