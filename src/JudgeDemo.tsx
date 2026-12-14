
import { useState } from 'react'

const demoSteps = [
  {
    title: 'Introduce Q-SHIELD',
    action: 'Show the dashboard and Alice → Eve → Bob communication flow.',
    script:
      'Q-SHIELD is an educational simulator of BB84, a quantum key distribution protocol. It demonstrates how quantum measurement can reveal eavesdropping.',
  },
  {
    title: 'Run a normal transmission',
    action: 'Make sure Eve is OFF. Click Initialize BB84 Simulation.',
    script:
      'First, Alice sends quantum states to Bob without an eavesdropper. They independently choose measurement bases and later reconcile those bases.',
  },
  {
    title: 'Explore the sifted key',
    action: 'Scroll to the Sifted Key Laboratory.',
    script:
      'Alice and Bob keep only the positions where their bases match. They can then compare a sample of these bits to estimate the error rate.',
  },
  {
    title: 'Activate Eve',
    action: 'Turn Eve ON and initialize a fresh simulation.',
    script:
      'Now Eve performs an intercept-and-resend attack. When she measures a photon in an incompatible basis, she can disturb its state. This introduces errors that Alice and Bob may detect.',
  },
  {
    title: 'Explain the security result',
    action: 'Show the QBER, attack visualization and security analysis.',
    script:
      'In ideal BB84 intercept-and-resend conditions, the expected QBER on sifted bits is 25 percent. Actual results fluctuate because our simulation uses a finite number of photons.',
  },
]

export default function JudgeDemo() {
  const [active, setActive] = useState(0)
  const step = demoSteps[active]

  return (
    <section className="judge-demo">
      <div className="section-heading">
        <span className="eyebrow">PRESENTATION MODE</span>
        <h2>Judge Demo Guide</h2>
        <p>Your guided walkthrough for presenting Q-SHIELD.</p>
      </div>

      <div className="judge-progress">
        {demoSteps.map((item, index) => (
          <button
            key={item.title}
            className={index <= active ? 'completed' : ''}
            onClick={() => setActive(index)}
            aria-label={`Go to step ${index + 1}`}
          />
        ))}
      </div>

      <div className="judge-step-count">
        DEMONSTRATION STEP {active + 1} / {demoSteps.length}
      </div>

      <div className="judge-step-content">
        <h3>{step.title}</h3>

        <div className="judge-action">
          <strong>WHAT TO DO</strong>
          <p>{step.action}</p>
        </div>

        <div className="judge-script">
          <strong>WHAT TO SAY</strong>
          <p>"{step.script}"</p>
          <button onClick={() => navigator.clipboard?.writeText(step.script)}>
            Copy speaking script
          </button>
        </div>
      </div>

      <div className="judge-controls">
        <button
          disabled={active === 0}
          onClick={() => setActive(active - 1)}
        >
          Previous
        </button>

        <button
          onClick={() =>
            setActive(active === demoSteps.length - 1 ? 0 : active + 1)
          }
        >
          {active === demoSteps.length - 1 ? 'Restart Demo' : 'Next Step'}
        </button>
      </div>
    </section>
  )
}
