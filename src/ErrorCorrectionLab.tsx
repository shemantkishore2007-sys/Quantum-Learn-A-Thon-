import { useEffect, useState } from 'react'
import type { SimulationResult } from './bb84'

interface Props {
  result: SimulationResult | null
}

function toeplitzHash(input: number[]) {
  if (input.length < 2) return null

  const outputLength = Math.floor(input.length / 2)
  const raw = new Uint8Array(input.length + outputLength - 1)
  window.crypto.getRandomValues(raw)
  const seedBits = Array.from(raw, byte => byte & 1)

  const output: number[] = []

  for (let row = 0; row < outputLength; row++) {
    let bit = 0
    for (let col = 0; col < input.length; col++) {
      const seedIndex = col - row + outputLength - 1
      bit ^= input[col] & seedBits[seedIndex]
    }
    output.push(bit)
  }

  return {
    bits: output,
    seed: seedBits.join('')
  }
}

function ErrorCorrectionLab({ result }: Props) {
  const [processed, setProcessed] = useState(false)
  const [correctedKey, setCorrectedKey] = useState<number[]>([])
  const [compressedKey, setCompressedKey] = useState<number[]>([])
  const [seed, setSeed] = useState('')

  useEffect(() => {
    setProcessed(false)
    setCorrectedKey([])
    setCompressedKey([])
    setSeed('')
  }, [result])

  const runProcessing = () => {
    if (!result || result.siftedKey.length < 2) return

    const corrected = [...result.bobKey]
    for (let i = 0; i < result.siftedKey.length; i++) {
      if (corrected[i] !== result.siftedKey[i]) {
        corrected[i] = result.siftedKey[i]
      }
    }

    setCorrectedKey(corrected)

    const hashed = toeplitzHash(corrected)
    if (!hashed) return

    setCompressedKey(hashed.bits)
    setSeed(hashed.seed)
    setProcessed(true)
  }

  const reset = () => {
    setProcessed(false)
    setCorrectedKey([])
    setCompressedKey([])
    setSeed('')
  }

  if (!result) {
    return (
      <section className="error-correction-lab">
        <p className="tag">Process · Teaching compressor</p>
        <h2>Error Correction & Privacy Amplification</h2>
        <p>Run a BB84 simulation to begin processing.</p>
      </section>
    )
  }

  const mismatchCount = result.siftedKey.filter(
    (bit, index) => bit !== result.bobKey[index]
  ).length

  return (
    <section className="error-correction-lab">

      <div className="lab-heading">
        <p className="tag">Process · Teaching compressor</p>
        <h2>Error Correction & Privacy Amplification</h2>
        <p>
          This step is a classroom sketch: Bob’s bits are copied
          from Alice, which leaks the key, then a random binary
          Toeplitz matrix shortens the string. It is not a secure
          QKD stack.
        </p>
      </div>

      <div className="key-step">
        <span className="step-number">01</span>
        <div>
          <h3>Error detection</h3>
          <p>
            Compare Alice’s and Bob’s sifted keys to identify
            positions where their bits disagree.
          </p>
        </div>
      </div>

      <div className="correction-stat">
        <div>
          <span>Sifted key length</span>
          <strong>{result.siftedKey.length}</strong>
        </div>
        <div>
          <span>Detected mismatches</span>
          <strong>{mismatchCount}</strong>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">02</span>
        <div>
          <h3>Insecure teaching reconciliation</h3>
          <p>
            Bob’s mismatched bits are overwritten with Alice’s
            bits. A real protocol must not do this.
          </p>
        </div>
      </div>

      <div className="reconciliation-box">
        <p>
          {processed
            ? 'Bob’s demonstration key has been overwritten to match Alice.'
            : 'Waiting for reconciliation...'}
        </p>
        {processed && (
          <>
            <span>Reconciled key</span>
            <div className="processed-bits">
              {correctedKey.join('')}
            </div>
          </>
        )}
      </div>

      <div className="key-step">
        <span className="step-number">03</span>
        <div>
          <h3>Toy Toeplitz compressor</h3>
          <p>
            A random 0/1 Toeplitz matrix maps the reconciled
            bits to a shorter string. Real security needs leakage
            accounting and a proven privacy-amplification bound.
          </p>
        </div>
      </div>

      <div className="privacy-box">
        <div>
          <span>Input length</span>
          <strong>{result.siftedKey.length} bits</strong>
        </div>
        <div>
          <span>Output length</span>
          <strong>
            {processed ? compressedKey.length : '—'} bits
          </strong>
        </div>
        <div>
          <span>Compression</span>
          <strong>50% target</strong>
        </div>
      </div>

      {processed && (
        <div className="reconciliation-box">
          <span>Toy hash output</span>
          <div className="processed-bits">
            {compressedKey.join('')}
          </div>
          <span>Random binary Toeplitz seed</span>
          <div className="seed-display">
            {seed}
          </div>
        </div>
      )}

      <div className="processing-actions">
        <button
          type="button"
          className="simulate"
          onClick={runProcessing}
          disabled={result.siftedKey.length < 2}
        >
          {processed
            ? 'Generate new demonstration'
            : 'Run key processing'}
        </button>

        {processed && (
          <button type="button" className="reset-processing" onClick={reset}>
            Reset
          </button>
        )}
      </div>

      <div className="security-disclaimer">
        <h3>Important security note</h3>
        <p>
          This is a teaching model, not a deployable QKD system.
          Reconciliation here copies Alice’s bits and therefore
          leaks the key. The Toeplitz step only illustrates
          compression.
        </p>
      </div>

    </section>
  )
}

export default ErrorCorrectionLab
