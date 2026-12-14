/**
 * Reproducible dataset pipeline for Q-SHIELD.
 *
 * Input : qkd_dataset_randomized.csv (supplied Kaggle dataset, sattwiksarkar999/qkd-attack-dataset)
 * Output: src/data/qkdModel.json  (profile + Gaussian Naive Bayes params + held-out metrics + sample test rows)
 *
 * Run:  node scripts/build-dataset.mjs
 *
 * Method
 *  - Stratified 80/20 split per class with a fixed seed (mulberry32, seed 20261214).
 *  - Gaussian Naive Bayes fitted ONLY on the training split.
 *  - Metrics (accuracy, per-class recall/precision, confusion matrix) computed ONLY on the held-out test split.
 *  - Baseline for comparison: "QBER-only" rule (QBER >= 0.15 => attack, else normal), evaluated as binary attack detection
 *    on the same test rows, alongside the NB model's binary attack-vs-normal performance.
 *  - The `Label` column is never used as an input feature.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CSV_PATH = resolve(root, 'qkd_dataset_randomized.csv')
const OUT_PATH = resolve(root, 'src/data/qkdModel.json')

const MODEL_FEATURES = [
  'QBER',
  'Measurement_entropy',
  'Signal_detection_rate',
  'Decoy_detection_rate',
  'Sifted_Key_Length'
]
const SEED = 20261214
const SAMPLES_PER_CLASS = 25

function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const raw = readFileSync(CSV_PATH, 'utf8').trim().split(/\r?\n/)
const header = raw[0].split(',').map(h => h.trim())
const labelIdx = header.indexOf('Label')
if (labelIdx < 0) throw new Error('Label column not found')
const numericCols = header.filter(h => h !== 'Label')

let missing = 0
let invalid = 0
const seen = new Set()
let duplicates = 0
const rows = []
for (let i = 1; i < raw.length; i++) {
  const line = raw[i]
  if (seen.has(line)) duplicates++
  seen.add(line)
  const parts = line.split(',')
  const row = { Label: parts[labelIdx]?.trim() }
  let ok = true
  for (const col of numericCols) {
    const v = parts[header.indexOf(col)]
    if (v === undefined || v.trim() === '') { missing++; ok = false; continue }
    const n = Number(v)
    if (!Number.isFinite(n)) { invalid++; ok = false; continue }
    row[col] = n
  }
  if (ok && row.Label) rows.push(row)
}

const classes = [...new Set(rows.map(r => r.Label))].sort()
const classCounts = Object.fromEntries(classes.map(c => [c, rows.filter(r => r.Label === c).length]))

const featureProfile = Object.fromEntries(numericCols.map(col => {
  const vals = rows.map(r => r[col])
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length
  return [col, {
    min: Math.min(...vals),
    max: Math.max(...vals),
    mean,
    usedInModel: MODEL_FEATURES.includes(col)
  }]
}))

const classMeans = Object.fromEntries(classes.map(c => {
  const sub = rows.filter(r => r.Label === c)
  return [c, Object.fromEntries(numericCols.map(col => [col, sub.reduce((a, r) => a + r[col], 0) / sub.length]))]
}))

// Stratified split
const rand = mulberry32(SEED)
const train = []
const test = []
for (const c of classes) {
  const sub = rows.filter(r => r.Label === c)
  for (let i = sub.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[sub[i], sub[j]] = [sub[j], sub[i]]
  }
  const cut = Math.round(sub.length * 0.8)
  train.push(...sub.slice(0, cut))
  test.push(...sub.slice(cut))
}

// Fit Gaussian NB on train only
const params = {}
for (const c of classes) {
  const sub = train.filter(r => r.Label === c)
  params[c] = {}
  for (const f of MODEL_FEATURES) {
    const vals = sub.map(r => r[f])
    const mu = vals.reduce((a, b) => a + b, 0) / vals.length
    const variance = vals.reduce((a, v) => a + (v - mu) ** 2, 0) / vals.length + 1e-9
    params[c][f] = [mu, variance]
  }
}

function predict(row) {
  let best = null
  let bestLp = -Infinity
  for (const c of classes) {
    let lp = 0
    for (const f of MODEL_FEATURES) {
      const [mu, v] = params[c][f]
      lp += -0.5 * Math.log(2 * Math.PI * v) - ((row[f] - mu) ** 2) / (2 * v)
    }
    if (lp > bestLp) { bestLp = lp; best = c }
  }
  return best
}

const confusion = Object.fromEntries(classes.map(a => [a, Object.fromEntries(classes.map(b => [b, 0]))]))
let correct = 0
const predictions = test.map(r => {
  const p = predict(r)
  confusion[r.Label][p]++
  if (p === r.Label) correct++
  return p
})

const perClass = Object.fromEntries(classes.map(c => {
  const tp = confusion[c][c]
  const actual = classes.reduce((a, b) => a + confusion[c][b], 0)
  const predicted = classes.reduce((a, b) => a + confusion[b][c], 0)
  return [c, { recall: tp / actual, precision: predicted ? tp / predicted : 0, support: actual }]
}))

// Binary attack-detection comparison on the same test rows
function binaryStats(isFlagged) {
  let tp = 0, fp = 0, tn = 0, fn = 0
  const perClassDetect = Object.fromEntries(classes.map(c => [c, { flagged: 0, total: 0 }]))
  test.forEach((r, i) => {
    const attack = r.Label !== 'normal'
    const flagged = isFlagged(r, i)
    perClassDetect[r.Label].total++
    if (flagged) perClassDetect[r.Label].flagged++
    if (attack && flagged) tp++
    else if (attack && !flagged) fn++
    else if (!attack && flagged) fp++
    else tn++
  })
  return {
    detectionRate: tp / (tp + fn),
    falsePositiveRate: fp / (fp + tn),
    tp, fp, tn, fn,
    perClassFlagRate: Object.fromEntries(classes.map(c => [c, perClassDetect[c].flagged / perClassDetect[c].total]))
  }
}
const qberOnly = binaryStats(r => r.QBER >= 0.15)
const nbBinary = binaryStats((_, i) => predictions[i] !== 'normal')

// Random sample of test rows per class (not filtered by correctness)
const sampleRand = mulberry32(SEED + 1)
const sampleRows = []
for (const c of classes) {
  const idx = test.map((r, i) => (r.Label === c ? i : -1)).filter(i => i >= 0)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(sampleRand() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  for (const i of idx.slice(0, SAMPLES_PER_CLASS)) {
    const r = test[i]
    sampleRows.push({
      label: r.Label,
      ...Object.fromEntries(MODEL_FEATURES.map(f => [f, Number(r[f].toFixed(6))]))
    })
  }
}

const round = obj => JSON.parse(JSON.stringify(obj, (_, v) => (typeof v === 'number' ? Number(v.toPrecision(6)) : v)))

const out = round({
  source: {
    file: 'qkd_dataset_randomized.csv',
    origin: 'Kaggle dataset sattwiksarkar999/qkd-attack-dataset (supplied by user)',
    generatedBy: 'scripts/build-dataset.mjs',
    seed: SEED
  },
  profile: {
    rows: rows.length,
    rawDataLines: raw.length - 1,
    columns: header,
    numericColumns: numericCols,
    labelColumn: 'Label',
    missingValues: missing,
    invalidValues: invalid,
    duplicateRows: duplicates,
    classCounts,
    featureProfile,
    leakageNote: 'No column is a direct encoding of Label. Timing features (Avg_Photon_time, Whole_key_time, Arrival_var, Arrival_dev) show near-identical class means and are excluded from the model.'
  },
  classMeans,
  model: {
    type: 'Gaussian Naive Bayes',
    features: MODEL_FEATURES,
    trainRows: train.length,
    testRows: test.length,
    params
  },
  metrics: {
    accuracy: correct / test.length,
    correct,
    perClass,
    confusion,
    binary: { naiveBayes: nbBinary, qberOnlyRule: { threshold: 0.15, ...qberOnly } }
  },
  sampleRows
})

mkdirSync(dirname(OUT_PATH), { recursive: true })
writeFileSync(OUT_PATH, JSON.stringify(out, null, 2))
console.log(`Rows=${rows.length} classes=${classes.length} missing=${missing} invalid=${invalid} duplicates=${duplicates}`)
console.log(`Train=${train.length} Test=${test.length} Accuracy=${(out.metrics.accuracy * 100).toFixed(2)}%`)
console.log(`QBER-only attack detection=${(qberOnly.detectionRate * 100).toFixed(1)}% FPR=${(qberOnly.falsePositiveRate * 100).toFixed(1)}%`)
console.log(`NB attack detection=${(nbBinary.detectionRate * 100).toFixed(1)}% FPR=${(nbBinary.falsePositiveRate * 100).toFixed(1)}%`)
console.log(`Wrote ${OUT_PATH}`)
