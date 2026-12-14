
import { useMemo } from 'react'
import type { SimulationResult } from './bb84'

interface Props {
  result: SimulationResult | null
}

export default function ValidationLab({ result }: Props) {
  const checks = useMemo(() => {
    if (!result) return []

    const matchedPhotons = result.photons.filter(p => p.matched)
    const calculatedErrors = result.siftedKey.reduce(
      (count, bit, index) =>
        count + (bit !== result.bobKey[index] ? 1 : 0),
      0
    )

    const calculatedQBER =
      result.siftedKey.length > 0
        ? (calculatedErrors / result.siftedKey.length) * 100
        : 0

    return [
      {
        name: 'Photon generation',
        pass: result.photons.length > 0,
        detail: `${result.photons.length} photons generated`
      },
      {
        name: 'Basis reconciliation',
        pass: matchedPhotons.length === result.siftedKey.length,
        detail: `${matchedPhotons.length} matching bases`
      },
      {
        name: 'Sifted key consistency',
        pass: result.siftedKey.length === result.bobKey.length,
        detail: `${result.siftedKey.length} Alice bits / ${result.bobKey.length} Bob bits`
      },
      {
        name: 'Error calculation',
        pass: calculatedErrors === result.errors,
        detail: `${calculatedErrors} mismatches detected`
      },
      {
        name: 'QBER calculation',
        pass: Math.abs(calculatedQBER - result.qber) < 0.01,
        detail: `Calculated ${calculatedQBER.toFixed(2)}% / Reported ${result.qber.toFixed(2)}%`
      }
    ]
  }, [result])

  const passed = checks.filter(check => check.pass).length

  return (
    <section className="validation-lab">
      <div className="section-heading">
        <span className="eyebrow">SYSTEM VERIFICATION</span>
        <h2>Q-SHIELD Validation Lab</h2>
        <p>Checking the consistency of the latest BB84 simulation.</p>
      </div>

      {!result ? (
        <div className="validation-empty">
          Initialize a BB84 simulation to run validation checks.
        </div>
      ) : (
        <>
          <div className="validation-summary">
            <strong>{passed}/{checks.length}</strong>
            <span>validation checks passed</span>
          </div>

          <div className="validation-checks">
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

          <p className="validation-note">
            These checks verify internal simulation consistency.
            They do not constitute a formal proof of quantum
            cryptographic security.
          </p>
        </>
      )}
    </section>
  )
}
