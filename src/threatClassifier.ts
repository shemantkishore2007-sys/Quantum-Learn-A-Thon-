/**
 * Dataset-backed QKD Threat Classifier.
 *
 * Reads all parameters, held-out benchmark metrics, confusion matrix, and
 * un-cherry-picked held-out test rows directly from `src/data/qkdModel.json`,
 * generated reproducibly from `qkd_dataset_randomized.csv` via:
 *   node scripts/build-dataset.mjs
 */
import qkdModelJson from './data/qkdModel.json' with { type: 'json' }

export type QkdThreatClass =
  | 'combined_attack'
  | 'detector_blinding_attack'
  | 'mitm_attack'
  | 'normal'
  | 'pns_attack'
  | 'rng_attack'
  | 'trojan_horse_attack'
  | 'wavelength_dependent_trojan_attack'

export interface QkdTelemetryInput {
  QBER: number
  Measurement_entropy: number
  Signal_detection_rate: number
  Decoy_detection_rate: number
  Sifted_Key_Length: number
}

export interface SampleTestRow extends QkdTelemetryInput {
  label: QkdThreatClass
}

export interface ThreatMetadata {
  id: QkdThreatClass
  label: string
  shortLabel: string
  severity: 'safe' | 'stealth' | 'critical'
  summary: string
  whyQberAloneFails: string
  mitigation: string
}

export interface ThreatPrediction {
  predictedClass: QkdThreatClass
  confidence: number
  probabilities: { id: QkdThreatClass; label: string; probability: number }[]
  anomalies: string[]
  qberOnlyFlagged: boolean
}

type FeatureKey = keyof QkdTelemetryInput

interface ModelJsonShape {
  source: {
    file: string
    origin: string
    generatedBy: string
    seed: number
  }
  profile: {
    rows: number
    rawDataLines: number
    columns: string[]
    numericColumns: string[]
    labelColumn: string
    missingValues: number
    invalidValues: number
    duplicateRows: number
    classCounts: Record<QkdThreatClass, number>
    featureProfile: Record<string, { min: number; max: number; mean: number; usedInModel: boolean }>
    leakageNote: string
  }
  classMeans: Record<QkdThreatClass, Record<string, number>>
  model: {
    type: string
    features: FeatureKey[]
    trainRows: number
    testRows: number
    params: Record<QkdThreatClass, Record<FeatureKey, [number, number]>>
  }
  metrics: {
    accuracy: number
    correct: number
    perClass: Record<QkdThreatClass, { recall: number; precision: number; support: number }>
    confusion: Record<QkdThreatClass, Record<QkdThreatClass, number>>
    binary: {
      naiveBayes: {
        detectionRate: number
        falsePositiveRate: number
        tp: number
        fp: number
        tn: number
        fn: number
        perClassFlagRate: Record<QkdThreatClass, number>
      }
      qberOnlyRule: {
        threshold: number
        detectionRate: number
        falsePositiveRate: number
        tp: number
        fp: number
        tn: number
        fn: number
        perClassFlagRate: Record<QkdThreatClass, number>
      }
    }
  }
  sampleRows: SampleTestRow[]
}

export const QKD_MODEL_DATA = qkdModelJson as unknown as ModelJsonShape

export const CLASS_ORDER: QkdThreatClass[] = [
  'normal',
  'pns_attack',
  'rng_attack',
  'detector_blinding_attack',
  'trojan_horse_attack',
  'wavelength_dependent_trojan_attack',
  'mitm_attack',
  'combined_attack'
]

export const THREAT_CATALOG: Record<QkdThreatClass, ThreatMetadata> = {
  normal: {
    id: 'normal',
    label: 'Normal Channel',
    shortLabel: 'Normal',
    severity: 'safe',
    summary: 'Healthy baseline optical QKD session in this dataset (~2.0% QBER, ~0.998 entropy, ~0.601 signal detection).',
    whyQberAloneFails: 'Baseline noise sits near 2%, well below the 15% QBER alert rule.',
    mitigation: 'Proceed with basis sifting, parity reconciliation, and privacy amplification.'
  },
  pns_attack: {
    id: 'pns_attack',
    label: 'Photon Number Splitting (PNS)',
    shortLabel: 'PNS',
    severity: 'stealth',
    summary: 'Eve splits extra photons from multi-photon pulses without disturbing polarization.',
    whyQberAloneFails: 'Dataset mean QBER is ~2.0% (0% caught by QBER >= 15%). Subtle drops in signal/decoy detection rates (~0.541 / ~0.528) and sifted length (~325) reveal it.',
    mitigation: 'Use decoy-state intensity modulation and monitor signal vs. decoy yield ratios.'
  },
  rng_attack: {
    id: 'rng_attack',
    label: 'Weak / Biased RNG Attack',
    shortLabel: 'RNG',
    severity: 'stealth',
    summary: 'Compromised random number generation causes predictable bit or basis choices.',
    whyQberAloneFails: 'Dataset mean QBER stays ~2.0% (0% caught by QBER >= 15%), but Measurement Entropy drops sharply (~0.891 vs ~0.998 normal).',
    mitigation: 'Halt key generation, monitor QRNG entropy continuously, and replace compromised randomness.'
  },
  detector_blinding_attack: {
    id: 'detector_blinding_attack',
    label: 'Detector Blinding Attack',
    shortLabel: 'Blinding',
    severity: 'stealth',
    summary: 'Bright light forces single-photon detectors into linear/classical mode.',
    whyQberAloneFails: 'Dataset mean QBER remains ~2.0% (0% caught by QBER >= 15%), while signal detection rate (~0.301) and sifted length (~181) drop by ~50%.',
    mitigation: 'Monitor detector photocurrent, optical power limiters, and sudden drops in click rates.'
  },
  trojan_horse_attack: {
    id: 'trojan_horse_attack',
    label: 'Trojan Horse Attack',
    shortLabel: 'Trojan',
    severity: 'critical',
    summary: 'Probing Alice/Bob optics with back-reflected light raises QBER (~20.0%) while signal detection stays near ~0.602.',
    whyQberAloneFails: 'Mostly caught by QBER >= 15%, though low-end rows near 14.2% QBER can slip past a fixed 15% threshold.',
    mitigation: 'Install optical isolators, spectral filters, and abort keys above QBER threshold.'
  },
  wavelength_dependent_trojan_attack: {
    id: 'wavelength_dependent_trojan_attack',
    label: 'Wavelength-Dependent Trojan',
    shortLabel: 'WL-Trojan',
    severity: 'critical',
    summary: 'Off-band probing raises QBER (~22.0%) and lowers detection rate (~0.512).',
    whyQberAloneFails: 'Overlaps slightly with MITM in the dataset, creating the largest share of classifier confusions.',
    mitigation: 'Use narrowband wavelength filters and multi-feature telemetry monitoring.'
  },
  mitm_attack: {
    id: 'mitm_attack',
    label: 'Intercept-Resend (MITM)',
    shortLabel: 'MITM',
    severity: 'critical',
    summary: 'Classic eavesdropper measuring and resending photons in random bases (~27.0% QBER, ~0.482 detection rate).',
    whyQberAloneFails: 'Caught by QBER >= 15% in this dataset, though short finite samples can fluctuate.',
    mitigation: 'Discard the compromised key immediately and inspect channel integrity.'
  },
  combined_attack: {
    id: 'combined_attack',
    label: 'Combined Multi-Vector Attack',
    shortLabel: 'Combined',
    severity: 'critical',
    summary: 'Simultaneous channel interference producing ~30.1% QBER and ~0.422 signal detection rate.',
    whyQberAloneFails: 'High QBER plus degraded detection efficiency and shorter sifted key (~253 bits).',
    mitigation: 'Abort session immediately; treat quantum channel as actively compromised.'
  }
}

export function classifyQkdTelemetry(input: QkdTelemetryInput): ThreatPrediction {
  const { params, features } = QKD_MODEL_DATA.model
  const logScores: { id: QkdThreatClass; score: number }[] = []

  for (const cls of CLASS_ORDER) {
    const classParams = params[cls]
    let logProb = 0
    for (const feat of features) {
      const [mu, variance] = classParams[feat]
      const x = input[feat]
      logProb += -0.5 * Math.log(2 * Math.PI * variance) - ((x - mu) ** 2) / (2 * variance)
    }
    logScores.push({ id: cls, score: logProb })
  }

  const maxLog = Math.max(...logScores.map(s => s.score))
  const exps = logScores.map(s => ({
    id: s.id,
    val: Math.exp(Math.max(-60, s.score - maxLog))
  }))
  const sumExp = exps.reduce((a, b) => a + b.val, 0) || 1

  const probabilities = exps
    .map(item => ({
      id: item.id,
      label: THREAT_CATALOG[item.id].label,
      probability: (item.val / sumExp) * 100
    }))
    .sort((a, b) => b.probability - a.probability)

  const predictedClass = probabilities[0].id
  const confidence = probabilities[0].probability

  const normalMeans = QKD_MODEL_DATA.classMeans.normal
  const anomalies: string[] = []
  if (input.QBER >= 0.15) {
    anomalies.push(`Observed QBER ${(input.QBER * 100).toFixed(2)}% exceeds 15% rule (normal mean ${(normalMeans.QBER * 100).toFixed(2)}%)`)
  }
  if (input.Measurement_entropy < 0.96) {
    anomalies.push(`Measurement entropy ${input.Measurement_entropy.toFixed(4)} is well below normal mean ${normalMeans.Measurement_entropy.toFixed(4)}`)
  }
  if (input.Signal_detection_rate < 0.56) {
    anomalies.push(`Signal detection rate ${input.Signal_detection_rate.toFixed(4)} is below normal mean ${normalMeans.Signal_detection_rate.toFixed(4)}`)
  }
  if (input.Decoy_detection_rate < 0.53) {
    anomalies.push(`Decoy detection rate ${input.Decoy_detection_rate.toFixed(4)} is below normal mean ${normalMeans.Decoy_detection_rate.toFixed(4)}`)
  }
  if (input.Sifted_Key_Length < 305) {
    anomalies.push(`Sifted key length ${Math.round(input.Sifted_Key_Length)} is below normal mean ${Math.round(normalMeans.Sifted_Key_Length)}`)
  }
  if (anomalies.length === 0) {
    anomalies.push('All 5 telemetry features sit within typical normal-class ranges.')
  }

  return {
    predictedClass,
    confidence,
    probabilities,
    anomalies,
    qberOnlyFlagged: input.QBER >= QKD_MODEL_DATA.metrics.binary.qberOnlyRule.threshold
  }
}
