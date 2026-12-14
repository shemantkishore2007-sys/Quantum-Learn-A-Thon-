import { useState } from 'react'
import './App.css'
import { POLARIZATION_STATES, type PolarizationId } from './polarization'

type Basis = '+' | '×'

export default function MeasurementLab() {
  const [photon, setPhoton] = useState<PolarizationId>('H')
  const [basis, setBasis] = useState<Basis>('+')
  const [measurement, setMeasurement] = useState<{
    bit: number
    collapsed: PolarizationId
    probability: number
  } | null>(null)

  const selected = POLARIZATION_STATES.find(s => s.id === photon)!

  const measurePhoton = () => {
    const sameBasis = selected.basis === basis
    const bit = sameBasis
      ? selected.bit
      : Math.random() < 0.5 ? 0 : 1

    const collapsed: PolarizationId = basis === '+'
      ? bit === 0 ? 'H' : 'V'
      : bit === 0 ? 'D' : 'A'

    setMeasurement({
      bit,
      collapsed,
      probability: sameBasis ? 100 : 50
    })
  }

  const collapsedState = measurement
    ? POLARIZATION_STATES.find(s => s.id === measurement.collapsed)!
    : null

  return (
    <section className="measurement-lab" id="learn-measure">

      <div className="lab-heading">
        <p className="tag">Learn · Measurement</p>
        <h2>Bob’s Measurement Lab</h2>
        <p>
          A photon has a direction. Bob picks a pair of allowed
          directions (a basis). If he picks Alice’s pair, he
          reads her bit. If he picks the other pair, the result
          is a coin flip and the photon changes.
        </p>
      </div>

      <div className="measurement-panel">
        <h3>01 · Alice’s prepared photon</h3>
        <div className="measurement-states">
          {POLARIZATION_STATES.map(state => (
            <button
              type="button"
              key={state.id}
              className={`measurement-state ${
                photon === state.id ? 'selected' : ''
              }`}
              aria-pressed={photon === state.id}
              onClick={() => {
                setPhoton(state.id)
                setMeasurement(null)
              }}
            >
              <span>{state.symbol}</span>
              <strong>{state.name}</strong>
              <small>{state.basis} basis · Bit {state.bit} · {state.angle}</small>
            </button>
          ))}
        </div>

        <h3>02 · Bob chooses his measurement basis</h3>
        <div className="basis-options">
          <button
            type="button"
            className={basis === '+' ? 'basis-active' : ''}
            aria-pressed={basis === '+'}
            onClick={() => {
              setBasis('+')
              setMeasurement(null)
            }}
          >
            + Rectilinear (↔ and ↕)
          </button>
          <button
            type="button"
            className={basis === '×' ? 'basis-active' : ''}
            aria-pressed={basis === '×'}
            onClick={() => {
              setBasis('×')
              setMeasurement(null)
            }}
          >
            × Diagonal (↗ and ↘)
          </button>
        </div>

        <button
          type="button"
          className="measure-button"
          onClick={measurePhoton}
        >
          Measure photon
        </button>
      </div>

      <div className="measurement-result">
        <h3>03 · Measurement result</h3>
        {!measurement ? (
          <p className="measurement-waiting">
            Waiting for Bob to measure the photon...
          </p>
        ) : (
          <div className="measurement-output">
            <div className="output-card">
              <span>Measured bit</span>
              <strong>{measurement.bit}</strong>
            </div>
            <div className="output-card">
              <span>Probability of this outcome</span>
              <strong>{measurement.probability}%</strong>
            </div>
            <div className="output-card">
              <span>Collapsed photon</span>
              <strong>{collapsedState?.symbol}</strong>
              <small>{collapsedState?.name}</small>
            </div>
            <div className={`measurement-verdict ${
              selected.basis === basis ? 'correct-match' : 'random-match'
            }`}>
              {selected.basis === basis
                ? 'Matching bases: the bit is certain.'
                : 'Different bases: the bit is random, and the photon is now in Bob’s basis.'}
            </div>
          </div>
        )}
      </div>

      <p className="measurement-note">
        Encoding used everywhere in Q-SHIELD: + bit 0 = Horizontal ↔,
        + bit 1 = Vertical ↕, × bit 0 = Diagonal ↗, × bit 1 = Anti-diagonal ↘.
      </p>
    </section>
  )
}
