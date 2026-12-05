
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Fingerprint,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import './RecoverSecret.css'

const API_URL = 'http://127.0.0.1:8000'
const MAX_FILE_SIZE = 10 * 1024 * 1024

export default function RecoverSecret() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recoveredUrl, setRecoveredUrl] = useState('')
  const [recoveredSize, setRecoveredSize] = useState(0)
  const [verifiedHash, setVerifiedHash] = useState('')

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(file)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    return () => {
      if (recoveredUrl) URL.revokeObjectURL(recoveredUrl)
    }
  }, [recoveredUrl])

  function selectFile(event) {
    const selected = event.target.files?.[0]
    event.target.value = ''

    if (!selected) return

    setError('')
    clearRecoveredResult()

    if (!selected.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }

    if (selected.size === 0) {
      setError('The selected image file is empty.')
      return
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError('The image must be 10 MB or smaller.')
      return
    }

    setFile(selected)
  }

  function clearRecoveredResult() {
    setRecoveredUrl('')
    setRecoveredSize(0)
    setVerifiedHash('')
  }

  async function handleRecover(event) {
    event.preventDefault()

    if (!file || loading) return

    setLoading(true)
    setError('')
    clearRecoveredResult()

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_URL}/api/recover`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        let message = `Recovery failed (HTTP ${response.status}).`

        try {
          const body = await response.json()

          if (body.detail) {
            message =
              typeof body.detail === 'string'
                ? body.detail
                : JSON.stringify(body.detail)
          } else if (body.message) {
            message = body.message
          }
        } catch {
          // Keep the HTTP status message if the response is not JSON.
        }

        throw new Error(message)
      }

      const integrityStatus = response.headers.get('X-Integrity-Status')
      const sha256 = response.headers.get('X-Verified-SHA256') || ''
      const contentType = response.headers.get('content-type') || ''

      if (integrityStatus !== 'verified') {
        throw new Error(
          'The server did not confirm image integrity. The recovered image was not accepted.',
        )
      }

      if (!contentType.includes('image/png')) {
        throw new Error(
          'The server did not return a PNG image. Please check the backend response.',
        )
      }

      const blob = await response.blob()

      if (blob.size === 0) {
        throw new Error('The server returned an empty recovered image.')
      }

      const url = URL.createObjectURL(blob)

      setRecoveredSize(blob.size)
      setVerifiedHash(sha256)
      setRecoveredUrl(url)
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot connect to FastAPI. Make sure the backend is running at http://127.0.0.1:8000.'
          : err.message || 'An unexpected recovery error occurred.',
      )
    } finally {
      setLoading(false)
    }
  }

  function clearForm() {
    setFile(null)
    setError('')
    clearRecoveredResult()
  }

  return (
    <div className="recover-page">
      <div className="recover-page-intro">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            SECURE CNN DECODING
          </div>
          <h1>Recover the secret image.</h1>
          <p>
            Verify the stego image against the blockchain registry before
            recovering the hidden image with the trained Experiment 4 CNN.
          </p>
        </div>

        <div className="recover-page-badge">
          <ShieldCheck size={17} />
          <span>Integrity before recovery</span>
        </div>
      </div>

      <div className="recover-security-strip">
        <div className="recover-security-icon">
          <Fingerprint size={21} />
        </div>
        <div>
          <strong>Verification is required before decoding</strong>
          <p>
            The backend checks the uploaded image's SHA-256 hash against the
            blockchain registry. If verification fails, the backend rejects
            the request and blocks CNN decoding.
          </p>
        </div>
      </div>

      <form className="recover-panel" onSubmit={handleRecover}>
        <div className="recover-section-heading">
          <div>
            <h2>Select the stego image</h2>
            <p>Upload the original registered image produced by Hide Image.</p>
          </div>
          <span>1 REQUIRED</span>
        </div>

        {file ? (
          <div className="recover-selected-file">
            {previewUrl && (
              <img src={previewUrl} alt="Selected stego image preview" />
            )}

            <div className="recover-file-details">
              <strong title={file.name}>{file.name}</strong>
              <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
            </div>

            <button
              type="button"
              className="recover-icon-button"
              onClick={() => {
                setFile(null)
                setError('')
                clearRecoveredResult()
              }}
              disabled={loading}
              aria-label="Remove selected image"
              title="Remove image"
            >
              <X size={17} />
            </button>
          </div>
        ) : (
          <label className="recover-dropzone">
            <span className="recover-upload-icon">
              <Upload size={23} />
            </span>
            <strong>Choose a registered stego image</strong>
            <span>PNG, JPG, JPEG or another supported image format</span>
            <span className="recover-browse-button">Browse files</span>
            <input
              type="file"
              accept="image/*"
              onChange={selectFile}
              hidden
            />
          </label>
        )}

        <div className="recover-form-footer">
          <span className="recover-file-limit">
            <ShieldCheck size={15} />
            Maximum 10 MB
          </span>

          <div className="recover-actions">
            <button
              type="button"
              className="recover-secondary-button"
              onClick={clearForm}
              disabled={loading || (!file && !recoveredUrl && !error)}
            >
              Clear
            </button>

            <button
              type="submit"
              className="recover-primary-button"
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="recover-spinner" size={17} />
                  Verifying and recovering...
                </>
              ) : (
                <>
                  <Fingerprint size={17} />
                  Verify and recover
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="recover-message recover-error" role="alert">
          <ShieldAlert size={20} />
          <div>
            <strong>Recovery unsuccessful</strong>
            <p>{error}</p>
            {error.toLowerCase().includes('integrity') ||
            error.toLowerCase().includes('registered') ||
            error.toLowerCase().includes('tampered') ? (
              <span className="recover-blocked-note">
                Secret recovery was not completed.
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {recoveredUrl && (
        <section className="recover-result" aria-live="polite">
          <div className="recover-result-heading">
            <div className="recover-success-icon">
              <CheckCircle2 size={23} />
            </div>
            <div>
              <span className="recover-success-label">
                INTEGRITY VERIFIED
              </span>
              <h2>Secret image recovered</h2>
              <p>
                The backend confirmed image integrity and returned the
                recovered secret image.
              </p>
            </div>
          </div>

          <div className="recover-result-image">
            <img src={recoveredUrl} alt="Recovered secret image" />
          </div>

          <div className="recover-result-file">
            <div className="recover-result-file-icon">
              <ImagePlus size={20} />
            </div>
            <div className="recover-result-file-copy">
              <strong>recovered_secret.png</strong>
              <span>
                PNG image · {(recoveredSize / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
            <a
              className="recover-primary-button recover-download-button"
              href={recoveredUrl}
              download="recovered_secret.png"
            >
              <Download size={17} />
              Download
            </a>
          </div>

          {verifiedHash && (
            <div className="recover-hash-block">
              <span>Verified stego image SHA-256</span>
              <code>{verifiedHash}</code>
            </div>
          )}

          <div className="recover-next-step">
            <CheckCircle2 size={17} />
            <span>
              Blockchain integrity check passed. The recovered image is ready
              to download.
            </span>
          </div>

          <button
            type="button"
            className="recover-text-button"
            onClick={clearForm}
          >
            <RefreshCw size={15} />
            Recover another image
          </button>
        </section>
      )}
    </div>
  )
}
