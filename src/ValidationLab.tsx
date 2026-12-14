import { useMemo, useState } from 'react'
import { runMonteCarlo, type MonteCarloSummary, type SimulationResult } from './bb84'

interface Props {
  result: SimulationResult | null
}

export default function ValidationLab({ result }: Props) {
  const [trialPhotons, setTrialPhotons] = useState(64)
  const [trialEve, setTrialEve] = useState(true)
  const [trialNoise, setTrialNoise] = useState(0.02)
  const [mcSummary, setMcSummary] = useState<MonteCarloSummary>(() =>
    runMonteCarlo(100, 64, true, 0.02)
  )

  const checks = useMemo(() => {
    if (!result) return []

    const matchedPhotons = result.photons.filter(p => p.matched)
    const calculatedErrors = result.siftedKey.reduce(
      (count, bit, index) => count + (bit !== result.bobKey[index] ? 1 : 0),
      0
    )
    const calculatedQBER =
      result.siftedKey.length > 0
        ? (calculatedErrors / result.siftedKey.length) * 100
        : 0

    const sampleSet = new Set(result.sampleIndices)
    const expectedRemaining = result.siftedKey.length - sampleSet.size

    return [
      {
        name: 'Basis sifting consistency',
        pass: matchedPhotons.length === result.siftedKey.length && result.siftedKey.length === result.bobKey.length,
        detail: `${matchedPhotons.length} matched photons = ${result.siftedKey.length} sifted bits`
      },
      {
        name: 'Sample bit exclusion invariant',
        pass: result.remainingAliceKey.length === expectedRemaining && result.remainingBobKey.length === expectedRemaining,
        detail: `${sampleSet.size} public check bits removed, leaving ${result.remainingAliceKey.length} private bits`
      },
      {
        name: 'QBER mathematical integrity',
        pass: calculatedErrors === result.errors && Math.abs(calculatedQBER - result.qber) < 0.01,
        detail: `${calculatedErrors} / ${result.siftedKey.length} = ${calculatedQBER.toFixed(2)}%`
      }
    ]
  }, [result])

  const executeMonteCarlo = () => {
    setMcSummary(runMonteCarlo(100, trialPhotons, trialEve, trialNoise))
  }

  const maxBucket = Math.max(1, ...mcSummary.histogram.map(b => b.count))

  return (
    <section className="validation-lab">
      <div className="section-heading">
        <span className="eyebrow">STATISTICAL VERIFICATION</span>
        <h2>Monte Carlo &amp; Protocol Validation Lab</h2>
        <p>
          Single small photon batches fluctuate randomly. Run 100 simulated BB84 sessions at once
          to observe finite-key QBER variance and detection reliability.
        </p>
      </div>

      <div className="mc-controls">
        <label>
          <span>Photons per trial</span>
          <select value={trialPhotons} onChange={e => setTrialPhotons(Number(e.target.value))}>
            <option value={32}>32 photons (high variance)</option>
            <option value={64}>64 photons (balanced)</option>
            <option value={128}>128 photons (reliable)</option>
            <option value={256}>256 photons (tight distribution)</option>
          </select>
        </label>

        <label>
          <span>Natural channel noise</span>
          <select value={trialNoise} onChange={e => setTrialNoise(Number(e.target.value))}>
            <option value={0}>0% (ideal noiseless)</option>
            <option value={0.02}>2% (realistic fiber)</option>
            <option value={0.05}>5% (noisy link)</option>
          </select>
        </label>

        <label>
          <span>Eve intercept-and-resend</span>
          <select value={trialEve ? 'on' : 'off'} onChange={e => setTrialEve(e.target.value === 'on')}>
            <option value="on">Active (100% intercept)</option>
            <option value="off">Disabled</option>
          </select>
        </label>

        <button type="button" className="simulate" onClick={executeMonteCarlo}>
          Run 100 Trials →
        </button>
      </div>

      <div className="basis-summary">
        <div>
          <span>Mean QBER (100 runs)</span>
          <strong>{mcSummary.meanQber.toFixed(1)}%</strong>
        </div>
        <div>
          <span>QBER Range (Min – Max)</span>
          <strong>{mcSummary.minQber.toFixed(1)}% – {mcSummary.maxQber.toFixed(1)}%</strong>
        </div>
        <div>
          <span>Alert detection rate (&ge;15%)</span>
          <strong>{mcSummary.detectionRate.toFixed(0)}%</strong>
        </div>
        <div>
          <span>Avg sifted bits</span>
          <strong>{mcSummary.meanSiftedBits.toFixed(1)}</strong>
        </div>
      </div>

      <div className="mc-histogram">
        <div className="analytics-title-row">
          <h3>QBER Distribution Across {mcSummary.trials} Runs</h3>
          <span>{mcSummary.photonCount} PHOTONS / RUN</span>
        </div>
        {mcSummary.histogram.map(bucket => (
          <div className="analytics-bar-row" key={bucket.label}>
            <label>
              <span>{bucket.label}</span>
              <b>{bucket.count} runs</b>
            </label>
            <div className="analytics-track">
              <i
                className={bucket.label.startsWith('15') || bucket.label.startsWith('25') || bucket.label.startsWith('35') ? 'over-limit' : ''}
                style={{ width: `${(bucket.count / maxBucket) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {result && (
        <div className="validation-checks">
          <h3>Latest Simulation Invariants (Run #{result.runId})</h3>
          {checks.map((check, index) => (
            <div className="validation-check" key={check.name}>
              <span className={check.pass ? 'check-pass' : 'check-fail'}>
                {check.pass ? 'PASS' : 'FAIL'}
              </span>
              <div>
                <strong>{index + 1}. {check.name}</strong>
                <p>{check.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
