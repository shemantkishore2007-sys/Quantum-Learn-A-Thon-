
export default function QuantumScene() {
  return (
    <section className="quantum-scene">
      <div className="quantum-scene-content">
        <span className="quantum-eyebrow">
          QUANTUM KEY DISTRIBUTION // BB84
        </span>

        <h1>
          Secure the channel.
          <span> Detect the unseen.</span>
        </h1>

        <p>
          Explore quantum communication, photon measurement
          and eavesdropper detection with Q-SHIELD.
        </p>

        <div className="quantum-network">
          <div className="network-node alice-node">
            <span className="node-icon">A</span>
            <strong>ALICE</strong>
            <small>Sender</small>
          </div>

          <div className="network-link">
            <span className="photon-pulse" />
            <span className="network-line" />
          </div>

          <div className="network-node eve-node">
            <span className="node-icon">E</span>
            <strong>EVE</strong>
            <small>Interceptor</small>
          </div>

          <div className="network-link">
            <span className="photon-pulse delay-pulse" />
            <span className="network-line" />
          </div>

          <div className="network-node bob-node">
            <span className="node-icon">B</span>
            <strong>BOB</strong>
            <small>Receiver</small>
          </div>
        </div>
      </div>

      <div className="quantum-visual" aria-hidden="true">
        <div className="quantum-orbit orbit-one" />
        <div className="quantum-orbit orbit-two" />
        <div className="quantum-orbit orbit-three" />
        <div className="quantum-core">
          <div className="quantum-core-inner">Q</div>
        </div>
        <div className="quantum-particle particle-one" />
        <div className="quantum-particle particle-two" />
        <div className="quantum-particle particle-three" />
      </div>
    </section>
  )
}
