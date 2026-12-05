
import { useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  Blocks,
  CheckCircle2,
  ChevronRight,
  Database,
  Fingerprint,
  ImagePlus,
  Layers3,
  LockKeyhole,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import HideImage from './HideImage'
import RecoverSecret from './RecoverSecret'
import VerifyIntegrity from './VerifyIntegrity'
import './App.css'

const features = [
  {
    id: 'hide',
    title: 'Hide secret image',
    description:
      'Embed a secret image inside a satellite cover image using the trained CNN.',
    icon: ImagePlus,
    number: '01',
    color: 'cyan',
  },
  {
    id: 'verify',
    title: 'Verify integrity',
    description:
      'Check the image SHA-256 hash against its blockchain registration.',
    icon: ShieldCheck,
    number: '02',
    color: 'violet',
  },
  {
    id: 'recover',
    title: 'Recover secret',
    description:
      'Verify the registered image before attempting CNN-based recovery.',
    icon: Fingerprint,
    number: '03',
    color: 'blue',
  },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { label: 'Overview', icon: Layers3 },
    { label: 'Hide image', icon: ImagePlus },
    { label: 'Verify integrity', icon: ShieldCheck },
    { label: 'Recover secret', icon: Fingerprint },
  ]

  function navigate(page) {
    setActivePage(page)
    setSidebarOpen(false)
  }

  function renderPlaceholder(title, description) {
    return (
      <section className="hide-page">
        <div className="hide-page-intro">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              IMAGE SECURITY
            </div>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={23} />
          </div>

          <div>
            <div className="brand-name">SatelliteGuard</div>
            <div className="brand-caption">IMAGE INTEGRITY PLATFORM</div>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="nav-heading">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${
                activePage === label ? 'nav-active' : ''
              }`}
              onClick={() => navigate(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {activePage === label && (
                <ChevronRight className="nav-arrow" size={16} />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <div className="security-icon">
              <LockKeyhole size={18} />
            </div>
            <div className="security-title">Security first</div>
            <p>Verify image integrity before secret recovery.</p>
          </div>

          <div className="sidebar-version">
            <span className="version-dot" />
            Local development
            <span className="version-number">v1.0</span>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <span className="environment-pill">
              <span className="version-dot" />
              WORKFLOW COMPLETE
            </span>
            <div className="avatar">SG</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === 'Hide image' ? (
            <HideImage />
          ) : activePage === 'Verify integrity' ? (
            <VerifyIntegrity />
          ) : activePage === 'Recover secret' ? (
            <RecoverSecret />
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    END-TO-END IMAGE SECURITY
                  </div>

                  <h1>
                    Secure images.
                    <br />
                    <span>Verify every pixel.</span>
                  </h1>

                  <p className="welcome-description">
                    Hide secret images, verify blockchain integrity, and recover images
                    through one integrated workflow.
                  </p>
                </div>

                <div className="hero-visual" aria-hidden="true">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />

                  <div className="orbit-core">
                    <ShieldCheck size={42} strokeWidth={1.4} />
                  </div>

                  <div className="orbit-node node-one">
                    <Blocks size={17} />
                  </div>
                  <div className="orbit-node node-two">
                    <Fingerprint size={17} />
                  </div>
                  <div className="orbit-node node-three">
                    <Database size={17} />
                  </div>
                </div>
              </section>

              <section className="stats-grid">
                <article className="stat-card">
                  <div className="stat-top">
                    <span>AI MODEL</span>
                    <Layers3 size={18} />
                  </div>
                  <div className="stat-value">
                    CNN <span className="stat-tag">Exp. 4</span>
                  </div>
                  <div className="stat-footer">
                    Encoder–decoder architecture
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>INTEGRITY</span>
                    <Fingerprint size={18} />
                  </div>
                  <div className="stat-value">SHA-256</div>
                  <div className="stat-footer">
                    Cryptographic file fingerprint
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>REGISTRY</span>
                    <Blocks size={18} />
                  </div>
                  <div className="stat-value">Hardhat</div>
                  <div className="stat-footer">
                    Local blockchain network
                  </div>
                </article>
              </section>

              <section className="section-heading">
                <div>
                  <div className="eyebrow">YOUR WORKSPACE</div>
                  <h2>Image security tools</h2>
                  <p>Choose a workflow to get started.</p>
                </div>

                <div className="section-count">
                  03 <span>TOOLS</span>
                </div>
              </section>

              <section className="feature-grid">
                {features.map(
                  ({
                    id,
                    title,
                    description,
                    icon: Icon,
                    number,
                    color,
                  }) => (
                    <button
                      key={id}
                      className="feature-card"
                      onClick={() =>
                        navigate(
                          id === 'hide'
                            ? 'Hide image'
                            : id === 'verify'
                              ? 'Verify integrity'
                              : 'Recover secret',
                        )
                      }
                    >
                      <div className="feature-top">
                        <div className={`feature-icon ${color}`}>
                          <Icon size={22} />
                        </div>
                        <span className="feature-number">{number}</span>
                      </div>

                      <h3>{title}</h3>
                      <p>{description}</p>

                      <div className="feature-link">
                        Open tool <ArrowUpRight size={16} />
                      </div>
                    </button>
                  ),
                )}
              </section>

              <section className="bottom-grid">
                <article className="activity-card">
                  <div className="card-heading">
                    <div>
                      <h3>System architecture</h3>
                      <p>Core components of the platform</p>
                    </div>
                    <Activity size={19} />
                  </div>

                  <div className="architecture-list">
                    <div className="architecture-item">
                      <div className="architecture-icon cyan">
                        <Layers3 size={17} />
                      </div>
                      <div className="architecture-copy">
                        <strong>Deep learning model</strong>
                        <span>
                          Experiment 4 · CNN encoder / decoder
                        </span>
                      </div>
                      <span className="architecture-state">
                        IMPLEMENTED
                      </span>
                    </div>

                    <div className="architecture-item">
                      <div className="architecture-icon violet">
                        <Blocks size={17} />
                      </div>
                      <div className="architecture-copy">
                        <strong>Blockchain registry</strong>
                        <span>Smart contract · SHA-256</span>
                      </div>
                      <span className="architecture-state">INTEGRATED</span>
                    </div>

                    <div className="architecture-item">
                      <div className="architecture-icon blue">
                        <Database size={17} />
                      </div>
                      <div className="architecture-copy">
                        <strong>API integration</strong>
                        <span>FastAPI · CNN workflows</span>
                      </div>
                      <span className="architecture-state">
                        COMPLETED
                      </span>
                    </div>
                  </div>
                </article>

                <article className="integrity-card">
                  <div className="integrity-emblem">
                    <ShieldCheck size={27} />
                  </div>

                  <div className="eyebrow">END-TO-END WORKFLOW</div>
                  <h3>Integrity before recovery.</h3>

                  <p>
                    The integrated workflow registers stego images, checks their
                    integrity, and only then allows secret-image recovery.
                  </p>

                  <div className="integrity-rule">
                    <CheckCircle2 size={17} />
                    <span>Verify first. Decode second.</span>
                  </div>
                </article>
              </section>

              <footer className="page-footer">
                <span>
                  SatelliteGuard{' '}
                  <span className="footer-muted">· Academic project</span>
                </span>
                <span>
                  CNN <span className="footer-separator">/</span>{' '}
                  FastAPI <span className="footer-separator">/</span>{' '}
                  Blockchain
                </span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
