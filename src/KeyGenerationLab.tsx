import { useMemo } from 'react'
import {
  DEMO_ALERT_QBER,
  securityExplanation,
  securityHeadline,
  type SimulationResult
} from './bb84'

interface Props {
  result: SimulationResult | null
}

function KeyGenerationLab({ result }: Props) {
  const sampleIndices = useMemo(() => {
    if (!result) return []

    const indices = result.siftedKey.map((_, index) => index)

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }

    const sampleSize = Math.ceil(indices.length * 0.25)
    return indices.slice(0, sampleSize).sort((a, b) => a - b)
  }, [result])

  if (!result) {
    return (
      <section className="key-lab" id="process">
        <p className="tag">Process · Sifting</p>
        <h2>Sifted Key Laboratory</h2>
        <p>
          Run a BB84 simulation to generate Alice and Bob’s
          measurement data.
        </p>
        <div className="key-empty">
          Waiting for photon transmission...
        </div>
      </section>
    )
  }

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
        <p className="tag">Process · Sifting</p>
        <h2>Sifted Key Laboratory</h2>
        <p>
          Alice and Bob compare measurement bases in public,
          keep matching positions, and look at a random sample
          of bits. The accept/reject line uses the same rule
          as the simulator: full sifted QBER against a 15%
          demonstration alert, not this sample alone.
        </p>
      </div>

      <div className="key-step">
        <span className="step-number">01</span>
        <div>
          <h3>Basis reconciliation</h3>
          <p>
            They announce “I used + or × here,” never the secret
            bit values. Positions with different bases are thrown away.
          </p>
        </div>
      </div>

      <div className="basis-summary">
        <div>
          <span>Photons transmitted</span>
          <strong>{result.photons.length}</strong>
        </div>
        <div>
          <span>Matching bases</span>
          <strong>{result.siftedPhotons}</strong>
        </div>
        <div>
          <span>Discarded measurements</span>
          <strong>
            {result.photons.length - result.siftedPhotons}
          </strong>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">02</span>
        <div>
          <h3>Sifted key extraction</h3>
          <p>
            Only measurements made using matching bases
            are retained.
          </p>
        </div>
      </div>

      <div className="key-display">
        <div className="key-person">
          <h4>Alice’s sifted key</h4>
          <div className="bit-string">
            {bitString(result.siftedKey)}
          </div>
        </div>

        <div className="key-person">
          <h4>Bob’s sifted key</h4>
          <div className="bit-string">
            {bitString(result.bobKey)}
          </div>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">03</span>
        <div>
          <h3>Sample error estimate</h3>
          <p>
            A randomly selected portion of the sifted bits
            is compared in public. Those revealed bits must
            not be kept as secret key. This sample is a teaching
            sketch; the dashboard verdict uses the full sifted QBER.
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
              <th>Position</th>
              <th>Alice</th>
              <th>Bob</th>
              <th>Comparison</th>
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
                    <span className={
                      match ? 'sample-match' : 'sample-error'
                    }>
                      {match ? 'MATCH' : 'ERROR'}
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
          <h3>Simulator security decision</h3>
          <p>
            Same rule as Inspect: {DEMO_ALERT_QBER}% demonstration
            alert on the full sifted key, with at least 8 kept bits
            when Eve is on.
          </p>
        </div>
      </div>

      <div className={`key-decision ${
        accepted ? 'key-accepted' : 'key-rejected'
      }`}>
        <h3>{securityHeadline(result.securityStatus)}</h3>
        <p>{securityExplanation(result.securityStatus)}</p>
      </div>

      <div className="privacy-note">
        <h4>What happens next?</h4>
        <p>
          In a complete BB84 implementation, Alice and Bob
          also perform authenticated error correction and
          privacy amplification. The remaining key must not
          be treated as secure merely because this demonstration
          did not raise an alert.
        </p>
      </div>

    </section>
  )
}

export default KeyGenerationLab
