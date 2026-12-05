
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Fingerprint,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import './VerifyIntegrity.css'

const API_URL = 'http://127.0.0.1:8000'
const MAX_FILE_SIZE = 10 * 1024 * 1024

export default function VerifyIntegrity() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loadingAction, setLoadingAction] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(file)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  function selectFile(event) {
    const selected = event.target.files?.[0]
    event.target.value = ''

    if (!selected) return

    setError('')
    setMessage('')
    setResult(null)

    if (!selected.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }

    if (selected.size === 0) {
      setError('The selected file is empty.')
      return
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError('The image must be 10 MB or smaller.')
      return
    }

    setFile(selected)
  }

  async function readResponse(response) {
    const contentType = response.headers.get('content-type') || ''

    if (!contentType.includes('application/json')) {
      throw new Error(`Unexpected server response (HTTP ${response.status}).`)
    }

    const body = await response.json()

    if (!response.ok) {
      const detail =
        typeof body.detail === 'string'
          ? body.detail
          : body.message || `Request failed (HTTP ${response.status}).`

      throw new Error(detail)
    }

    return body
  }

  async function verifyImage() {
    if (!file || loadingAction) return

    setLoadingAction('verify')
    setError('')
    setMessage('')
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_URL}/api/verify`, {
        method: 'POST',
        body: formData,
      })

      const data = await readResponse(response)
      setResult(data)

      if (data.integrity === 'verified') {
        setMessage('The uploaded image matches its blockchain registration.')
      } else if (data.integrity === 'unregistered_or_modified') {
        setMessage(
          'This image is not registered with the submitted file hash. It may be unregistered or modified.',
        )
      } else {
        setMessage('Verification completed. Review the result below.')
      }
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot connect to FastAPI. Make sure the backend is running at http://127.0.0.1:8000.'
          : err.message || 'Verification failed.',
      )
    } finally {
      setLoadingAction('')
    }
  }

  async function registerImage() {
    if (!file || loadingAction) return

    setLoadingAction('register')
    setError('')
    setMessage('')
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_URL}/api/register`, {
        method: 'POST',
        body: formData,
      })

      const data = await readResponse(response)

      setMessage(
        data.message ||
          'Registration request completed. Verify the image to confirm its status.',
      )

      // Check the uploaded file against the registry after registration.
      const verifyForm = new FormData()
      verifyForm.append('file', file)

      const verifyResponse = await fetch(`${API_URL}/api/verify`, {
        method: 'POST',
        body: verifyForm,
      })

      const verifyData = await readResponse(verifyResponse)
      setResult(verifyData)

      if (verifyData.integrity === 'verified') {
        setMessage('Registration completed and image integrity is verified.')
      } else {
        setMessage(
          data.message ||
            'Registration request completed. Review the verification result below.',
        )
      }
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot connect to FastAPI. Make sure the backend is running at http://127.0.0.1:8000.'
          : err.message || 'Registration failed.',
      )
    } finally {
      setLoadingAction('')
    }
  }

  function clearSelection() {
    setFile(null)
    setError('')
    setMessage('')
    setResult(null)
  }

  const isVerified = result?.integrity === 'verified'
  const isUnverified =
    result?.integrity === 'unregistered_or_modified' ||
    (result && result.registered === false)

  return (
    <div className="verify-page">
      <div className="verify-page-intro">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            BLOCKCHAIN INTEGRITY
          </div>
          <h1>Verify image integrity.</h1>
          <p>
            Check an image's SHA-256 fingerprint against the local blockchain
            registry before trusting it.
          </p>
        </div>

        <div className="verify-page-badge">
          <ShieldCheck size={17} />
          <span>SHA-256 verification</span>
        </div>
      </div>

      <div className="verify-info-strip">
        <div className="verify-info-icon">
          <Fingerprint size={21} />
        </div>
        <div>
          <strong>Registration and verification are separate</strong>
          <p>
            Register an image to record its hash on the local blockchain.
            Verification checks the uploaded file against that record.
            Registering a modified file would create a new reference, so only
            register an image you intend to trust.
          </p>
        </div>
      </div>

      <section className="verify-panel">
        <div className="verify-section-heading">
          <div>
            <h2>Select an image</h2>
            <p>Upload a stego image or another image you want to check.</p>
          </div>
          <span>1 REQUIRED</span>
        </div>

        {file ? (
          <div className="verify-selected-file">
            {previewUrl ? (
              <img src={previewUrl} alt="Selected image preview" />
            ) : null}

            <div className="verify-file-details">
              <strong title={file.name}>{file.name}</strong>
              <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
            </div>

            <button
              type="button"
              className="verify-icon-button"
              onClick={clearSelection}
              disabled={Boolean(loadingAction)}
              aria-label="Remove selected image"
              title="Remove image"
            >
              <X size={17} />
            </button>
          </div>
        ) : (
          <label className="verify-dropzone">
            <span className="verify-upload-icon">
              <Upload size={23} />
            </span>
            <strong>Choose an image to verify</strong>
            <span>PNG, JPG, JPEG or another supported image format</span>
            <span className="verify-browse-button">Browse files</span>
            <input
              type="file"
              accept="image/*"
              onChange={selectFile}
              hidden
            />
          </label>
        )}

        <div className="verify-actions">
          <span className="verify-file-limit">
            <ShieldCheck size={15} />
            Maximum 10 MB
          </span>

          <div className="verify-action-buttons">
            <button
              type="button"
              className="verify-secondary-button"
              onClick={registerImage}
              disabled={!file || Boolean(loadingAction)}
            >
              {loadingAction === 'register' ? (
                <LoaderCircle className="verify-spinner" size={16} />
              ) : (
                <FileCheck2 size={16} />
              )}
              {loadingAction === 'register'
                ? 'Registering...'
                : 'Register image'}
            </button>

            <button
              type="button"
              className="verify-primary-button"
              onClick={verifyImage}
              disabled={!file || Boolean(loadingAction)}
            >
              {loadingAction === 'verify' ? (
                <LoaderCircle className="verify-spinner" size={16} />
              ) : (
                <ShieldCheck size={17} />
              )}
              {loadingAction === 'verify'
                ? 'Verifying...'
                : 'Verify integrity'}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="verify-message verify-error" role="alert">
          <AlertCircle size={19} />
          <div>
            <strong>Request unsuccessful</strong>
            <p>{error}</p>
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

      {result && (
        <section className="verify-result" aria-live="polite">
          <div
            className={`verify-result-banner ${
              isVerified ? 'is-verified' : 'is-unverified'
            }`}
          >
            <div className="verify-result-symbol">
              {isVerified ? (
                <CheckCircle2 size={24} />
              ) : (
                <ShieldAlert size={24} />
              )}
            </div>

            <div>
              <span className="verify-result-label">
                {isVerified ? 'INTEGRITY CONFIRMED' : 'NOT VERIFIED'}
              </span>
              <h2>
                {isVerified
                  ? 'Image integrity verified'
                  : 'Image is not verified'}
              </h2>
              <p>{message}</p>
            </div>
          </div>

          <div className="verify-result-details">
            <div className="verify-detail-row">
              <span>Registry status</span>
              <strong>
                {result.registered === true
                  ? 'Registered'
                  : result.registered === false
                    ? 'Not registered / hash mismatch'
                    : 'Unknown'}
              </strong>
            </div>

            <div className="verify-detail-row">
              <span>Integrity status</span>
              <strong className={isVerified ? 'verify-good' : 'verify-bad'}>
                {result.integrity || 'Unknown'}
              </strong>
            </div>

            <div className="verify-hash-block">
              <span>SHA-256 fingerprint</span>
              <code>{result.sha256 || 'Not provided by the API'}</code>
            </div>
          </div>

          {isUnverified && (
            <div className="verify-warning-note">
              <ShieldAlert size={17} />
              <span>
                If this is your original stego image, you can register it
                explicitly and then verify it again. Do not register a file
                you suspect has been tampered with.
              </span>
            </div>
          )}

          <button
            type="button"
            className="verify-text-button"
            onClick={() => {
              setResult(null)
              setMessage('')
              setError('')
            }}
          >
            <RefreshCw size={15} />
            Clear result
          </button>
        </section>
      )}
    </div>
  )
}
