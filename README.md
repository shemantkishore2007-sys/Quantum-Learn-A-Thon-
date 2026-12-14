# Q-SHIELD — BB84 Quantum Key Distribution & Threat Telemetry Lab

**Q-SHIELD** is an interactive educational web application built for **Quantum Learn-A-Thon 2026 (Track 03: Quantum Cryptography)** that combines a BB84 quantum key distribution simulator, a 3D optical channel, Cascade-style key post-processing with browser Web Crypto AES-GCM, and a real 8,000-row Kaggle QKD attack dataset benchmark.

## Key Capabilities

- **Interactive Story & Particle Polarization Core:** Plain-English introduction to BB84 (`+` and `×` polarization filters), a 30-second Guided Tour, and an interactive 2D-canvas particle polarization core (`H/V/D/A` + Eve scatter).
- **Configurable BB84 Simulator:** Adjust photon batch size (`32–256`), simulated fiber noise (`0%–5%`), randomness source (Web Crypto CSPRNG or `Math.random()`), and channel/attack modes (standard BB84 + clearly labeled illustrative toy stealth modes).
- **Interactive 3D Channel (`Three.js` / `React Three Fiber`):** Lazy-loaded Alice–Eve–Bob channel with live Initialize & Eve toggles, clickable photon rail, WebGL error boundary, and unified 2D/3D polarization angles (`src/polarization.ts`).
- **Real Kaggle Dataset Threat Intelligence Lab:** Reproducible pipeline (`scripts/build-dataset.mjs`) parses `qkd_dataset_randomized.csv` (`8,000` rows, `8` classes × `1,000`, `0` missing values), fits a Gaussian Naive Bayes model on an 80% stratified training split (`6,400` rows), and evaluates on the held-out 20% test split (`1,600` rows — **`96.69%`** 8-class accuracy; **`99.3%`** binary attack detection vs. **`57.0%`** for a QBER ≥ 15% rule). Includes 200 un-cherry-picked held-out test rows and an 8×8 confusion matrix.
- **Full Educational Post-Processing Pipeline:** Basis sifting with public check-sample exclusion, Cascade-style multi-pass block-parity error correction (tracking leaked parity bits), Toeplitz privacy amplification, and browser Web Crypto **AES-GCM** message encryption (disabled automatically when QBER requires aborting).

## Run Locally (Windows PowerShell)

Prerequisites: **Node.js 20+** and **npm**. Use `npm.cmd` if PowerShell blocks `npm.ps1`.

```powershell
npm.cmd install
npm.cmd run build:data   # Regenerates src/data/qkdModel.json from qkd_dataset_randomized.csv
npm.cmd test             # Runs verify-bb84.mjs and test-qshield.mjs
npm.cmd run lint         # ESLint check
npm.cmd run build        # TypeScript + Vite production build
npm.cmd run dev          # Local dev server at http://localhost:5173/
```

## Educational Scope

Q-SHIELD is an educational software simulator and dataset-analysis demonstrator. It does not perform physical quantum transmission or provide formal production cryptographic security.
