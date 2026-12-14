
const architecture = [
  {
    number: '01',
    title: 'Quantum State Preparation',
    description:
      'Alice generates random bits and encodes them into photon polarization states using two bases.'
  },
  {
    number: '02',
    title: 'Quantum Channel',
    description:
      'Photons travel through the simulated quantum channel. Eve can optionally intercept and resend them.'
  },
  {
    number: '03',
    title: 'Measurement Engine',
    description:
      'Bob measures incoming photon states using randomly selected measurement bases.'
  },
  {
    number: '04',
    title: 'Key Sifting',
    description:
      'Alice and Bob compare basis choices and retain matching positions.'
  },
  {
    number: '05',
    title: 'Security Analysis',
    description:
      'The simulator estimates QBER to demonstrate how interception can introduce detectable errors.'
  }
]

export default function ProjectInfo() {
  return (
    <section className="project-info">
      <div className="section-heading">
        <span className="eyebrow">SYSTEM DOCUMENTATION</span>
        <h2>Inside Q-SHIELD</h2>
        <p>
          An interactive educational simulator demonstrating
          quantum key distribution using BB84.
        </p>
      </div>

      <div className="architecture-list">
        {architecture.map((item) => (
          <div className="architecture-card" key={item.number}>
            <span className="architecture-number">{item.number}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="technology-panel">
        <h3>Technology Stack</h3>
        <div className="technology-tags">
          <span>React</span>
          <span>TypeScript</span>
          <span>Vite</span>
          <span>CSS</span>
          <span>Web Crypto API</span>
        </div>
      </div>

      <div className="limitations-panel">
        <h3>Scientific Scope & Limitations</h3>
        <ul>
          <li>
            This is a software simulation, not a physical quantum
            communication system.
          </li>
          <li>
            Photon polarization and measurement outcomes are
            represented computationally.
          </li>
          <li>
            The error-correction demonstration is simplified and
            does not implement a secure production protocol.
          </li>
          <li>
            The privacy-amplification demonstration is educational
            and does not establish a formally secure final key.
          </li>
          <li>
            The simulator does not replace a complete security proof
            or authenticated real-world QKD implementation.
          </li>
        </ul>
      </div>

      <div className="project-footer">
        <h3>Q-SHIELD</h3>
        <p>Making quantum cryptography understandable, interactive and visual.</p>
        <span>BB84 QUANTUM KEY DISTRIBUTION SIMULATOR</span>
      </div>
    </section>
  )
}
