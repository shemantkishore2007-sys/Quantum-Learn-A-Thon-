
import { useState } from 'react'

const steps = [
  {
    title: 'Alice prepares photons',
    tag: 'PREPARATION',
    description:
      'Alice generates random classical bits and randomly selects a polarization basis for each photon.',
    detail:
      'Rectilinear (+): H represents 0 and V represents 1. Diagonal (×): D represents 0 and A represents 1.',
    example: 'Bit 0 + basis + → H polarization',
  },
  {
    title: 'Bob measures photons',
    tag: 'MEASUREMENT',
    description:
      'Bob receives the photons and independently chooses a random measurement basis.',
    detail:
      'If Bob chooses Alice’s basis, the result is deterministic. If he chooses the other basis, the result is random.',
    example: 'Alice sends H, Bob measures using + → result 0',
  },
  {
    title: 'Basis reconciliation',
    tag: 'SIFTING',
    description:
      'Alice and Bob publicly compare their basis choices, not their actual bit values.',
    detail:
      'They retain positions where their bases match and discard positions where they differ.',
    example: 'Alice: + × + × | Bob: + + + × → Keep: 1, 3, 4',
  },
  {
    title: 'Eve attempts interception',
    tag: 'EAVESDROPPING',
    description:
      'Eve intercepts photons, measures them using a randomly chosen basis, and resends replacement photons.',
    detail:
      'When Eve chooses an incompatible basis, her measurement can disturb the quantum state and introduce errors.',
    example: 'Ideal intercept-and-resend produces an expected 25% QBER on sifted bits.',
  },
  {
    title: 'Estimate QBER',
    tag: 'SECURITY CHECK',
    description:
      'Alice and Bob publicly compare a randomly selected sample of their sifted bits.',
    detail:
      'They calculate the Quantum Bit Error Rate. A high error rate can indicate interference or noise.',
    example: 'QBER = (sample errors / sample bits) × 100',
  },
]

export default function ProtocolExplorer() {
  const [active, setActive] = useState(0)
  const step = steps[active]

  return (
    <section className="protocol-explorer">
      <div className="section-heading">
        <span className="eyebrow">LEARN THE PROTOCOL</span>
        <h2>BB84 Protocol Explorer</h2>
        <p>Follow the journey of a quantum key, one step at a time.</p>
      </div>

      <div className="protocol-step-list">
        {steps.map((item, index) => (
          <button
            key={item.title}
            className={`protocol-step ${active === index ? 'active' : ''}`}
            onClick={() => setActive(index)}
          >
            <span className="protocol-step-number">{index + 1}</span>
            <span>{item.title}</span>
          </button>
        ))}
      </div>

      <div className="protocol-detail">
        <span className="eyebrow">{step.tag}</span>
        <h3>{step.title}</h3>
        <p>{step.description}</p>
        <div className="protocol-info">
          <strong>How it works</strong>
          <p>{step.detail}</p>
        </div>
        <div className="protocol-example">
          <strong>Example</strong>
          <p>{step.example}</p>
        </div>

        <div className="protocol-navigation">
          <button
            disabled={active === 0}
            onClick={() => setActive(active - 1)}
          >
            Previous
          </button>
          <span>STEP {active + 1} / {steps.length}</span>
          <button
            disabled={active === steps.length - 1}
            onClick={() => setActive(active + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
