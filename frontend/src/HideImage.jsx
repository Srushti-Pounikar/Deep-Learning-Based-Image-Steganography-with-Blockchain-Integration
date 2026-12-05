
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import './HideImage.css'

const API_URL = 'http://127.0.0.1:8000'
const MAX_FILE_SIZE = 10 * 1024 * 1024

function ImagePicker({ title, description, file, onChange }) {
  const [previewError, setPreviewError] = useState(false)

  useEffect(() => {
    setPreviewError(false)
  }, [file])

  function handleFile(event) {
    const selected = event.target.files?.[0]
    event.target.value = ''

    if (selected) onChange(selected)
  }

  return (
    <section className="hide-picker">
      <div className="hide-picker-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="hide-picker-icon">
          <ImagePlus size={19} />
        </span>
      </div>

      {file ? (
        <div className="hide-file-preview">
          {!previewError ? (
            <img
              src={URL.createObjectURL(file)}
              alt={title}
              onError={() => setPreviewError(true)}
            />
          ) : (
            <div className="hide-preview-fallback">
              <AlertCircle size={22} />
              Preview unavailable
            </div>
          )}

          <div className="hide-file-details">
            <strong title={file.name}>{file.name}</strong>
            <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
          </div>

          <button
            type="button"
            className="hide-remove-button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${title}`}
            title="Remove image"
          >
            <X size={17} />
          </button>

          <label className="hide-replace-label">
            Replace image
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              hidden
            />
          </label>
        </div>
      ) : (
        <label className="hide-dropzone">
          <span className="hide-upload-icon">
            <Upload size={22} />
          </span>
          <strong>Choose an image to upload</strong>
          <span>PNG, JPG, JPEG or other supported image formats</span>
          <span className="hide-browse">Browse files</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            hidden
          />
        </label>
      )}
    </section>
  )
}

export default function HideImage() {
  const [coverFile, setCoverFile] = useState(null)
  const [secretFile, setSecretFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [stegoUrl, setStegoUrl] = useState('')
  const [stegoName, setStegoName] = useState('stego.png')

  useEffect(() => {
    return () => {
      if (stegoUrl) URL.revokeObjectURL(stegoUrl)
    }
  }, [stegoUrl])

  function validateFile(file) {
    if (!file) return 'Please select an image.'
    if (!file.type.startsWith('image/')) {
      return 'Please select a valid image file.'
    }
    if (file.size === 0) return 'The selected file is empty.'
    if (file.size > MAX_FILE_SIZE) {
      return 'Each image must be 10 MB or smaller.'
    }
    return ''
  }

  function updateFile(setter, file) {
    setError('')

    if (file) {
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    setter(file)
    setStegoUrl('')
  }

  async function handleEmbed(event) {
    event.preventDefault()
    setError('')

    const coverError = validateFile(coverFile)
    const secretError = validateFile(secretFile)

    if (coverError || secretError) {
      setError(coverError || secretError)
      return
    }

    setLoading(true)
    setStegoUrl('')

    try {
      const formData = new FormData()
      formData.append('cover_file', coverFile)
      formData.append('secret_file', secretFile)

      const response = await fetch(`${API_URL}/api/embed`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        let message = `Embedding failed (HTTP ${response.status}).`

        try {
          const body = await response.json()
          if (body.detail) {
            message =
              typeof body.detail === 'string'
                ? body.detail
                : JSON.stringify(body.detail)
          }
        } catch {
          // Keep the HTTP error message if the response is not JSON.
        }

        throw new Error(message)
      }

      const contentType = response.headers.get('content-type') || ''

      if (!contentType.includes('image/png')) {
        throw new Error(
          'The server did not return a PNG image. Please check the backend response.',
        )
      }

      const blob = await response.blob()

      if (blob.size === 0) {
        throw new Error('The server returned an empty image.')
      }

      setStegoName('stego.png')
      setStegoUrl(URL.createObjectURL(blob))
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot connect to the backend. Check that FastAPI is running at http://127.0.0.1:8000.'
          : err.message || 'An unexpected error occurred.',
      )
    } finally {
      setLoading(false)
    }
  }

  function clearForm() {
    setCoverFile(null)
    setSecretFile(null)
    setError('')
    setStegoUrl('')
  }

  return (
    <div className="hide-page">
      <div className="hide-page-intro">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            CNN STEGANOGRAPHY
          </div>
          <h1>Hide a secret image.</h1>
          <p>
            Embed a secret image into a cover image using the trained
            Experiment 4 CNN encoder.
          </p>
        </div>
        <div className="hide-page-badge">
          <ShieldCheck size={17} />
          <span>Local CNN model</span>
        </div>
      </div>

      <div className="hide-info-strip">
        <div className="hide-info-icon">
          <ShieldCheck size={20} />
        </div>
        <div>
          <strong>Your images stay in your workflow</strong>
          <p>
            Images are sent to your local FastAPI backend for embedding.
            This step generates the stego image; blockchain registration
            is a separate operation.
          </p>
        </div>
      </div>

      <form className="hide-form" onSubmit={handleEmbed}>
        <div className="hide-section-title">
          <div>
            <h2>Input images</h2>
            <p>Select both images to begin embedding.</p>
          </div>
          <span>2 REQUIRED</span>
        </div>

        <div className="hide-upload-grid">
          <ImagePicker
            title="Cover image"
            description="The satellite image that carries the secret."
            file={coverFile}
            onChange={(file) => updateFile(setCoverFile, file)}
          />

          <ImagePicker
            title="Secret image"
            description="The image you want to hide inside the cover."
            file={secretFile}
            onChange={(file) => updateFile(setSecretFile, file)}
          />
        </div>

        <div className="hide-form-footer">
          <span className="hide-file-limit">
            <ShieldCheck size={15} />
            Maximum 10 MB per image
          </span>

          <div className="hide-actions">
            <button
              type="button"
              className="hide-secondary-button"
              onClick={clearForm}
              disabled={loading || (!coverFile && !secretFile && !stegoUrl)}
            >
              Clear
            </button>

            <button
              type="submit"
              className="hide-primary-button"
              disabled={loading || !coverFile || !secretFile}
            >
              {loading ? (
                <>
                  <LoaderCircle className="hide-spinner" size={17} />
                  Embedding...
                </>
              ) : (
                <>
                  <ImagePlus size={17} />
                  Hide image
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="hide-message hide-error" role="alert">
          <AlertCircle size={19} />
          <div>
            <strong>Unable to embed image</strong>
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

      {stegoUrl && (
        <section className="hide-result" aria-live="polite">
          <div className="hide-result-heading">
            <div className="hide-result-success">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <h2>Stego image generated</h2>
              <p>
                The backend returned a PNG image. Download it to use in
                the verification and recovery workflows.
              </p>
            </div>
          </div>

          <div className="hide-result-image">
            <img src={stegoUrl} alt="Generated stego image" />
          </div>

          <div className="hide-result-file">
            <div className="hide-result-file-icon">
              <ImagePlus size={20} />
            </div>
            <div className="hide-result-file-copy">
              <strong>{stegoName}</strong>
              <span>PNG image · CNN embedding output</span>
            </div>
            <a
              className="hide-primary-button hide-download-button"
              href={stegoUrl}
              download={stegoName}
            >
              <Download size={17} />
              Download
            </a>
          </div>

          <div className="hide-next-step">
            <CheckCircle2 size={17} />
            <span>
              Embedding completed. Blockchain registration has not yet
              been performed for this output.
            </span>
          </div>

          <button
            type="button"
            className="hide-text-button"
            onClick={clearForm}
          >
            <RefreshCw size={15} />
            Start another embedding
          </button>
        </section>
      )}
    </div>
  )
}
