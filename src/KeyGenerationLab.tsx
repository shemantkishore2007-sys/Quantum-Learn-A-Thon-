import {
  DEMO_ALERT_QBER,
  securityExplanation,
  securityHeadline,
  type SimulationResult
} from './bb84'

interface Props {
  result: SimulationResult | null
  onRunSimulation?: () => void
}

function KeyGenerationLab({ result, onRunSimulation }: Props) {
  if (!result) {
    return (
      <section className="key-lab" id="process">
        <p className="tag">PROCESS · BASIS SIFTING</p>
        <h2>Sifted Key Laboratory</h2>
        <p>
          Run a BB84 simulation to watch Alice and Bob compare measurement bases,
          discard mismatched positions, and sacrifice a random check sample.
        </p>
        <div className="key-empty">
          <p>Waiting for photon transmission...</p>
          {onRunSimulation && (
            <button type="button" className="simulate" onClick={onRunSimulation}>
              Run BB84 Simulation →
            </button>
          )}
        </div>
      </section>
    )
  }

  const sampleIndices = result.sampleIndices
  const sampleErrors = sampleIndices.filter(
    index => result.siftedKey[index] !== result.bobKey[index]
  ).length

  const sampleQber = sampleIndices.length > 0
    ? (sampleErrors / sampleIndices.length) * 100
    : 0

  const accepted = result.securityStatus === 'EVE_DISABLED'
    || result.securityStatus === 'NO_STRONG_EVIDENCE'

  const bitString = (bits: number[]) =>
    bits.length > 0 ? bits.join('') : 'No bits available'

  return (
    <section className="key-lab">
      <div className="lab-heading">
        <p className="tag">PROCESS · BASIS SIFTING</p>
        <h2>Sifted Key Laboratory</h2>
        <p>
          Alice and Bob announce their basis choices in public (never their bit values),
          keep matching positions, and publicly sacrifice a random 25% check sample to
          estimate QBER. Revealed sample bits are permanently discarded before error correction.
        </p>
      </div>

      <div className="key-step">
        <span className="step-number">01</span>
        <div>
          <h3>Basis reconciliation</h3>
          <p>
            Positions where Alice and Bob chose different bases (+ vs ×) are thrown away.
          </p>
        </div>
      </div>

      <div className="basis-summary">
        <div>
          <span>Photons transmitted</span>
          <strong>{result.photons.length}</strong>
        </div>
        <div>
          <span>Matching bases (Sifted)</span>
          <strong>{result.siftedPhotons}</strong>
        </div>
        <div>
          <span>Sample bits sacrificed</span>
          <strong>{sampleIndices.length}</strong>
        </div>
        <div>
          <span>Private bits kept for EC</span>
          <strong>{result.remainingAliceKey.length}</strong>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">02</span>
        <div>
          <h3>Sifted key extraction</h3>
          <p>
            Full sifted bit strings before sample removal (mismatches indicate interference or noise).
          </p>
        </div>
      </div>

      <div className="key-display">
        <div className="key-person">
          <h4>Alice’s sifted key ({result.siftedKey.length} bits)</h4>
          <div className="bit-string">{bitString(result.siftedKey)}</div>
        </div>

        <div className="key-person">
          <h4>Bob’s sifted key ({result.bobKey.length} bits)</h4>
          <div className="bit-string">{bitString(result.bobKey)}</div>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">03</span>
        <div>
          <h3>Public sample check (discarded afterwards)</h3>
          <p>
            Alice and Bob compare {sampleIndices.length} random sifted positions in public.
            Because Eve could read those public announcements, these bits are removed,
            leaving <strong>{result.remainingAliceKey.length} private bits</strong> for Error Correction.
          </p>
        </div>
      </div>

      <div className="sample-summary">
        <div>
          <span>Sample bits revealed</span>
          <strong>{sampleIndices.length}</strong>
        </div>
        <div>
          <span>Sample errors</span>
          <strong>{sampleErrors}</strong>
        </div>
        <div>
          <span>Sample QBER</span>
          <strong>{sampleQber.toFixed(1)}%</strong>
        </div>
        <div>
          <span>Full sifted QBER</span>
          <strong>{result.qber.toFixed(1)}%</strong>
        </div>
      </div>

      <div className="sample-table-wrap">
        <table className="sample-table">
          <thead>
            <tr>
              <th>Sifted Index</th>
              <th>Alice</th>
              <th>Bob</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {sampleIndices.map(index => {
              const aliceBit = result.siftedKey[index]
              const bobBit = result.bobKey[index]
              const match = aliceBit === bobBit

              return (
                <tr key={index}>
                  <td>#{index + 1}</td>
                  <td>{aliceBit}</td>
                  <td>{bobBit}</td>
                  <td>
                    <span className={match ? 'sample-match' : 'sample-error'}>
                      {match ? 'MATCH (DISCARDED)' : 'ERROR (DISCARDED)'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="key-step">
        <span className="step-number">04</span>
        <div>
          <h3>QBER gate decision</h3>
          <p>
            Evaluated against the {DEMO_ALERT_QBER}% demonstration alert threshold (minimum 8 sifted bits when Eve is active).
          </p>
        </div>
      </div>

      <div className={`key-decision ${accepted ? 'key-accepted' : 'key-rejected'}`}>
        <h3>{securityHeadline(result.securityStatus)}</h3>
        <p>{securityExplanation(result.securityStatus)}</p>
      </div>
    </section>
  )
}

export default KeyGenerationLab
