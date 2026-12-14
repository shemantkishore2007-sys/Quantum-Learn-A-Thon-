import { useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars, Text, Float, Line } from '@react-three/drei'
import * as THREE from 'three'
import type { SimulationResult, Photon as BB84Photon } from './bb84'

type SceneProps = {
  eveEnabled: boolean
  result: SimulationResult | null
  animationKey: number
  selectedPhotonId: number | null
  onPhotonSelect: (photonId: number) => void
  onInitialize: () => void
  selectedPhoton: BB84Photon | null
}

function NetworkNode({
  position, label, color, active = true,
}: {
  position: [number, number, number]
  label: string
  color: string
  active?: boolean
}) {
  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.25}>
        <mesh>
          <sphereGeometry args={[0.48, 32, 32]} />
          <meshStandardMaterial color={color} emissive={color}
            emissiveIntensity={active ? 2 : 0.15} metalness={0.5} roughness={0.2}
            transparent opacity={active ? 1 : 0.3} />
        </mesh>
        <mesh scale={1.5}>
          <sphereGeometry args={[0.48, 24, 24]} />
          <meshBasicMaterial color={color} wireframe transparent
            opacity={active ? 0.3 : 0.08} />
        </mesh>
      </Float>
      <Text position={[0, -0.85, 0]} fontSize={0.32} color="white"
        anchorX="center" anchorY="middle">{label}</Text>
    </group>
  )
}

function TransmissionPhotons({
  photons, eveEnabled, animationKey, selectedPhotonId, onPhotonSelect,
}: {
  photons: BB84Photon[]
  eveEnabled: boolean
  animationKey: number
  selectedPhotonId: number | null
  onPhotonSelect: (photonId: number) => void
}) {
  const meshRefs = useRef<Array<THREE.Mesh | null>>([])
  const startTime = useRef<number | null>(null)

  useEffect(() => {
    startTime.current = null
    meshRefs.current.forEach(mesh => { if (mesh) mesh.visible = false })
  }, [animationKey])

  useFrame(({ clock }) => {
    if (!photons.length) return
    if (startTime.current === null) startTime.current = clock.elapsedTime

    const elapsed = clock.elapsedTime - startTime.current
    const stagger = 0.18
    const duration = eveEnabled ? 1.65 : 1.35

    photons.forEach((photon, index) => {
      const mesh = meshRefs.current[index]
      if (!mesh) return

      const localTime = elapsed - index * stagger
      if (localTime < 0) {
        mesh.visible = false
        return
      }

      // Keep completed photons available for clicking after the animation.
      // Spread them into a compact, selectable cluster just beyond Bob.
      if (localTime > duration) {
        mesh.visible = true
        mesh.position.set(
          3.72,
          ((index % 4) - 1.5) * 0.24,
          (Math.floor(index / 4) - 1) * 0.24
        )
        const finishedMaterial = mesh.material as THREE.MeshBasicMaterial
        finishedMaterial.color.set(photon.error ? '#ff4d6d' : '#00ffff')
        mesh.scale.setScalar(selectedPhotonId === photon.id ? 1.8 : 1)
        return
      }

      mesh.visible = true
      const progress = Math.min(localTime / duration, 1)
      const alice = new THREE.Vector3(-4, 0, 0)
      const eve = new THREE.Vector3(0, 0, 0)
      const bob = new THREE.Vector3(4, 0, 0)

      const position = eveEnabled
        ? progress < 0.48
          ? alice.clone().lerp(eve, progress / 0.48)
          : eve.clone().lerp(bob, (progress - 0.48) / 0.52)
        : alice.clone().lerp(bob, progress)

      mesh.position.copy(position)

      // Cyan before Eve; red only at/after interception when Eve disturbed
      // the prepared state. A brief red flash marks the interception itself.
      const material = mesh.material as THREE.MeshBasicMaterial
      const atOrPastEve = eveEnabled && progress >= 0.48
      const interceptionFlash = atOrPastEve && progress < 0.58
      const disturbedAfterEve = atOrPastEve && photon.eveDisturbed
      const arrivedError = !eveEnabled && progress > 0.92 && photon.error
      material.color.set(
        interceptionFlash || disturbedAfterEve || arrivedError ? '#ff4d6d' : '#00ffff'
      )

      const isSelected = selectedPhotonId === photon.id
      mesh.scale.setScalar(isSelected ? 1.8 : 1)
    })
  })

  return (
    <>
      {photons.map((photon, index) => (
        <mesh
          key={`${animationKey}-${photon.id}`}
          ref={mesh => { meshRefs.current[index] = mesh }}
          visible={false}
          onClick={event => {
            event.stopPropagation()
            onPhotonSelect(photon.id)
          }}
          onPointerOver={() => { document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { document.body.style.cursor = 'auto' }}
        >
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshBasicMaterial
            color="#00ffff"
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  )
}

function PolarizationMarker({ photon }: { photon: BB84Photon }) {
  // Educational BB84 convention:
  // '+' basis: bit 0 = vertical, bit 1 = horizontal.
  // '×' basis: bit 0 = +45°, bit 1 = -45°.
  const angle = photon.aliceBasis === '+'
    ? (photon.aliceBit === 0 ? Math.PI / 2 : 0)
    : (photon.aliceBit === 0 ? Math.PI / 4 : -Math.PI / 4)

  const length = 0.62
  const dx = Math.cos(angle) * length
  const dy = Math.sin(angle) * length

  return (
    <group position={[3.72, 1.05, 0]}>
      <Text position={[0, 0.62, 0]} fontSize={0.19} color="#8be9ff"
        anchorX="center" anchorY="middle">
        PHOTON #{photon.id} · ALICE STATE
      </Text>
      <Line
        points={[[-dx, -dy, 0], [dx, dy, 0]]}
        color="#00e5ff"
        lineWidth={4}
      />
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <Text position={[0, -0.62, 0]} fontSize={0.16} color="white"
        anchorX="center" anchorY="middle">
        {`BIT ${photon.aliceBit} · BASIS ${photon.aliceBasis}`}
      </Text>
    </group>
  )
}

function QuantumNetwork({
  eveEnabled, result, animationKey, controlsRef,
  selectedPhotonId, onPhotonSelect, selectedPhoton,
}: Omit<SceneProps, 'onInitialize'> & { controlsRef: RefObject<any> }) {
  const visiblePhotons = result?.photons.slice(0, 12) ?? []
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[-4, 3, 3]} intensity={35} color="#00ccff" />
      <pointLight position={[4, 3, 3]} intensity={35} color="#a855f7" />
      <pointLight position={[0, -2, 3]} intensity={eveEnabled ? 35 : 8} color="#ff3366" />
      <Stars radius={50} depth={40} count={1000} factor={3} saturation={0} fade speed={0.5} />

      <NetworkNode position={[-4, 0, 0]} label="ALICE" color="#00ccff" />
      <NetworkNode position={[0, 0, 0]} label="EVE" color="#ff3366" active={eveEnabled} />
      <NetworkNode position={[4, 0, 0]} label="BOB" color="#a855f7" />

      <Line points={[[-4, 0, 0], [4, 0, 0]]} color="#334155"
        lineWidth={2} transparent opacity={0.5} dashed dashSize={0.2} gapSize={0.12} />
      <Line points={[[-4, 0, 0], [0, 0, 0]]} color="#00ccff"
        lineWidth={2} transparent opacity={0.5} />
      <Line points={[[0, 0, 0], [4, 0, 0]]} color="#a855f7"
        lineWidth={2} transparent opacity={0.5} />

      {selectedPhoton && <PolarizationMarker photon={selectedPhoton} />}

      {result && <TransmissionPhotons
        photons={visiblePhotons}
        eveEnabled={result.eveEnabled}
        animationKey={animationKey}
        selectedPhotonId={selectedPhotonId}
        onPhotonSelect={onPhotonSelect}
      />}

      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08}
        enablePan enableRotate enableZoom minDistance={6} maxDistance={18}
        minPolarAngle={Math.PI / 5} maxPolarAngle={(Math.PI * 4) / 5}
        rotateSpeed={0.7} zoomSpeed={0.8} panSpeed={0.6} screenSpacePanning />
    </>
  )
}

export default function QuantumScene3D({
  eveEnabled, result, animationKey, selectedPhotonId, onPhotonSelect, onInitialize,
  selectedPhoton,
}: SceneProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const controlsRef = useRef<any>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const syncFullscreenState = () => {
      const active = document.fullscreenElement === sectionRef.current
      setIsFullscreen(active)
      // Let the browser apply the new fullscreen box before notifying R3F to resize.
      window.requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
    }
    document.addEventListener('fullscreenchange', syncFullscreenState)
    window.addEventListener('resize', syncFullscreenState)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenState)
      window.removeEventListener('resize', syncFullscreenState)
    }
  }, [])

  const toggleFullscreen = async () => {
    const element = sectionRef.current
    if (!element) return
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen()
      else if (!document.fullscreenElement) await element.requestFullscreen()
    } catch (error) {
      console.error('Fullscreen request failed:', error)
    }
  }

  return (
    <section ref={sectionRef} className={`quantum-3d-section ${isFullscreen ? 'is-fullscreen' : ''}`} aria-label="Interactive BB84 quantum network">
      <div className="quantum-3d-heading">
        <div>
          <span>Q-SHIELD / 02 · LIVE 3D NETWORK</span>
          <h2>Quantum Channel</h2>
          <p>Explore the BB84 communication path between Alice and Bob.</p>
        </div>
        <div className="quantum-3d-actions">
          {isFullscreen && (
            <button
              type="button"
              className="quantum-initialize-button"
              onClick={onInitialize}
            >
              ⚛ INITIALIZE BB84
            </button>
          )}
          <button type="button" className="quantum-reset-button"
            onClick={() => controlsRef.current?.reset()}>↺ RESET VIEW</button>
          <button type="button" className="quantum-fullscreen-button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
            {isFullscreen ? '↙ EXIT FULLSCREEN' : '⛶ FULLSCREEN'}
          </button>
        </div>
      </div>

      <div className="quantum-3d-controls">
        <span>{result ? '● TRANSMISSION SEQUENCE' : '● READY · INITIALIZE BB84 TO TRANSMIT'}</span>
        <span>{result ? `${Math.min(result.photons.length, 12)} PHOTONS VISUALIZED · CLICK A PHOTON` : 'NO ACTIVE TRANSMISSION'}</span>
        <span>{result?.eveEnabled ? '● EVE INTERCEPT-AND-RESEND' : '● CHANNEL WITHOUT EVE'}</span>
      </div>

      <div className="quantum-3d-canvas">
  <Canvas
    camera={{ position: [0, 3, 10], fov: 50 }}
    dpr={[1, 1.5]}
    gl={{ antialias: true }}
  >
    <color attach="background" args={["#050816"]} />

    <QuantumNetwork
      eveEnabled={eveEnabled}
      result={result}
      animationKey={animationKey}
      controlsRef={controlsRef}
      selectedPhotonId={selectedPhotonId}
      onPhotonSelect={onPhotonSelect}
      selectedPhoton={selectedPhoton}
    />
  </Canvas>
</div>
      <div className="quantum-3d-hint" aria-label="3D navigation instructions">
        <span>DRAG TO ROTATE</span>
        <span>SCROLL TO ZOOM</span>
        <span>RIGHT-DRAG TO PAN</span>
      </div>
    </section>
  )
}
