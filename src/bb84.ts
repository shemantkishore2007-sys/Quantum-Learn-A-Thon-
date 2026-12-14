export type Basis = '+' | '×'

export type SecurityStatus =
  | 'EVE_DISABLED'
  | 'INSUFFICIENT_DATA'
  | 'DISTURBANCE_DETECTED'
  | 'NO_STRONG_EVIDENCE'

export const DEMO_ALERT_QBER = 15
export const MIN_SIFTED_BITS = 8

export interface Photon {
  id: number
  aliceBit: number
  aliceBasis: Basis
  eveBasis: Basis | null
  eveBit: number | null
  bobBasis: Basis
  bobBit: number
  matched: boolean
  error: boolean
  eveDisturbed: boolean
}

export interface SimulationResult {
  photons: Photon[]
  siftedKey: number[]
  bobKey: number[]
  errors: number
  qber: number
  eveEnabled: boolean
  disturbedPhotons: number
  siftedPhotons: number
  expectedQber: number
  securityStatus: SecurityStatus
}

const randomBit = (): number =>
  Math.random() < 0.5 ? 0 : 1

const randomBasis = (): Basis =>
  Math.random() < 0.5 ? '+' : '×'

export function measurePhoton(
  preparedBit: number,
  preparedBasis: Basis,
  measurementBasis: Basis
): number {
  if (preparedBasis === measurementBasis) {
    return preparedBit
  }
  return randomBit()
}

export function assessSecurity(
  eveEnabled: boolean,
  siftedLength: number,
  qber: number
): SecurityStatus {
  if (!eveEnabled) {
    return 'EVE_DISABLED'
  }
  if (siftedLength < MIN_SIFTED_BITS) {
    return 'INSUFFICIENT_DATA'
  }
  if (qber >= DEMO_ALERT_QBER) {
    return 'DISTURBANCE_DETECTED'
  }
  return 'NO_STRONG_EVIDENCE'
}

export function securityHeadline(status: SecurityStatus): string {
  switch (status) {
    case 'EVE_DISABLED':
      return 'No active attack'
    case 'INSUFFICIENT_DATA':
      return 'Insufficient data'
    case 'DISTURBANCE_DETECTED':
      return 'Disturbance detected'
    default:
      return 'No strong evidence'
  }
}

export function securityExplanation(status: SecurityStatus): string {
  switch (status) {
    case 'EVE_DISABLED':
      return 'No intercept-and-resend attacker was enabled for this run. In this teaching model the channel is noiseless, so the observed error rate should be 0%.'
    case 'INSUFFICIENT_DATA':
      return 'Too few matching-basis bits were kept for a meaningful check. Try a larger photon count.'
    case 'DISTURBANCE_DETECTED':
      return 'The measured QBER crossed this simulator’s 15% demonstration alert level. Do not accept this simulated key.'
    default:
      return 'This sample did not cross the 15% demonstration alert. That does not prove the channel is secure — a short random run can miss Eve.'
  }
}

export function simulateBB84(
  count = 32,
  eveEnabled = false
): SimulationResult {
  const photons: Photon[] = []

  for (let i = 0; i < count; i++) {
    const aliceBit = randomBit()
    const aliceBasis = randomBasis()

    let eveBasis: Basis | null = null
    let eveBit: number | null = null
    let transmittedBit = aliceBit
    let transmittedBasis = aliceBasis
    let eveDisturbed = false

    if (eveEnabled) {
      eveBasis = randomBasis()
      eveBit = measurePhoton(aliceBit, aliceBasis, eveBasis)
      eveDisturbed = eveBasis !== aliceBasis
      transmittedBit = eveBit
      transmittedBasis = eveBasis
    }

    const bobBasis = randomBasis()
    const bobBit = measurePhoton(
      transmittedBit,
      transmittedBasis,
      bobBasis
    )
    const matched = aliceBasis === bobBasis
    const error = matched && aliceBit !== bobBit

    photons.push({
      id: i + 1,
      aliceBit,
      aliceBasis,
      eveBasis,
      eveBit,
      bobBasis,
      bobBit,
      matched,
      error,
      eveDisturbed
    })
  }

  const siftedPhotons = photons.filter(photon => photon.matched)
  const siftedKey = siftedPhotons.map(photon => photon.aliceBit)
  const bobKey = siftedPhotons.map(photon => photon.bobBit)
  const errors = siftedPhotons.filter(photon => photon.error).length
  const qber = siftedKey.length > 0
    ? (errors / siftedKey.length) * 100
    : 0
  const disturbedPhotons = photons.filter(
    photon => photon.eveDisturbed
  ).length

  return {
    photons,
    siftedKey,
    bobKey,
    errors,
    qber,
    eveEnabled,
    disturbedPhotons,
    siftedPhotons: siftedKey.length,
    expectedQber: eveEnabled ? 25 : 0,
    securityStatus: assessSecurity(eveEnabled, siftedKey.length, qber)
  }
}
