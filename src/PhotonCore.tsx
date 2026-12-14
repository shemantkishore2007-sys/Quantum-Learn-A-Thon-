import { useEffect, useRef, useState } from 'react'
import { POLARIZATION_STATES, type PolarizationId } from './polarization'

interface Props {
  eveActive: boolean
}

interface Particle {
  rNorm: number
  phase: number
  spread: number
  size: number
  speed: number
}

const PARTICLE_COUNT = 180

function createParticles(): Particle[] {
  const list: Particle[] = []
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Deterministic seeded distribution so render is crisp and repeatable
    const s1 = Math.sin(i * 12.9898) * 43758.5453
    const s2 = Math.sin(i * 78.233) * 24634.6345
    const s3 = Math.sin(i * 39.425) * 19283.1234
    const f1 = s1 - Math.floor(s1)
    const f2 = s2 - Math.floor(s2)
    const f3 = s3 - Math.floor(s3)
    list.push({
      rNorm: (f1 * 2 - 1), // -1..1 along polarization axis
      phase: f2 * Math.PI * 2,
      spread: (f3 - 0.5) * 2,
      size: 1.1 + f2 * 1.9,
      speed: 0.4 + f3 * 0.9
    })
  }
  return list
}

const PARTICLES = createParticles()

export default function PhotonCore({ eveActive }: Props) {
  const [stateId, setStateId] = useState<PolarizationId>('H')
  const [localDisturb, setLocalDisturb] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const disturbed = eveActive || localDisturb
  const current = POLARIZATION_STATES.find(s => s.id === stateId)!

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let t = 0

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 380
      const h = canvas.clientHeight || 260
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Deep instrument backdrop
      ctx.fillStyle = disturbed ? '#170914' : '#061121'
      ctx.fillRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const radius = Math.min(w, h) * 0.36

      // Fine diagnostic grid
      ctx.strokeStyle = disturbed ? 'rgba(255, 101, 126, 0.08)' : 'rgba(101, 230, 255, 0.07)'
      ctx.lineWidth = 1
      for (let x = 24; x < w; x += 24) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // Outer reference rings (rectilinear + diagonal ticks)
      ctx.strokeStyle = disturbed ? 'rgba(255, 101, 126, 0.28)' : 'rgba(101, 230, 255, 0.22)'
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 0.62, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])

      // Basis reference axes (+ or ×)
      const baseAngles = current.basis === '+' ? [0, Math.PI / 2] : [Math.PI / 4, -Math.PI / 4]
      ctx.strokeStyle = 'rgba(158, 183, 207, 0.22)'
      for (const a of baseAngles) {
        ctx.beginPath()
        ctx.moveTo(cx - Math.cos(a) * (radius + 14), cy + Math.sin(a) * (radius + 14))
        ctx.lineTo(cx + Math.cos(a) * (radius + 14), cy - Math.sin(a) * (radius + 14))
        ctx.stroke()
      }

      // Active polarization axis (screen Y is inverted vs math Y)
      const theta = current.radians
      const cosT = Math.cos(theta)
      const sinT = -Math.sin(theta)
      const perpX = -sinT
      const perpY = cosT

      // Main polarization vector beam
      ctx.strokeStyle = disturbed ? '#ff657e' : '#65e6ff'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(cx - cosT * radius, cy - sinT * radius)
      ctx.lineTo(cx + cosT * radius, cy + sinT * radius)
      ctx.stroke()

      // Luminous particle-built polarization rosette
      for (const p of PARTICLES) {
        const osc = reducedMotion ? 0 : Math.sin(t * p.speed + p.phase)
        const along = p.rNorm * radius * (0.92 + 0.08 * osc)
        const lateralBase = (1 - Math.abs(p.rNorm)) * 18 + 4
        const lateralScatter = disturbed
          ? p.spread * (lateralBase * 2.4 + 14 * Math.abs(osc))
          : p.spread * lateralBase * (0.7 + 0.3 * Math.cos(t * 0.8 + p.phase))

        const px = cx + cosT * along + perpX * lateralScatter
        const py = cy + sinT * along + perpY * lateralScatter

        const alpha = Math.max(0.2, 0.9 - Math.abs(p.rNorm) * 0.55)
        ctx.fillStyle = disturbed
          ? `rgba(255, 118, 145, ${alpha})`
          : p.rNorm > 0
            ? `rgba(101, 230, 255, ${alpha})`
            : `rgba(167, 139, 250, ${alpha})`
        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Luminous center core
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.4, disturbed ? 'rgba(255, 101, 126, 0.7)' : 'rgba(101, 230, 255, 0.7)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, Math.PI * 2)
      ctx.fill()

      if (!reducedMotion) {
        t += 0.025
        rafId = window.requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [current, disturbed])

  return (
    <div className={`photon-core-instrument ${disturbed ? 'is-disturbed' : ''}`}>
      <div className="instrument-corner tl" aria-hidden="true" />
      <div className="instrument-corner tr" aria-hidden="true" />
      <div className="instrument-corner bl" aria-hidden="true" />
      <div className="instrument-corner br" aria-hidden="true" />

      <div className="instrument-header">
        <span>POLARIZATION CORE · {current.ket}</span>
        <strong>{disturbed ? 'EVE DISTURBANCE' : `BASIS ${current.basis} · ${current.angle}`}</strong>
      </div>

      <canvas
        ref={canvasRef}
        className="photon-core-canvas"
        aria-label={`Interactive photon polarization core showing ${current.name} state (${current.angle})`}
      />

      <div className="instrument-controls">
        <div className="core-state-buttons" role="group" aria-label="Select photon polarization state">
          {POLARIZATION_STATES.map(s => (
            <button
              key={s.id}
              type="button"
              className={`core-pill ${stateId === s.id ? 'active' : ''}`}
              onClick={() => setStateId(s.id)}
              aria-pressed={stateId === s.id}
            >
              {s.symbol} {s.id} ({s.basis}{s.bit})
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`core-disturb-toggle ${disturbed ? 'active' : ''}`}
          onClick={() => setLocalDisturb(v => !v)}
          aria-pressed={disturbed}
        >
          {disturbed ? 'Reset Channel' : 'Simulate Eve Scatter'}
        </button>
      </div>
    </div>
  )
}
