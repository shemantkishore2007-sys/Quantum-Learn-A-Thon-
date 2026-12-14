/**
 * Protocol checks for the educational BB84 engine.
 * Run: node scripts/verify-bb84.mjs
 *
 * Duplicates the core rules in plain JS so we can verify without extra test runners.
 */
import assert from 'node:assert/strict'

function randomBit() {
  return Math.random() < 0.5 ? 0 : 1
}

function randomBasis() {
  return Math.random() < 0.5 ? '+' : '×'
}

function measurePhoton(preparedBit, preparedBasis, measurementBasis) {
  if (preparedBasis === measurementBasis) return preparedBit
  return randomBit()
}

function assessSecurity(eveEnabled, siftedLength, qber) {
  if (!eveEnabled) return 'EVE_DISABLED'
  if (siftedLength < 8) return 'INSUFFICIENT_DATA'
  if (qber >= 15) return 'DISTURBANCE_DETECTED'
  return 'NO_STRONG_EVIDENCE'
}

function simulateBB84(count = 32, eveEnabled = false) {
  const photons = []
  for (let i = 0; i < count; i++) {
    const aliceBit = randomBit()
    const aliceBasis = randomBasis()
    let eveBasis = null
    let eveBit = null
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
    const bobBit = measurePhoton(transmittedBit, transmittedBasis, bobBasis)
    const matched = aliceBasis === bobBasis
    const error = matched && aliceBit !== bobBit
    photons.push({ aliceBit, aliceBasis, bobBit, matched, error, eveDisturbed })
  }
  const sifted = photons.filter(p => p.matched)
  const errors = sifted.filter(p => p.error).length
  const qber = sifted.length ? (errors / sifted.length) * 100 : 0
  return {
    photons,
    siftedLength: sifted.length,
    errors,
    qber,
    eveEnabled,
    securityStatus: assessSecurity(eveEnabled, sifted.length, qber)
  }
}

const encoding = {
  '+0': { symbol: '↔', radians: 0 },
  '+1': { symbol: '↕', radians: Math.PI / 2 },
  '×0': { symbol: '↗', radians: Math.PI / 4 },
  '×1': { symbol: '↘', radians: -Math.PI / 4 }
}

assert.equal(encoding['+0'].symbol, '↔')
assert.equal(encoding['+0'].radians, 0)
assert.notEqual(encoding['+0'].radians, Math.PI / 2)

const quiet = simulateBB84(64, false)
assert.equal(quiet.qber, 0)
assert.equal(quiet.securityStatus, 'EVE_DISABLED')
assert.equal(
  quiet.photons.filter(p => p.matched).length,
  quiet.siftedLength
)

const empty = simulateBB84(0, true)
assert.equal(empty.qber, 0)
assert.equal(empty.securityStatus, 'INSUFFICIENT_DATA')

const noisy = simulateBB84(2000, true)
assert.ok(noisy.siftedLength > 8)
assert.ok(
  noisy.qber > 15 && noisy.qber < 35,
  `Eve-on QBER should sit near 25% on a large sample, got ${noisy.qber.toFixed(2)}%`
)
assert.equal(noisy.securityStatus, 'DISTURBANCE_DETECTED')

const verdictQuiet = assessSecurity(false, 20, 40)
assert.equal(verdictQuiet, 'EVE_DISABLED')
const verdictSample = assessSecurity(true, 20, 10)
assert.equal(verdictSample, 'NO_STRONG_EVIDENCE')
const verdictAlert = assessSecurity(true, 20, 15)
assert.equal(verdictAlert, 'DISTURBANCE_DETECTED')

console.log('BB84 verification passed.')
console.log(`Eve-off n=64 QBER=${quiet.qber.toFixed(2)}%`)
console.log(`Eve-on n=2000 QBER=${noisy.qber.toFixed(2)}% sifted=${noisy.siftedLength}`)
