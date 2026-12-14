import { useState } from 'react'
import {
  applyToeplitzWithSeed,
  decryptWithDerivedAesGcm,
  encryptWithDerivedAesGcm,
  runCascadeErrorCorrection,
  toeplitzPrivacyAmplification,
  type AesGcmDemoPayload,
  type ErrorCorrectionOutcome,
  type PrivacyAmplificationOutcome,
  type SimulationResult
} from './bb84'

interface Props {
  result: SimulationResult | null
  onRunSimulation?: () => void
}

function ErrorCorrectionLab({ result, onRunSimulation }: Props) {
  const [ecOutcome, setEcOutcome] = useState<ErrorCorrectionOutcome | null>(null)
  const [paOutcome, setPaOutcome] = useState<PrivacyAmplificationOutcome | null>(null)
  const [secretMessage, setSecretMessage] = useState('QUANTUM SHIELD READY')
  const [aesPayload, setAesPayload] = useState<AesGcmDemoPayload | null>(null)
  const [bobDecrypted, setBobDecrypted] = useState<string | null>(null)
  const [aesStatus, setAesStatus] = useState<string>('')

  if (!result) {
    return (
      <section className="error-correction-lab">
        <p className="tag">POST-PROCESSING · CASCADE &amp; PRIVACY AMPLIFICATION</p>
        <h2>Error Correction, Privacy Amplification &amp; AES-GCM Demo</h2>
        <p>Run a BB84 simulation to reconcile remaining private bits and test browser AES-GCM encryption.</p>
        {onRunSimulation && (
          <button type="button" className="simulate" onClick={onRunSimulation}>
            Run BB84 Simulation →
          </button>
        )}
      </section>
    )
  }

  const alicePrivate = result.remainingAliceKey
  const bobPrivate = result.remainingBobKey
  const mismatchCount = alicePrivate.filter((bit, idx) => bit !== bobPrivate[idx]).length

  const keyAborted =
    result.securityStatus === 'DISTURBANCE_DETECTED' ||
    result.securityStatus === 'INSUFFICIENT_DATA'

  const runProcessing = () => {
    if (alicePrivate.length < 2) return
    const ec = runCascadeErrorCorrection(alicePrivate, bobPrivate)
    const pa = toeplitzPrivacyAmplification(alicePrivate, ec.leakedParityBits)
    setEcOutcome(ec)
    setPaOutcome(pa)
    setAesPayload(null)
    setBobDecrypted(null)
    setAesStatus('')
  }

  const reset = () => {
    setEcOutcome(null)
    setPaOutcome(null)
    setAesPayload(null)
    setBobDecrypted(null)
    setAesStatus('')
  }

  const runAesDemo = async () => {
    if (!paOutcome || !ecOutcome || keyAborted) return
    const bobFinalPa = applyToeplitzWithSeed(
      ecOutcome.reconciledKey,
      paOutcome.seed,
      paOutcome.outputLength
    )
    try {
      const encrypted = await encryptWithDerivedAesGcm(secretMessage, paOutcome.compressedBits)
      setAesPayload(encrypted)
      try {
        const decrypted = await decryptWithDerivedAesGcm(encrypted, bobFinalPa)
        setBobDecrypted(decrypted)
        setAesStatus('VERIFIED: Bob decrypted Alice’s message via AES-GCM with his derived key.')
      } catch {
        setBobDecrypted(null)
        setAesStatus('DECRYPTION FAILED: Bob’s key still had residual bit errors, so AES-GCM rejected the ciphertext.')
      }
    } catch (err) {
      setAesStatus(err instanceof Error ? err.message : 'Web Crypto AES-GCM is unavailable.')
    }
  }

  return (
    <section className="error-correction-lab">
      <div className="lab-heading">
        <p className="tag">POST-PROCESSING · CASCADE &amp; PRIVACY AMPLIFICATION</p>
        <h2>Error Correction, Privacy Amplification &amp; AES-GCM Demo</h2>
        <p>
          Operating strictly on the <strong>{alicePrivate.length} remaining private bits</strong> (after discarding
          the {result.sampleIndices.length} publicly compared check bits), Alice and Bob fix discrepancies via
          block-parity checks (Cascade-style), subtract the leaked parity bits, and compress the key with a
          Toeplitz hash.
        </p>
      </div>

      <div className="key-step">
        <span className="step-number">01</span>
        <div>
          <h3>Private key input (public sample excluded)</h3>
          <p>
            Publicly revealed sample positions are permanently removed before reconciliation so they never become secret key material.
          </p>
        </div>
      </div>

      <div className="correction-stat">
        <div>
          <span>Remaining private bits</span>
          <strong>{alicePrivate.length}</strong>
        </div>
        <div>
          <span>Remaining mismatches</span>
          <strong>{mismatchCount}</strong>
        </div>
        <div>
          <span>Sample bits excluded</span>
          <strong>{result.sampleIndices.length}</strong>
        </div>
      </div>

      <div className="key-step">
        <span className="step-number">02</span>
        <div>
          <h3>Cascade-style block parity reconciliation</h3>
          <p>
            Alice never copies raw key bits to Bob. They exchange only block parities and run binary search on
            mismatched blocks, counting every revealed parity bit as information leaked to an eavesdropper.
          </p>
        </div>
      </div>

      <div className="reconciliation-box">
        {!ecOutcome ? (
          <p>Click &ldquo;Run Cascade &amp; Key Extraction&rdquo; below to reconcile Bob’s {bobPrivate.length} private bits.</p>
        ) : (
          <>
            <div className="cascade-passes">
              {ecOutcome.passes.map(pass => (
                <div className="cascade-pass-row" key={pass.pass}>
                  <strong>Pass {pass.pass} (block size {pass.blockSize})</strong>
                  <span>{pass.blocksChecked} blocks · {pass.parityMismatches} parity mismatches · {pass.bitsCorrected} fixed · {pass.leakedBits} parity bits leaked</span>
                </div>
              ))}
            </div>
            <div className="correction-stat">
              <div>
                <span>Total parity bits leaked</span>
                <strong>{ecOutcome.leakedParityBits}</strong>
              </div>
              <div>
                <span>Post-EC mismatches</span>
                <strong>{ecOutcome.remainingMismatches}</strong>
              </div>
            </div>
            <span>Bob’s reconciled bit string</span>
            <div className="processed-bits">{ecOutcome.reconciledKey.join('')}</div>
          </>
        )}
      </div>

      <div className="key-step">
        <span className="step-number">03</span>
        <div>
          <h3>Toeplitz privacy amplification</h3>
          <p>
            A Web Crypto random binary Toeplitz matrix compresses the reconciled bits to remove partial knowledge
            leaked during parity checks.
          </p>
        </div>
      </div>

      <div className="privacy-box">
        <div>
          <span>Input private bits</span>
          <strong>{alicePrivate.length} bits</strong>
        </div>
        <div>
          <span>Parity leakage tracked</span>
          <strong>{ecOutcome ? `${ecOutcome.leakedParityBits} bits` : '—'}</strong>
        </div>
        <div>
          <span>Final compressed key</span>
          <strong>{paOutcome ? `${paOutcome.outputLength} bits` : '—'}</strong>
        </div>
      </div>

      {paOutcome && (
        <div className="reconciliation-box">
          <span>Final simulated key ({paOutcome.outputLength} bits)</span>
          <div className="processed-bits">{paOutcome.compressedBits.join('')}</div>
          <span>Random binary Toeplitz seed</span>
          <div className="seed-display">{paOutcome.seed}</div>
        </div>
      )}

      <div className="processing-actions">
        <button
          type="button"
          className="simulate"
          onClick={runProcessing}
          disabled={alicePrivate.length < 2}
        >
          {ecOutcome ? 'Re-run Cascade & Privacy Amplification' : 'Run Cascade & Key Extraction'}
        </button>

        {ecOutcome && (
          <button type="button" className="reset-processing" onClick={reset}>
            Reset
          </button>
        )}
      </div>

      {paOutcome && (
        <div className={`encryption-demo ${keyAborted ? 'encryption-aborted' : ''}`}>
          <div className="key-step">
            <span className="step-number">04</span>
            <div>
              <h3>Browser Web Crypto AES-GCM Demonstration</h3>
              <p>
                {keyAborted
                  ? `Encryption disabled: this run is marked "${result.securityStatus}" (QBER ${result.qber.toFixed(1)}%). A QKD protocol aborts rather than encrypting with a compromised or undersized key.`
                  : 'Derives a 256-bit AES-GCM key via SHA-256 from the privacy-amplified bits to demonstrate authenticated encryption in your browser. This is an educational demo, not a production QKD link.'}
              </p>
            </div>
          </div>

          <label className="message-input-label" htmlFor="qkd-secret-msg">
            ALICE’S TEST MESSAGE
          </label>
          <div className="photon-picker-controls">
            <input
              id="qkd-secret-msg"
              type="text"
              className="message-input"
              value={secretMessage}
              onChange={e => setSecretMessage(e.target.value)}
              maxLength={64}
              disabled={keyAborted}
            />
            <button
              type="button"
              className="simulate"
              disabled={keyAborted || !secretMessage.trim()}
              onClick={runAesDemo}
            >
              Encrypt &amp; Decrypt (AES-GCM) →
            </button>
          </div>

          {aesPayload && (
            <div className="encryption-results">
              <div>
                <span>Random 96-bit IV (Hex)</span>
                <code>{aesPayload.ivHex}</code>
              </div>
              <div>
                <span>AES-GCM Ciphertext + Auth Tag (Hex)</span>
                <code>{aesPayload.ciphertextHex}</code>
              </div>
              <div>
                <span>Bob’s Decrypted Output</span>
                <code>{bobDecrypted ?? 'Authentication failed (key mismatch)'}</code>
              </div>
            </div>
          )}
          {aesStatus && <p className="educational-note">{aesStatus}</p>}
        </div>
      )}

      <div className="security-disclaimer">
        <h3>Educational scope note</h3>
        <p>
          This educational demonstration models sample removal, multi-pass block-parity leakage accounting,
          Toeplitz compression, and browser Web Crypto AES-GCM. It is not a certified or production QKD stack.
        </p>
      </div>
    </section>
  )
}

export default ErrorCorrectionLab
