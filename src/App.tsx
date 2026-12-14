import { useState } from 'react'
import './App.css'
import { simulateBB84, type SimulationResult } from './bb84'
import MeasurementLab from './MeasurementLab'
import KeyGenerationLab from './KeyGenerationLab'
import ErrorCorrectionLab from './ErrorCorrectionLab'
import ProtocolExplorer from './ProtocolExplorer'
import ProjectInfo from './ProjectInfo'
import ValidationLab from './ValidationLab'
import QuantumScene3D from './QuantumScene3D'

function photonState(bit: number, basis: '+' | '×') {
  if (basis === '+') return bit === 0 ? '↔' : '↕'
  return bit === 0 ? '↗' : '↘'
}

type PhotonStateId = 'H' | 'V' | 'D' | 'A'
type Workspace = 'dashboard' | 'simulation' | 'network' | 'photons' | 'analytics' | 'labs'

const POLARIZATION_STATES = [
  { id: 'H', symbol: '↔', name: 'Horizontal', basis: '+', bit: 0, angle: '0°', ket: '|H⟩', description: 'Horizontal polarization' },
  { id: 'V', symbol: '↕', name: 'Vertical', basis: '+', bit: 1, angle: '90°', ket: '|V⟩', description: 'Vertical polarization' },
  { id: 'D', symbol: '↗', name: 'Diagonal', basis: '×', bit: 0, angle: '+45°', ket: '|D⟩', description: 'Diagonal polarization' },
  { id: 'A', symbol: '↘', name: 'Anti-diagonal', basis: '×', bit: 1, angle: '-45°', ket: '|A⟩', description: 'Anti-diagonal polarization' }
] as const

const NAV_ITEMS: { id: Workspace; label: string; icon: string; detail: string }[] = [
  { id: 'dashboard', label: 'Overview', icon: '⌂', detail: 'System overview' },
  { id: 'simulation', label: 'BB84 Simulation', icon: '◈', detail: 'Run protocol' },
  { id: 'network', label: '3D Network', icon: '◎', detail: 'Photon channel' },
  { id: 'photons', label: 'Photon Intelligence', icon: '✧', detail: 'Inspect photons' },
  { id: 'analytics', label: 'QBER Analytics', icon: '▥', detail: 'Security telemetry' },
  { id: 'labs', label: 'Quantum Labs', icon: '⚗', detail: 'Experiments & tools' }
]

function App() {
  const [eveEnabled, setEveEnabled] = useState(false)
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [animationKey, setAnimationKey] = useState(0)
  const [selectedBB84PhotonId, setSelectedBB84PhotonId] = useState<number | null>(null)
  const [photonPickerId, setPhotonPickerId] = useState<number | null>(null)
  const [selectedPhoton, setSelectedPhoton] = useState<PhotonStateId>('H')
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>('dashboard')

  const selectedBB84Photon = result?.photons.find(photon => photon.id === selectedBB84PhotonId) ?? null
  const selectedState = POLARIZATION_STATES.find(state => state.id === selectedPhoton)!

  const runSimulation = () => {
    const nextResult = simulateBB84(32, eveEnabled)
    setResult(nextResult)
    setSelectedBB84PhotonId(null)
    setPhotonPickerId(nextResult.photons[0]?.id ?? null)
    setAnimationKey(previous => previous + 1)
  }

  const toggleEve = () => {
    setEveEnabled(current => !current)
    setResult(null)
    setSelectedBB84PhotonId(null)
    setPhotonPickerId(null)
  }

  const handlePhotonSelect = (id: number | null) => {
    setSelectedBB84PhotonId(id)
    if (id !== null) setPhotonPickerId(id)
  }

  const securityLabel = (status: string) => {
    switch (status) {
      case 'EVE_DISABLED': return 'NO ACTIVE ATTACK'
      case 'INSUFFICIENT_DATA': return 'INSUFFICIENT DATA'
      case 'DISTURBANCE_DETECTED': return 'DISTURBANCE DETECTED'
      default: return 'NO STRONG EVIDENCE'
    }
  }

  const navigate = (workspace: Workspace) => {
    setActiveWorkspace(workspace)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app qshield-app">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">Q</div>
          <div><strong>Q-SHIELD</strong><span>QUANTUM SECURITY</span></div>
        </div>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="workspace-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(item => (
            <button key={item.id} type="button" className={`nav-item ${activeWorkspace === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)} aria-current={activeWorkspace === item.id ? 'page' : undefined}>
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-copy"><strong>{item.label}</strong><small>{item.detail}</small></span>
              {activeWorkspace === item.id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className={`system-indicator ${result ? 'running' : ''}`} />
          <div><strong>{result ? 'SIMULATION COMPLETE' : 'SYSTEM READY'}</strong><small>EDUCATIONAL BB84 MODEL</small></div>
        </div>
      </aside>

      <div className="app-main-shell">
        <header className="topbar">
          <div className="topbar-title"><span>Q-SHIELD</span><b>/</b><strong>{NAV_ITEMS.find(item => item.id === activeWorkspace)?.label}</strong></div>
          <div className="topbar-status"><span className="status-pulse" /> QUANTUM CHANNEL <i /> {eveEnabled ? <em className="eve-status">EVE ACTIVE</em> : <em>NO ACTIVE ATTACK</em>}</div>
        </header>
        <main className="main workspace-main">

        {activeWorkspace === 'dashboard' && (
          <div className="workspace-page dashboard-page">
            <div className="dashboard-hero">
              <div className="dashboard-hero-copy">
                <p className="tag">QUANTUM KEY DISTRIBUTION · BB84 PROTOCOL</p>
                <h1>Secure communication.<br /><span>Quantum protected.</span></h1>
                <p>Explore how quantum measurement reveals interference in a key distribution channel. Run a simulation, inspect individual photons, and analyze the results.</p>
                <div className="dashboard-actions">
                  <button className="primary-action" onClick={() => navigate('simulation')}>OPEN BB84 SIMULATION <span>→</span></button>
                  <button className="secondary-action" onClick={() => navigate('network')}>EXPLORE 3D NETWORK</button>
                </div>
              </div>
              
<div className="atom-art" aria-hidden="true">
  <div className="atom-core" />

  {/* Four orbits, one electron per orbit */}
  <i className="orbit orbit-one"><b className="orbit-electron electron-a" /></i>
  <i className="orbit orbit-two"><b className="orbit-electron electron-b" /></i>
  <i className="orbit orbit-three"><b className="orbit-electron electron-c" /></i>
  <i className="orbit orbit-four"><b className="orbit-electron electron-d" /></i>
</div>

              <div className="hero-glow" />
            </div>
            <div className="dashboard-section-heading"><div><p className="tag">SYSTEM SNAPSHOT</p><h2>Protocol at a glance</h2></div><span>LIVE WORKSPACE</span></div>
            <div className="overview-grid">
              <article className="overview-card"><span>PROTOCOL</span><strong>BB84</strong><small>Quantum key distribution</small></article>
              <article className="overview-card"><span>PHOTON BATCH</span><strong>{result ? result.photons.length : '32'}</strong><small>{result ? 'Photons in latest run' : 'Ready for initialization'}</small></article>
              <article className="overview-card"><span>CHANNEL STATUS</span><strong className={eveEnabled ? 'accent-red' : 'accent-cyan'}>{eveEnabled ? 'AT RISK' : 'READY'}</strong><small>{eveEnabled ? 'Eve intercept-and-resend enabled' : 'No active eavesdropper'}</small></article>
              <article className="overview-card"><span>OBSERVED QBER</span><strong>{result ? `${result.qber.toFixed(1)}%` : '—'}</strong><small>{result ? 'Latest simulation result' : 'Run BB84 to calculate'}</small></article>
            </div>
            <div className="dashboard-lower-grid">
              <article className="dashboard-feature-card"><div><p className="tag">01 / LEARN</p><h3>Understand the protocol</h3><p>Alice prepares photon states, Bob measures using randomly selected bases, and both compare bases to form a sifted key.</p><button onClick={() => navigate('labs')}>OPEN QUANTUM LABS →</button></div><div className="feature-glyph">⌬</div></article>
              <article className="dashboard-feature-card"><div><p className="tag">02 / OBSERVE</p><h3>Inspect the quantum channel</h3><p>Explore the Alice–Eve–Bob network in 3D and select photons to inspect their recorded state transitions.</p><button onClick={() => navigate('network')}>OPEN 3D NETWORK →</button></div><div className="feature-glyph cyan-glyph">◎</div></article>
            </div>
            <p className="educational-note">Q-SHIELD is an educational simulator. It illustrates BB84 concepts and is not a physical quantum communication system or a formal security proof.</p>
          </div>
        )}

        {activeWorkspace === 'simulation' && (
          <div className="workspace-page">
            <div className="page-heading"><p className="tag">WORKSPACE / 01</p><h1>BB84 Simulation</h1><p>Configure the channel and run a 32-photon BB84 demonstration.</p></div>
            <div className="simulation-layout">
              <div className="simulation-control-column">
{/* UNIFIED QUANTUM COMMAND CENTER */}
        <section className="command-control-panel workspace-panel">
            <div className="command-panel-heading">
              <p className="tag">01 / PROTOCOL CONTROL</p>
              <h2>BB84 Control Center</h2>
              <p>Prepare the quantum channel, configure Eve's attack, and initialize a BB84 simulation.</p>
            </div>

        {/* ALICE - EVE - BOB NETWORK */}

        <div className="transmission-stage">

          <section
            className={`network ${
              result ? 'transmitting' : ''
            } ${eveEnabled ? 'has-eve' : ''}`}
            key={animationKey}
          >

            <div className="participant">
              <div className="avatar">A</div>
              <h3>Alice</h3>
              <p>Photon Sender</p>
            </div>

            <div className="channel">

              <div className="channel-line">
                <span className="travelling-photon">
                  {result
                    ? photonState(
                        result.photons[0].aliceBit,
                        result.photons[0].aliceBasis
                      )
                    : '✦'}
                </span>
              </div>

              {eveEnabled && (
                <div className="eve-interceptor">
                  <div className="eve-circle">E</div>
                  <span>EVE INTERCEPTING</span>
                </div>
              )}

              <span className="channel-label">
                QUANTUM CHANNEL
              </span>

            </div>

            <div className="participant">
              <div className="avatar bob">B</div>
              <h3>Bob</h3>
              <p>Photon Receiver</p>
            </div>

          </section>

          <button
            className="simulate simulate-top"
            onClick={runSimulation}
          >
            ⚛ INITIALIZE BB84 SIMULATION →
          </button>

        </div>

        {/* EVE CONTROL */}

        <section className="eve-panel">


          <div>
            <h3>🕵 Eve · Eavesdropper</h3>
            <p>Intercept-and-resend attack simulation</p>
          </div>

          <button
            className={`eve-toggle ${
              eveEnabled ? 'active' : ''
            }`}
            onClick={toggleEve}
            aria-pressed={eveEnabled}
          >
            {eveEnabled ? 'EVE: ON' : 'EVE: OFF'}
          </button>

        </section>
        </section>

        
              </div>
              <div className="simulation-info-card"><p className="tag">HOW TO READ THIS RUN</p><h3>What happens?</h3><ol><li><b>Alice prepares</b><span>Random bits are encoded in rectilinear or diagonal polarization states.</span></li><li><b>Bob measures</b><span>He independently chooses a basis for each photon.</span></li><li><b>Basis sifting</b><span>Only positions where their bases match are retained.</span></li><li><b>QBER estimate</b><span>Errors among sifted bits indicate possible disturbance.</span></li></ol><p className="educational-note">The 15% line used in this demo is an alert threshold, not a universal BB84 security threshold.</p></div>
            </div>
{/* LIVE ATTACK VISUALIZATION */}

        <section className="attack-visualization">

          <div className="lab-heading">
            <p className="tag">LIVE NETWORK MONITOR</p>
            <h2>Attack Visualization</h2>
            <p>
              Observe photon transmission, Eve's interception,
              and the resulting quantum channel disturbance.
            </p>
          </div>

          <div className="attack-flow">

            <div className="flow-node">
              <div className="flow-icon alice-icon">A</div>
              <h3>Alice</h3>
              <p>Photon preparation</p>
              <span className="flow-state">
                {result ? 'TRANSMITTED' : 'STANDBY'}
              </span>
            </div>

            <div className="flow-connector">
              <span>→</span>
              <small>Quantum channel</small>
            </div>

            <div className={`flow-node ${
              eveEnabled ? 'eve-node-active' : ''
            }`}>
              <div className="flow-icon eve-icon">E</div>
              <h3>Eve</h3>
              <p>Intercept and resend</p>
              <span className="flow-state">
                {eveEnabled ? 'INTERCEPTING' : 'INACTIVE'}
              </span>
            </div>

            <div className="flow-connector">
              <span>→</span>
              <small>Resent photon</small>
            </div>

            <div className="flow-node">
              <div className="flow-icon bob-icon">B</div>
              <h3>Bob</h3>
              <p>Photon measurement</p>
              <span className="flow-state">
                {result ? 'RECEIVED' : 'STANDBY'}
              </span>
            </div>

          </div>

          {!result ? (
            <div className="monitor-empty">
              <span>◉</span>
              <p>
                Network monitoring is waiting for a simulation.
              </p>
            </div>
          ) : (
            <>
              <div className="attack-stat-grid">

                <div className="attack-stat">
                  <p>PHOTONS SENT</p>
                  <h3>{result.photons.length}</h3>
                </div>

                <div className="attack-stat">
                  <p>EVE INTERCEPTIONS</p>
                  <h3>
                    {result.eveEnabled
                      ? result.photons.length
                      : 0}
                  </h3>
                </div>

                <div className="attack-stat">
                  <p>INCOMPATIBLE-BASIS MEASUREMENTS</p>
                  <h3>
                    {result.disturbedPhotons}
                  </h3>
                </div>

                <div className="attack-stat">
                  <p>OBSERVED KEY ERRORS</p>
                  <h3>{result.errors}</h3>
                </div>

              </div>

              <div className="qber-monitor">

                <div className="qber-heading">
                  <div>
                    <p className="tag">SECURITY METRIC</p>
                    <h3>Quantum Bit Error Rate</h3>
                  </div>

                  <strong>
                    {result.qber.toFixed(1)}%
                  </strong>
                </div>

                <div className="qber-track">
                  <div
                    className={`qber-fill ${
                      result.qber >= 15 ? 'qber-danger' : ''
                    }`}
                    style={{
                      width: `${Math.min(result.qber, 100)}%`
                    }}
                  />
                </div>

                <div className="qber-details">
                  <span>0%</span>
                  <span>15% demo alert level</span>
                  <span>100%</span>
                </div>

                <p className="qber-explanation">
                  QBER = ({result.errors} errors ÷
                  {' '}{result.siftedPhotons} sifted bits) × 100
                </p>

              </div>

              <div className={`security-alert ${
                result.securityStatus === 'DISTURBANCE_DETECTED'
                  ? 'alert-danger'
                  : result.securityStatus === 'EVE_DISABLED'
                    ? 'alert-safe'
                    : 'alert-warning'
              }`}>

                <span className="alert-symbol">
                  {result.securityStatus === 'DISTURBANCE_DETECTED'
                    ? '⚠'
                    : result.securityStatus === 'EVE_DISABLED'
                      ? '✓'
                      : '◉'}
                </span>

                <div>
                  <h3>
                    {securityLabel(result.securityStatus)}
                  </h3>

                  <p>
                    {result.securityStatus === 'DISTURBANCE_DETECTED'
                      ? 'The measured QBER has crossed the demonstration alert level. The key should not be accepted.'
                      : result.securityStatus === 'EVE_DISABLED'
                        ? 'No intercept-and-resend attacker is active in this simulation.'
                        : result.securityStatus === 'INSUFFICIENT_DATA'
                          ? 'Too few sifted bits are available for a meaningful security assessment.'
                          : 'The measured sample does not provide strong evidence of disturbance. This does not prove the channel is secure.'}
                  </p>
                </div>

              </div>

              <p className="monitor-note">
                Expected QBER under ideal full intercept-and-resend:
                approximately {result.expectedQber}% over sifted bits
                when Eve is active. Actual results fluctuate because
                the simulation uses a finite random sample.
              </p>

            </>
          )}

        </section>

        {/* QUANTUM METRICS */}

        <section className="metrics">

          <div className="metric">
            <p>QUANTUM BIT ERROR RATE</p>
            <h2>
              {result ? `${result.qber.toFixed(1)}%` : '—'}
            </h2>
          </div>

          <div className="metric">
            <p>PHOTONS SENT</p>
            <h2>
              {result ? result.photons.length : '0'}
            </h2>
          </div>

          <div className="metric">
            <p>SIFTED KEY BITS</p>
            <h2>
              {result ? result.siftedKey.length : '0'}
            </h2>
          </div>

        </section>

        {/* SECURITY ANALYSIS */}

        <section className="attack-status">

          <h3>Security Analysis</h3>

          {!result ? (
            <p>Waiting for simulation...</p>
          ) : result.securityStatus === 'DISTURBANCE_DETECTED' ? (
            <p className="danger">
              ⚠ Significant disturbance detected.
              Do not accept this simulated key.
            </p>
          ) : result.securityStatus === 'INSUFFICIENT_DATA' ? (
            <p>
              ◉ Insufficient sifted bits for assessment.
            </p>
          ) : result.securityStatus === 'EVE_DISABLED' ? (
            <p className="safe">
              ✓ Eve is disabled in this simulation.
            </p>
          ) : (
            <p className="safe">
              ✓ No strong evidence of disturbance in this sample.
            </p>
          )}

        </section>

        {/* PHOTON RESULTS */}

        {result && (

          <section className="results">

            <h2>Photon Transmission Results</h2>

            <p className="result-description">
              Showing the first 12 photons out of 32.
              {eveEnabled
                ? ' Eve is intercepting and resending photons.'
                : ' No eavesdropper is active.'}
            </p>

            <div className="table-container">

              <table>

                <thead>
                  <tr>
                    <th>Photon</th>
                    <th>Alice</th>
                    <th>Eve</th>
                    <th>Bob</th>
                    <th>Result</th>
                  </tr>
                </thead>

                <tbody>

                  {result.photons.slice(0, 12).map(photon => (

                    <tr key={photon.id}>

                      <td>#{photon.id}</td>

                      <td>
                        {photonState(
                          photon.aliceBit,
                          photon.aliceBasis
                        )}
                        {' '}
                        <small>{photon.aliceBasis}</small>
                      </td>

                      <td>
                        {photon.eveBit !== null && photon.eveBasis
                          ? (
                            <>
                              {photonState(
                                photon.eveBit,
                                photon.eveBasis
                              )}
                              {' '}
                              <small>{photon.eveBasis}</small>
                            </>
                          )
                          : '—'}
                      </td>

                      <td>
                        {photonState(
                          photon.bobBit,
                          photon.bobBasis
                        )}
                        {' '}
                        <small>{photon.bobBasis}</small>
                      </td>

                      <td>
                        <span
                          className={
                            photon.error
                              ? 'error'
                              : photon.matched
                                ? 'matched'
                                : 'discarded'
                          }
                        >
                          {photon.error
                            ? 'ERROR'
                            : photon.matched
                              ? 'KEY BIT'
                              : 'DISCARDED'}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <p className="result-description">
              QBER = (Errors ÷ Sifted Key Bits) × 100
            </p>

          </section>

        )}

        
          </div>
        )}

        {activeWorkspace === 'network' && (
          <div className="workspace-page network-page">
            <div className="page-heading"><p className="tag">WORKSPACE / 02</p><h1>Live 3D Quantum Network</h1><p>Explore the photon path between Alice, Eve, and Bob. Drag to rotate, scroll to zoom, and select a photon after initialization.</p></div>
            <div className="network-workspace-card"><QuantumScene3D eveEnabled={eveEnabled} result={result} animationKey={animationKey} selectedPhotonId={selectedBB84PhotonId} onPhotonSelect={handlePhotonSelect} onInitialize={runSimulation} selectedPhoton={selectedBB84Photon} /></div>
          </div>
        )}

        {activeWorkspace === 'photons' && (
          <div className="workspace-page"><div className="page-heading"><p className="tag">WORKSPACE / 03</p><h1>Photon Intelligence</h1><p>Inspect the actual BB84 bits, bases, and sifting outcome for an individual photon.</p></div>
{/* STAGE 18 · PHOTON INTELLIGENCE */}
        <section className="photon-intelligence">
          <div className="lab-heading">
            <p className="tag">STAGE 18 · LIVE PHOTON INSPECTOR</p>
            <h2>Photon Intelligence</h2>
            <p>Choose a photon from this run or select one directly in the 3D network to inspect its recorded measurements.</p>
          </div>

          <div className="photon-picker">
            <label htmlFor="photon-picker-select">SELECT PHOTON TO INSPECT</label>
            <div className="photon-picker-controls">
              <select
                id="photon-picker-select"
                value={photonPickerId ?? ''}
                onChange={event => setPhotonPickerId(event.target.value === '' ? null : Number(event.target.value))}
                disabled={!result}
              >
                {!result && <option value="">Run a simulation first</option>}
                {result?.photons.map(photon => (
                  <option key={photon.id} value={photon.id}>Photon #{photon.id}</option>
                ))}
              </select>
              <button
                type="button"
                className="photon-picker-button"
                disabled={!result || photonPickerId === null}
                onClick={() => setSelectedBB84PhotonId(photonPickerId)}
              >
                INSPECT PHOTON <span>→</span>
              </button>
            </div>
            <small>{result ? 'Select any of the 32 transmitted photons, then inspect its Alice, Eve and Bob data below.' : 'Initialize BB84 Simulation to populate the photon list.'}</small>
          </div>

          {!result ? (
            <div className="monitor-empty">
              <span>◉</span>
              <p>Initialize a BB84 simulation to load photon data.</p>
            </div>
          ) : !selectedBB84Photon ? (
            <div className="monitor-empty">
              <span>◎</span>
              <p>Select one of the visible photons in the 3D network to inspect it.</p>
            </div>
          ) : (
            <div className="photon-intelligence-card">
              <div className="photon-intelligence-title">
                <div>
                  <p className="tag">SELECTED TRANSMISSION</p>
                  <h3>Photon #{selectedBB84Photon.id}</h3>
                </div>
                <span className={
                  selectedBB84Photon.error ? 'error' :
                  selectedBB84Photon.matched ? 'matched' : 'discarded'
                }>
                  {selectedBB84Photon.error ? 'ERROR' :
                   selectedBB84Photon.matched ? 'KEY BIT' : 'DISCARDED'}
                </span>
              </div>

              <div className="photon-intelligence-grid">
                <div className="photon-data-cell">
                  <p>ALICE · PREPARED</p>
                  <strong>{photonState(selectedBB84Photon.aliceBit, selectedBB84Photon.aliceBasis)}</strong>
                  <span>Bit {selectedBB84Photon.aliceBit} · Basis {selectedBB84Photon.aliceBasis}</span>
                </div>
                <div className="photon-data-cell">
                  <p>EVE · INTERCEPTED</p>
                  <strong>{selectedBB84Photon.eveBit !== null && selectedBB84Photon.eveBasis
                    ? photonState(selectedBB84Photon.eveBit, selectedBB84Photon.eveBasis)
                    : '—'}</strong>
                  <span>{selectedBB84Photon.eveBit !== null && selectedBB84Photon.eveBasis
                    ? `Bit ${selectedBB84Photon.eveBit} · Basis ${selectedBB84Photon.eveBasis}`
                    : 'No interception'}</span>
                </div>
                <div className="photon-data-cell">
                  <p>BOB · MEASURED</p>
                  <strong>{photonState(selectedBB84Photon.bobBit, selectedBB84Photon.bobBasis)}</strong>
                  <span>Bit {selectedBB84Photon.bobBit} · Basis {selectedBB84Photon.bobBasis}</span>
                </div>
              </div>

              <div className="photon-intelligence-status">
                <span>{selectedBB84Photon.matched ? '✓' : '↔'}</span>
                <p>{selectedBB84Photon.matched
                  ? 'Alice and Bob used matching bases. This photon is retained during sifting.'
                  : 'Alice and Bob used different bases. This photon is discarded during sifting.'}</p>
              </div>
              {result.eveEnabled && (
                <div className="photon-intelligence-status">
                  <span>{selectedBB84Photon.eveDisturbed ? '!' : '✓'}</span>
                  <p>{selectedBB84Photon.eveDisturbed
                    ? 'Eve measured in a basis incompatible with Alice’s preparation basis; the resent state may differ.'
                    : 'Eve happened to measure in Alice’s preparation basis for this photon.'}</p>
                </div>
              )}
              {selectedBB84Photon.matched && (
                <div className="photon-intelligence-status">
                  <span>{selectedBB84Photon.error ? '!' : '✓'}</span>
                  <p>{selectedBB84Photon.error
                    ? 'Bob’s sifted bit differs from Alice’s bit.'
                    : 'Bob’s sifted bit matches Alice’s bit.'}</p>
                </div>
              )}

              {/* STAGE 20 · LIVE QUANTUM STATE INSPECTOR */}
              <div className="quantum-state-inspector">
                <div className="quantum-state-inspector-heading">
                  <div>
                    <p className="tag">STAGE 20 · STATE TRACE</p>
                    <h3>Live Quantum State Inspector</h3>
                  </div>
                  <span className="state-trace-live">PHOTON #{selectedBB84Photon.id}</span>
                </div>

                <div className="quantum-state-timeline">
                  <div className="quantum-state-step alice-step">
                    <span className="quantum-state-step-number">01</span>
                    <div className="quantum-state-step-copy">
                      <strong>Alice prepares</strong>
                      <span>{photonState(selectedBB84Photon.aliceBit, selectedBB84Photon.aliceBasis)} · Bit {selectedBB84Photon.aliceBit} · Basis {selectedBB84Photon.aliceBasis}</span>
                      <small>Original polarization state</small>
                    </div>
                    <b>PREPARED</b>
                  </div>

                  <div className="quantum-state-connector" />

                  <div className={`quantum-state-step eve-step ${result.eveEnabled ? 'step-active' : 'step-muted'}`}>
                    <span className="quantum-state-step-number">02</span>
                    <div className="quantum-state-step-copy">
                      <strong>{result.eveEnabled ? 'Eve measures & resends' : 'Eve is not intercepting'}</strong>
                      <span>{result.eveEnabled && selectedBB84Photon.eveBit !== null && selectedBB84Photon.eveBasis
                        ? `${photonState(selectedBB84Photon.eveBit, selectedBB84Photon.eveBasis)} · Bit ${selectedBB84Photon.eveBit} · Basis ${selectedBB84Photon.eveBasis}`
                        : result.eveEnabled ? 'No Eve measurement data available' : 'Photon passes through the channel'}</span>
                      <small>{result.eveEnabled
                        ? selectedBB84Photon.eveDisturbed
                          ? 'Eve used an incompatible basis; the resent state may differ.'
                          : 'Eve used Alice’s preparation basis for this photon.'
                        : 'No intercept-and-resend operation in this run.'}</small>
                    </div>
                    <b>{result.eveEnabled ? (selectedBB84Photon.eveDisturbed ? 'DISTURBED' : 'MEASURED') : 'BYPASSED'}</b>
                  </div>

                  <div className="quantum-state-connector" />

                  <div className="quantum-state-step bob-step">
                    <span className="quantum-state-step-number">03</span>
                    <div className="quantum-state-step-copy">
                      <strong>Bob measures</strong>
                      <span>{photonState(selectedBB84Photon.bobBit, selectedBB84Photon.bobBasis)} · Bit {selectedBB84Photon.bobBit} · Basis {selectedBB84Photon.bobBasis}</span>
                      <small>{selectedBB84Photon.matched
                        ? 'Bob chose the same basis as Alice.'
                        : 'Bob chose a different basis from Alice.'}</small>
                    </div>
                    <b>MEASURED</b>
                  </div>

                  <div className="quantum-state-connector" />

                  <div className={`quantum-state-step sift-step ${selectedBB84Photon.matched ? 'step-active' : 'step-muted'}`}>
                    <span className="quantum-state-step-number">04</span>
                    <div className="quantum-state-step-copy">
                      <strong>{selectedBB84Photon.matched ? 'Sifting: keep this bit' : 'Sifting: discard this bit'}</strong>
                      <span>{selectedBB84Photon.matched
                        ? selectedBB84Photon.error ? 'Basis matched · bit mismatch' : 'Basis matched · bit agrees'
                        : 'Basis mismatch · excluded from sifted key'}</span>
                      <small>{selectedBB84Photon.matched
                        ? selectedBB84Photon.error
                          ? 'This retained position contributes an observed sifted-key error.'
                          : 'This retained position agrees with Alice’s bit.'
                        : 'Different-basis measurements are removed during basis reconciliation.'}</small>
                    </div>
                    <b>{selectedBB84Photon.matched ? (selectedBB84Photon.error ? 'ERROR' : 'RETAINED') : 'DISCARDED'}</b>
                  </div>
                </div>
                <p className="quantum-state-footnote">Educational model: the trace reports the simulator’s recorded BB84 bits and bases. It is not a physical photon-state measurement.</p>
              </div>
            </div>
          )}
        </section>

                  </div>
        )}

        {activeWorkspace === 'analytics' && (
          <div className="workspace-page"><div className="page-heading"><p className="tag">WORKSPACE / 04</p><h1>QBER Analytics</h1><p>Review the observed sifted-key error rate and sample statistics.</p></div>
{/* STAGE 21 · INTERACTIVE QBER ANALYTICS */}
        <section className="qber-analytics">
          <div className="lab-heading">
            <p className="tag">STAGE 21 · SECURITY TELEMETRY</p>
            <h2>QBER Analytics Dashboard</h2>
            <p>Inspect the observed sifted-key error rate and the sample statistics behind this BB84 run.</p>
          </div>

          {!result ? (
            <div className="monitor-empty">
              <span>▥</span>
              <p>Initialize BB84 to generate analytics from a simulation.</p>
            </div>
          ) : (() => {
            const sifted = result.photons.filter(photon => photon.matched)
            const observedErrors = sifted.filter(photon => photon.error).length
            const observedQber = sifted.length ? (observedErrors / sifted.length) * 100 : 0
            const matchedRate = (sifted.length / result.photons.length) * 100
            const expected = result.eveEnabled ? 25 : 0
            const qberWidth = Math.max(0, Math.min(observedQber, 100))
            return (
              <>
                <div className="qber-analytics-grid">
                  <article className="qber-analytics-card featured">
                    <span>OBSERVED QBER</span>
                    <strong>{observedQber.toFixed(1)}<small>%</small></strong>
                    <div className="analytics-meter"><i style={{ width: `${qberWidth}%` }} /></div>
                    <small>{observedErrors} errors / {sifted.length} sifted bits</small>
                  </article>
                  <article className="qber-analytics-card">
                    <span>SIFTED KEY</span>
                    <strong>{sifted.length}<small> / {result.photons.length}</small></strong>
                    <small>{matchedRate.toFixed(1)}% of transmitted photons retained</small>
                  </article>
                  <article className="qber-analytics-card">
                    <span>EXPECTED REFERENCE</span>
                    <strong>~{expected}<small>%</small></strong>
                    <small>{result.eveEnabled ? 'Ideal full intercept-and-resend expectation' : 'No Eve attack configured'}</small>
                  </article>
                  <article className="qber-analytics-card">
                    <span>INCOMPATIBLE EVE BASES</span>
                    <strong>{result.disturbedPhotons}</strong>
                    <small>{result.eveEnabled ? 'Eve measurements incompatible with Alice basis' : 'Eve is disabled'}</small>
                  </article>
                </div>

                <div className="qber-analytics-detail">
                  <div className="analytics-comparison">
                    <div className="analytics-title-row"><h3>Observed vs reference</h3><span>THIS RUN</span></div>
                    <div className="analytics-bar-row">
                      <label>Observed QBER <b>{observedQber.toFixed(1)}%</b></label>
                      <div className="analytics-track"><i className={observedQber >= 15 ? 'over-limit' : ''} style={{ width: `${qberWidth}%` }} /></div>
                    </div>
                    <div className="analytics-bar-row">
                      <label>Ideal Eve reference <b>~{expected}%</b></label>
                      <div className="analytics-track"><i className="reference-bar" style={{ width: `${expected}%` }} /></div>
                    </div>
                    <div className="analytics-bar-row">
                      <label>Demo alert level <b>15%</b></label>
                      <div className="analytics-track"><i className="threshold-bar" style={{ width: '15%' }} /></div>
                    </div>
                  </div>
                  <div className="analytics-verdict">
                    <span className="tag">SAMPLE ASSESSMENT</span>
                    <h3>{result.securityStatus === 'DISTURBANCE_DETECTED' ? 'Disturbance detected' : result.securityStatus === 'INSUFFICIENT_DATA' ? 'Insufficient sample' : result.securityStatus === 'EVE_DISABLED' ? 'Eve disabled' : 'No strong evidence'}</h3>
                    <p>{result.securityStatus === 'DISTURBANCE_DETECTED'
                      ? 'This run crossed the simulator’s 15% demonstration alert level. Do not accept this simulated key.'
                      : result.securityStatus === 'INSUFFICIENT_DATA'
                        ? 'The sifted sample is too small for the simulator to make a meaningful assessment.'
                        : result.securityStatus === 'EVE_DISABLED'
                          ? 'No intercept-and-resend attacker was enabled for this run.'
                          : 'This sample did not cross the demonstration alert level. That does not prove the channel is secure.'}</p>
                  </div>
                </div>
                <p className="analytics-footnote">Educational estimate only: ideal full intercept-and-resend produces about 25% QBER on sifted bits on average; finite samples fluctuate. The 15% line is a demo alert threshold, not a universal BB84 security threshold.</p>
              </>
            )
          })()}
        </section>

                  </div>
        )}

        {activeWorkspace === 'labs' && (
          <div className="workspace-page"><div className="page-heading"><p className="tag">WORKSPACE / 05</p><h1>Quantum Laboratory</h1><p>Explore polarization, measurement, key generation, protocol steps, and validation tools.</p></div>
{/* QUANTUM LABORATORY */}

        <section className="quantum-lab">

          <div className="lab-heading">
            <p className="tag">INTERACTIVE EXPERIMENT</p>
            <h2>Quantum Laboratory</h2>
            <p>
              Explore the four polarization states used
              in the BB84 quantum cryptography protocol.
              Select a photon to inspect its quantum state.
            </p>
          </div>

          <div className="polarization-grid">

            {POLARIZATION_STATES.map(state => (

              <button
                key={state.id}
                type="button"
                className={`polarization-card ${
                  selectedPhoton === state.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedPhoton(state.id)}
                aria-pressed={selectedPhoton === state.id}
              >

                <span className="photon-symbol">
                  {state.symbol}
                </span>

                <h3>{state.name}</h3>

                <span className="state-basis">
                  {state.basis} BASIS
                </span>

                <p>Bit: {state.bit}</p>

              </button>

            ))}

          </div>

          <div className="photon-inspector">

            <p className="tag">SELECTED PHOTON</p>

            <div className="inspector-content">

              <div className="inspector-symbol">
                {selectedState.symbol}
              </div>

              <div>
                <h3>{selectedState.name}</h3>
                <p>{selectedState.description}</p>
                <p>Polarization: {selectedState.angle}</p>
                <p>Measurement basis: {selectedState.basis}</p>
                <p>Classical bit: {selectedState.bit}</p>
              </div>

              <div className="quantum-ket">
                {selectedState.ket}
              </div>

            </div>

          </div>

        </section>

        <MeasurementLab />
        <KeyGenerationLab result={result} />
        <ErrorCorrectionLab result={result} />
        <ProtocolExplorer />
        <ProjectInfo />
        <ValidationLab result={result} />

                  </div>
        )}

        </main>
        <footer className="app-footer">Q-SHIELD · EDUCATIONAL BB84 SIMULATOR <span>BUILT FOR EXPLORATION</span></footer>
      </div>
    </div>
  )
}

export default App
