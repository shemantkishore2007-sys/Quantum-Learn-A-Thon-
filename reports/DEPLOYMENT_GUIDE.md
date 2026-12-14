# Q-SHIELD — Deployment & Local Run Guide (`DEPLOYMENT_GUIDE.md`)

**Date:** 14 December 2026  
**Architecture:** 100% static client-side SPA (React 19 + TypeScript + Vite + Three.js). Zero backend required.

---

## 1. Run Locally (Windows PowerShell)

Use `npm.cmd` in PowerShell if script execution policy blocks `npm.ps1`:

```powershell
$env:Path = 'C:\Program Files\nodejs;' + $env:Path

# Install dependencies (if fresh clone)
npm.cmd install

# (Optional) Regenerate src/data/qkdModel.json from qkd_dataset_randomized.csv
npm.cmd run build:data

# Run all verification tests (BB84 + AES-GCM + dataset cross-check)
npm.cmd test

# Run ESLint and production build
npm.cmd run lint
npm.cmd run build

# Start dev server (http://localhost:5173/)
npm.cmd run dev
```

---

## 2. Deploy When Ready (Manual — Not Executed Automatically)

Git is installed on this machine (`C:\Program Files\Git\cmd\git.exe`) and a local checkpoint commit (`2399444`) was created before this build. No remote is configured and nothing has been pushed.

To publish to GitHub (`shemantkishore2007-sys/Quantum-Learn-A-Thon-`) and trigger Vercel auto-deploy:

```powershell
# 1. Review changes
git status

# 2. Commit your reviewed work
git add .
git commit -m "Upgrade Q-SHIELD: dataset pipeline, AES-GCM demo, editorial story & particle core"

# 3. Connect remote (if not already connected) and push
git remote add origin https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon-.git
git push -u origin main
```

**Vercel Settings:** Framework `Vite` · Build Command `npm run build` · Output Directory `dist`.  
Because `src/data/qkdModel.json` is committed cleanly (~50 KB), Vercel does not need the 1.39 MB raw CSV (`*.csv` is ignored in `.gitignore`).
