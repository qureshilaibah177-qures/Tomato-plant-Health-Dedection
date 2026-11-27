import { useCallback, useEffect, useRef, useState } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  ImagePlus,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Loader2,
} from 'lucide-react'
import { predictTomatoLeaf } from '../services/api'
import { findDiseaseByClassName } from '../data/diseases'

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_MB = 10
const EASE_APPLE = [0.22, 1, 0.36, 1]

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function DiagnosePage() {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileSelection = useCallback(
    (file) => {
      if (!file) return

      setError(null)
      setResult(null)

      if (!ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
        setError('Please choose a JPG, PNG, or WEBP photo.')
        return
      }

      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`Photo exceeds the ${MAX_MB} MB size limit.`)
        return
      }

      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    },
    [previewUrl]
  )

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    handleFileSelection(file)
  }

  const handleAnalyze = async () => {
    if (!selectedFile) return

    setIsLoading(true)
    setError(null)

    try {
      const prediction = await predictTomatoLeaf(selectedFile)
      setResult(prediction)
    } catch (err) {
      setError(err.message || 'Could not complete the check. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const matchedDisease = result
    ? findDiseaseByClassName(result.predicted_class)
    : null
  const isHealthy =
    result?.is_healthy ?? result?.predicted_class === 'Tomato___healthy'

  return (
    <div className="container page">
      <section className="hero">
        <p className="eyebrow">Tomato Leaf Inspection</p>
        <h1>Check plant health from a single photo.</h1>
        <p className="hero-subtitle">
          Upload a clear leaf image to screen across ten common tomato
          conditions and view practical care guidance.
        </p>
      </section>

      <div className="workspace-grid">
        {/* Photo Input Panel */}
        <section className="surface upload-panel">
          <div className="panel-top">
            <h2>Leaf photo</h2>
            {selectedFile && (
              <button
                type="button"
                className="text-action"
                onClick={handleReset}
                disabled={isLoading}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
          />

          {!previewUrl ? (
            <div
              role="button"
              tabIndex={0}
              className={`dropzone ${isDragging ? 'dragging' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  fileInputRef.current?.click()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="dropzone-glyph">
                <ImagePlus size={26} strokeWidth={1.7} />
              </div>
              <p className="dropzone-title">Drop a tomato leaf photo</p>
              <p className="dropzone-subtitle">
                Or browse from your device (JPG, PNG, WEBP up to {MAX_MB} MB)
              </p>
              <span className="pill-secondary">Choose photo</span>
            </div>
          ) : (
            <div className="preview-block">
              <div className="preview-frame">
                <img
                  src={previewUrl}
                  alt="Selected tomato leaf"
                  className={`preview-image ${isLoading ? 'is-processing' : ''}`}
                />
                {isLoading && (
                  <div className="processing-badge">
                    <Loader2 size={15} className="spin" />
                    <span>Evaluating leaf</span>
                  </div>
                )}
              </div>
              <div className="file-caption">
                <span className="file-name">{selectedFile?.name}</span>
                <span className="file-size">
                  {selectedFile ? formatBytes(selectedFile.size) : ''}
                </span>
              </div>
            </div>
          )}

          <div className="action-row">
            <button
              type="button"
              className="pill-primary"
              onClick={handleAnalyze}
              disabled={!selectedFile || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Checking leaf
                </>
              ) : (
                'Run check'
              )}
            </button>

            {previewUrl && (
              <button
                type="button"
                className="pill-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
              >
                Replace photo
              </button>
            )}
          </div>

          {error && (
            <div className="notice notice-error" role="alert">
              <AlertCircle size={17} />
              <p>{error}</p>
            </div>
          )}
        </section>

        {/* Assessment Panel */}
        <section className="surface result-panel">
          <div className="panel-top">
            <h2>Assessment</h2>
            {result && (
              <span
                className={`status-tag ${
                  isHealthy ? 'tag-healthy' : 'tag-attention'
                }`}
              >
                {isHealthy ? (
                  <>
                    <CheckCircle2 size={14} />
                    Healthy
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} />
                    {matchedDisease?.category || 'Condition detected'}
                  </>
                )}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <Motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="idle-state"
              >
                <p className="idle-lead">
                  Select a single well-lit leaf photo and run a check to see
                  confidence scores and care steps here.
                </p>

                <dl className="spec-list">
                  <div className="spec-row">
                    <dt>Capture framing</dt>
                    <dd>Single leaf centered on a plain background</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Supported formats</dt>
                    <dd>JPG, PNG, WEBP up to {MAX_MB} MB</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Model coverage</dt>
                    <dd>9 tomato conditions plus healthy foliage</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Input resolution</dt>
                    <dd>Resized automatically to 224 x 224 RGB</dd>
                  </div>
                </dl>
              </Motion.div>
            ) : (
              <Motion.div
                key={result.predicted_class}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE_APPLE }}
                className="assessment-content"
              >
                <div className="primary-metric">
                  <div>
                    <p className="metric-label">Primary match</p>
                    <h3 className="metric-title">{result.display_name}</h3>
                  </div>
                  <div className="metric-score">
                    <span className="score-number">{result.confidence}%</span>
                    <span className="score-caption">confidence</span>
                  </div>
                </div>

                <div className="meter-track" aria-label="Confidence score">
                  <Motion.div
                    className={`meter-fill ${
                      isHealthy ? 'meter-healthy' : 'meter-attention'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(result.confidence, 100)}%` }}
                    transition={{ duration: 0.55, ease: EASE_APPLE }}
                  />
                </div>

                <div className="detail-group">
                  <h4>Recommended care</h4>
                  <p>{result.recommendation}</p>
                  {matchedDisease && (
                    <p className="secondary-copy">
                      Common signs: {matchedDisease.symptoms}
                    </p>
                  )}
                </div>

                {Array.isArray(result.top_3_predictions) && (
                  <div className="detail-group">
                    <h4>Top matches</h4>
                    <div className="matches-table">
                      {result.top_3_predictions.map((item, idx) => {
                        const label =
                          item.display_name ||
                          item.class_name
                            .replace('Tomato___', '')
                            .replaceAll('_', ' ')
                        return (
                          <div key={item.class_name} className="match-row">
                            <div className="match-head">
                              <span
                                className={
                                  idx === 0 ? 'match-name strong' : 'match-name'
                                }
                              >
                                {label}
                              </span>
                              <span className="match-pct">
                                {item.confidence}%
                              </span>
                            </div>
                            <div className="mini-track">
                              <Motion.div
                                className={`mini-fill ${
                                  idx === 0 ? 'mini-primary' : 'mini-muted'
                                }`}
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.min(item.confidence, 100)}%`,
                                }}
                                transition={{
                                  duration: 0.45,
                                  delay: idx * 0.06,
                                  ease: EASE_APPLE,
                                }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <p className="footnote">
                  Results are based on the ten tomato leaf classes in the
                  trained dataset and should not replace a laboratory diagnosis.
                </p>
              </Motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  )
}
