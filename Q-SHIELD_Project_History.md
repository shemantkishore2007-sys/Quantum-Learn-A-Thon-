# Q-SHIELD --- Complete Project History & Technical Handover

*Last consolidated: 14 December 2026*\
*Project: Q-SHIELD*\
*Event: Quantum Learn-A-Thon 2026 --- Track 03: Quantum Cryptography
(Simulate BB84)*

------------------------------------------------------------------------

## 1. Project at a glance

**Q-SHIELD** is an educational, interactive web project built around the
BB84 quantum key distribution (QKD) protocol. Its central purpose is to
help a beginner understand how Alice and Bob can establish a shared
secret key using quantum states, and how an eavesdropper (Eve) can be
detected through an increase in the quantum bit error rate (QBER).

The project is designed as more than a static explanation. It combines
protocol simulation, step-by-step learning/lab views, visual
representations of photon polarization, an optional Eve attack, and a 3D
quantum-network scene.

### Current known project status

-   Front end: React + TypeScript + Vite.
-   Project folder: `C:\Users\HEMANT KISHORE\Desktop\Q-SHIELD`
-   GitHub repository:
    <https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon->
-   Main branch: `main`
-   Recorded initial commit: `48ef1a795d42f649be23b418c7f41c8a791c3b1f`
-   Commit message: `Initial commit - Q-SHIELD Quantum Cryptography`
-   Recorded repository state: local `main` and GitHub `main`
    synchronized at that commit.
-   Production build: succeeded (`tsc -b && vite build`); Vite reported
    579 modules transformed.
-   Deployment: Vercel project `quantum-learn-a-thon`, URL
    <https://quantum-learn-a-thon.vercel.app/>.
-   Recorded Vercel state: deployment shown as **Ready**, connected to
    the GitHub repository and `main` branch.
-   Known build warning: the generated JavaScript bundle was
    approximately 1,352.93 kB, triggering Vite's chunk-size warning.
    This is a performance/bundle-optimization warning, not a failed
    build.

This status reflects the latest project history available in the saved
conversation context. Re-run Git and build checks before relying on it
as the live state.

------------------------------------------------------------------------

## 2. Origin and motivation

The project began in the context of the **Quantum Learn-A-Thon 2026**
event. The user was considering the available tracks and asked whether
the quantum cryptography track was achievable despite starting with
essentially no quantum-computing background.

The selected challenge was:

> **Track 03 --- QKD (Quantum Cryptography): Simulate BB84**

The challenge description called for a simulation of the BB84 Quantum
Key Distribution protocol, with visual representation of photon
polarization states, an Eve toggle, and a demonstration of how an
intercept-and-resend attack disturbs the quantum states and raises QBER.

The user's starting point was beginner-level quantum knowledge. A
preparation approach was discussed around six days of learning/building,
approximately four hours per day, starting from zero. The project was
intended to be both a working prototype and something the user could
explain to judges.

### Important product direction

The project needed to make the underlying science understandable, not
merely show a flashy animation. The main learning story is:

1.  Alice prepares photons using randomly selected bit values and
    polarization bases.
2.  Bob independently chooses measurement bases.
3.  Alice and Bob compare bases publicly and keep only positions where
    their bases matched (basis sifting).
4.  They compare a sample to estimate the error rate.
5.  If Eve intercepts and resends photons using randomly chosen bases,
    she can introduce detectable errors.
6.  QBER is used as a signal that the channel may have been disturbed.

The visual challenge specifically highlighted two polarization bases:

-   Rectilinear basis: `+`
-   Diagonal basis: `×`

The polarization symbols used in the implementation/UI notes include:

-   `↔`
-   `↕`
-   `↗`
-   `↘`

These represent the four polarization orientations used to illustrate
the two BB84 bases.

------------------------------------------------------------------------

## 3. Event and preparation timeline

### 7--8 December 2026: Track selection and beginner preparation

-   The user reviewed the Quantum Learn-A-Thon tracks and asked for
    explanations and a comparison of difficulty.
-   The user selected Track 03, quantum cryptography / BB84.
-   The user asked whether a Lenovo Yoga laptop would be sufficient or
    whether a gaming laptop was needed. The project proceeded as a
    browser-based React application; no GPU-heavy gaming hardware was
    required for the core web implementation.
-   A six-day preparation plan was requested, with roughly four hours
    per day and no assumed prior quantum knowledge.
-   Lessons were started from fundamentals, including classical
    computing versus quantum computing.
-   The user expressed concern that teammates had little knowledge and
    decided to take primary responsibility for learning and building.

### 10--12 December 2026: Implementation and visual refinement

-   The project was developed using the React + TypeScript + Vite stack.
-   The user worked on the BB84 simulation and the visual presentation.
-   Three.js-related packages were installed to support the 3D scene:
    -   `three`
    -   `@react-three/fiber`
    -   `@react-three/drei`
-   UI refinement included positioning the Alice--Bob connection line,
    preventing the "EVE INTERCEPTING" label from overlapping, and
    reducing oversized interface boxes.
-   A fullscreen option for the 3D scene was discussed/implemented in
    the scene workflow.
-   The user wanted the simulation and 3D experience to be visible
    together, including a side-by-side presentation.

### 13--14 December 2026: Finalization, build, GitHub and deployment

-   The project reached a working prototype state.
-   The user prepared the repository and production build.
-   The first Git attempt failed because the local folder did not yet
    contain a `.git` directory.
-   The repository was subsequently initialized and the initial commit
    was recorded as pushed to GitHub.
-   A production build completed successfully.
-   The Vercel deployment was connected to the GitHub repository and was
    shown as Ready.

### Event schedule recorded in the project history

-   **14 December 2026:** Online preliminary round.
-   **15 December 2026:** Offline finale.

------------------------------------------------------------------------

## 4. Technology stack

  -----------------------------------------------------------------------
  Area                    Technology              Purpose
  ----------------------- ----------------------- -----------------------
  UI                      React                   Component-based
                                                  interface

  Language                TypeScript              Typed application code

  Build/dev server        Vite                    Local development and
                                                  production build

  3D rendering            Three.js                3D graphics

  React 3D integration    `@react-three/fiber`    Three.js scene
                                                  components in React

  3D helpers              `@react-three/drei`     Helpers such as
                                                  controls, stars and
                                                  floating elements

  Source control          Git                     Local version history

  Remote repository       GitHub                  Hosted source
                                                  repository

  Deployment              Vercel                  Hosted production
                                                  website
  -----------------------------------------------------------------------

### Development environment

-   Operating system: Windows.
-   Editor: Visual Studio Code.
-   Shell: PowerShell.
-   Local project directory: `C:\Users\HEMANT KISHORE\Desktop\Q-SHIELD`.
-   Development server was run using npm commands such as
    `npm.cmd run dev`.
-   The Vite development server used port `5173` by default; a second
    run was attempted on `5174`.

------------------------------------------------------------------------

## 5. BB84 simulation: scientific and functional concept

### 5.1 The two bases

BB84 uses two measurement bases:

-   **Rectilinear (`+`)**: horizontal/vertical polarization.
-   **Diagonal (`×`)**: diagonal/anti-diagonal polarization.

A sender and receiver independently choose bases. A measurement in the
matching basis can recover the encoded bit reliably in the idealized
protocol. A measurement in the other basis does not reveal the original
bit with certainty.

### 5.2 Basis sifting

After the quantum transmission and measurements, Alice and Bob compare
the bases they used over a public classical channel. They retain only
the positions where the bases match. The retained positions form the
sifted key before later checks and processing.

### 5.3 Eve / intercept-and-resend demonstration

The project requirements include an Eve toggle. When enabled, Eve
intercepts photons, measures them using a basis, and sends replacement
states onward. If Eve chooses the wrong basis, the measurement can
disturb the state. Bob may then obtain a result that differs from
Alice's original bit.

The simulation is expected to make the effect visible through an
increase in QBER. The educational point is that eavesdropping can leave
statistical evidence in the shared channel.

### 5.4 QBER

QBER means **Quantum Bit Error Rate**. It is the fraction of compared
key bits that disagree. In this project it is used as the visual signal
for channel disturbance and possible eavesdropping.

The saved project notes specify that enabling Eve should cause the
simulation to show disturbed/collapsed states and a spike in QBER. Exact
numerical thresholds, privacy-amplification implementation, or
security-proof details were not preserved in the available project notes
and should not be assumed without inspecting the source.

------------------------------------------------------------------------

## 6. Known source files and components

The following paths/names were recorded from the project history. The
list is not guaranteed to include every file in the repository.

### Main application and protocol logic

-   `src/App.tsx` --- main React application entry/component.
-   `App.css` --- application styling (the saved notes mention
    `App.css`; verify its exact path in the current repository).
-   `bb84.ts` --- BB84 simulation logic.
-   `polarization.ts` --- polarization-related logic/types or helpers.

A recorded simulation call was:

``` ts
simulateBB84(32, eveEnabled)
```

The saved notes identify `32` as the photon/bit count passed to the
simulator and `eveEnabled` as the Eve toggle state. The exact returned
object structure was named `SimulationResult`.

### Learning/lab components

The project history records these components:

-   `ProtocolExplorer.tsx`
-   `MeasurementLab.tsx`
-   `KeyGenerationLab.tsx`
-   `ErrorCorrectionLab.tsx`
-   `ValidationLab.tsx`

These names indicate a learning flow split into protocol exploration,
measurement, key generation, error correction, and validation. The exact
detailed behavior of each screen should be confirmed from the current
source code.

### Visual / demonstration components

-   `QuantumScene.tsx`
-   `QuantumScene3D.tsx`
-   `JudgeDemo`
-   `ProjectInfo`

`QuantumScene` and `QuantumScene3D` are recorded as scene-related
components. `JudgeDemo` and `ProjectInfo` are also listed among the
committed project components.

------------------------------------------------------------------------

## 7. 3D scene implementation notes

The project used React Three Fiber and Drei to create a 3D
quantum-network visualization.

### Recorded scene elements

-   `QuantumScene3D` component.
-   `QuantumNetwork` scene.
-   `Photon` component.
-   `NetworkNode` component.
-   Alice, Eve and Bob network nodes.
-   Connecting lines between the nodes.
-   Orbit controls for scene navigation.
-   Ambient and point lighting.
-   Star-field background.
-   Floating visual elements.

### Recorded implementation details

The saved development notes include these implementation details:

-   Photon sphere geometry: `sphereGeometry args={[0.12, 24, 24]}`.
-   Photon color: `#00ffff`.
-   Network node sphere geometry:
    `sphereGeometry args={[0.48, 32, 32]}`.
-   Node emissive color was used to make the nodes appear illuminated.
-   The scene used `ambientLight`, `pointLight` elements, `Stars`,
    `Line`, `Float`, and `OrbitControls`.
-   Orbit controls were configured for interaction with the 3D scene.
-   A fullscreen toggle was discussed for the 3D view.

These are recorded implementation notes, not a guarantee that every
exact value remains unchanged in the latest source.

### Visual refinement history

The user specifically worked on:

-   Lowering the line between Alice and Bob so it aligned better with
    the layout.
-   Fixing the overlap of the "EVE INTERCEPTING" label.
-   Reducing the size of two oversized boxes.
-   Showing the 3D scene and simulation pages side-by-side.
-   Providing a fullscreen view for the 3D visualization.

------------------------------------------------------------------------

## 8. User interface and experience goals

The user wanted the website to feel polished, clear, engaging and
understandable to someone with no prior knowledge of quantum computing.

The user also requested a rigorous website audit using Cursor: the site
should be run, every clickable feature tested, and the experience
reviewed as if by a real critic evaluating a beginner-facing product.
The audit criteria included:

-   Whether each feature works when clicked.
-   Whether the purpose of each control is understandable.
-   Whether the website is human-friendly.
-   Whether the visual design is eye-catching without becoming
    confusing.
-   Whether the overall experience is suitable for a beginner.
-   Whether the project can be explained and demonstrated clearly to
    judges.

The user wanted a master plan before an AI coding agent began making
changes. The desired workflow was: inspect the project, explain the
audit/implementation plan, get agreement, and only then proceed with
edits.

No completed full audit report or final numerical website rating is
recorded in the available context.

------------------------------------------------------------------------

## 9. Recorded simulation/UI behavior

The following behavior is explicitly present in the saved notes:

-   An Eve toggle controls whether the eavesdropper attack is enabled.
-   A **Run Simulation** button starts a simulation.
-   An `animationKey` state value was used in the UI flow to
    replay/retrigger animation.
-   The simulator call recorded in the notes is
    `simulateBB84(32, eveEnabled)`.
-   Photon states are represented with the symbols `↔`, `↕`, `↗`, and
    `↘`.
-   The visual explanation distinguishes the rectilinear (`+`) and
    diagonal (`×`) bases.
-   With Eve enabled, the intended demonstration is that
    intercept-and-resend disturbs states and raises QBER.

The saved notes do not contain the full current code, so details such as
the exact animation timing, random-number generation, QBER formula
implementation, or whether error correction and validation are
mathematically complete need to be checked in the repository.

------------------------------------------------------------------------

## 10. Development issues and troubleshooting history

### 10.1 PowerShell execution policy / npm

The user encountered a PowerShell script execution-policy issue when
using npm commands. The recorded workaround was to use the Windows
command shim:

``` powershell
npm.cmd install
```

and similarly:

``` powershell
npm.cmd run dev
npm.cmd run build
```

This avoids invoking the PowerShell `npm.ps1` script.

### 10.2 Rolldown native binding error

An error was encountered:

``` text
Cannot find module '@rolldown/binding-win32-x64-msvc'
```

This was associated with the Vite/Rolldown toolchain on Windows. The
saved notes record the error but do not preserve a definitive root-cause
analysis or the exact final repair steps. If it reappears, inspect the
installed Vite/Rolldown versions and reinstall dependencies cleanly
rather than assuming the old workaround.

### 10.3 Vite development-server lock

The user attempted to start Vite on port `5174`:

``` powershell
npm.cmd run dev -- --port 5174
```

Vite reported that another development process for the same project
already held a lock at:

``` text
http://localhost:5173/
```

with PID `11972`.

The error suggested `--bypass-lock`, but bypassing the lock should not
be the first choice. Check whether the original Vite terminal/process is
still running; stop that process cleanly before starting another server.

### 10.4 React hook error

A React hook error was mentioned during development. The exact error
text and final resolution were not retained in the available notes.

### 10.5 UI layout fixes

The user worked on the Alice--Bob line placement, Eve status label
overlap, and oversized boxes. These were visual refinement tasks rather
than build blockers.

### 10.6 Production build

A later production build succeeded:

``` powershell
npm.cmd run build
```

The recorded underlying build script was:

``` text
tsc -b && vite build
```

Vite reported 579 modules transformed. The generated JavaScript bundle
was about 1,352.93 kB and triggered a chunk-size warning. The build
itself succeeded.

------------------------------------------------------------------------

## 11. Git and GitHub history

### Repository details

-   GitHub owner/account: `shemantkishore2007-sys`
-   Repository: `Quantum-Learn-A-Thon-`
-   Remote URL:

``` text
https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon-.git
```

-   Local folder:

``` text
C:\Users\HEMANT KISHORE\Desktop\Q-SHIELD
```

-   Branch: `main`
-   Git author identity recorded:
    -   Name: `Hemant Kishore S`
    -   Email: `shemantkishore2007@gmail.com`

### Initial Git failure

The first attempt to add the remote and commit failed with:

``` text
fatal: not a git repository (or any of the parent directories): .git
```

The reason was that the local `Q-SHIELD` folder had not yet been
initialized as a Git repository. The missing step was:

``` powershell
git init
```

### Successful initial commit (recorded later)

The later project history records that the repository was initialized,
committed and pushed successfully.

-   Commit message:

``` text
Initial commit - Q-SHIELD Quantum Cryptography
```

-   Commit hash:

``` text
48ef1a795d42f649be23b418c7f41c8a791c3b1f
```

-   Recorded file count: 31 files.
-   Recorded insertions: 9,637.
-   Recorded status: local `main` and GitHub `main` synchronized at this
    commit.

### Git commands used / expected workflow

For future updates, from the project folder:

``` powershell
git status
git add .
git commit -m "Describe the update"
git push
```

The initial setup sequence, for reference, was:

``` powershell
git init
git remote add origin https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon-.git
git add .
git commit -m "Initial commit - Q-SHIELD Quantum Cryptography"
git branch -M main
git push -u origin main
```

If `origin` already exists, inspect it first:

``` powershell
git remote -v
```

If it points to the wrong repository, update it with:

``` powershell
git remote set-url origin https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon-.git
```

Do not force-push to resolve a rejected push unless the repository
history has been inspected and there is a deliberate reason to overwrite
remote history.

### `.gitignore` safety notes

The following exclusions were recommended:

``` gitignore
node_modules/
dist/
.env
.env.local
```

Do not commit API keys, passwords, tokens, or other secrets. Check the
repository before publishing if any environment files or credentials may
have been added.

------------------------------------------------------------------------

## 12. Deployment history

The project was connected to Vercel.

-   Vercel project name recorded: `quantum-learn-a-thon`.
-   Deployment URL:

<https://quantum-learn-a-thon.vercel.app/>

-   Connected GitHub repository:
    `shemantkishore2007-sys/Quantum-Learn-A-Thon-`.
-   Branch: `main`.
-   The saved status indicated the deployment was **Ready** and
    associated with the initial commit.

A successful local production build is a useful prerequisite, but it
does not by itself guarantee that every deployed route, control,
animation or browser interaction works. The deployed site should still
be manually tested.

------------------------------------------------------------------------

## 13. What is confirmed versus what still needs verification

### Confirmed in saved project history

-   The selected challenge is Track 03, QKD / BB84.
-   The project is named Q-SHIELD.
-   The front end uses React, TypeScript and Vite.
-   Three.js, React Three Fiber and Drei were installed for 3D
    visualization.
-   The Eve toggle and Run Simulation flow are part of the UI notes.
-   `simulateBB84(32, eveEnabled)` is a recorded simulator call.
-   The listed protocol, measurement, key-generation, error-correction
    and validation components exist in the recorded project file list.
-   The build succeeded, with a bundle-size warning.
-   The GitHub repository, main branch and initial commit hash are
    recorded.
-   A Vercel deployment URL and Ready status are recorded.

### Needs a fresh check in the current source/deployment

-   Whether every lab page is fully implemented and scientifically
    accurate.
-   The exact equations and randomization used by `bb84.ts`.
-   Whether the QBER calculation uses the correct sifted-key sample and
    denominator.
-   Whether error correction and validation are functional simulations
    or explanatory demonstrations.
-   Whether privacy amplification is implemented.
-   Whether the Eve attack is statistically modeled as intended across
    repeated runs.
-   Whether the 3D scene is synchronized with the protocol simulation or
    is a separate visualization.
-   Whether every button, navigation item, toggle, fullscreen control
    and responsive layout works.
-   Whether the deployed Vercel version matches the latest local commit.
-   Whether the large JavaScript bundle should be split using dynamic
    imports/code splitting.

These are verification tasks, not claims that the features are broken.

------------------------------------------------------------------------

## 14. Suggested next steps for a clean project handover

1.  Open the current `Q-SHIELD` folder in VS Code.
2.  Run `git status` and confirm the working tree is clean or review any
    uncommitted changes.
3.  Run `npm.cmd run build` and confirm the build still passes.
4.  Open the deployed Vercel URL and test the complete user journey.
5.  Test the simulator with Eve disabled and enabled; compare the
    displayed QBER over multiple runs.
6.  Verify the scientific explanation of basis selection, measurement,
    sifting and eavesdropping.
7.  Test the 3D scene, controls, fullscreen behavior and layout at
    different screen sizes.
8.  Review the bundle-size warning and consider splitting large 3D or
    visualization code into lazy-loaded chunks.
9.  Confirm `.env`, credentials, `node_modules` and build output are not
    accidentally committed.
10. Commit future changes with descriptive messages and push them to
    `main`.

------------------------------------------------------------------------

## 15. Short project description

**Q-SHIELD is an interactive BB84 quantum key distribution learning and
simulation platform.** It demonstrates how Alice and Bob encode and
measure photon polarization using rectilinear and diagonal bases, how
they sift a shared key, and how an intercept-and-resend eavesdropper can
introduce detectable errors. The platform combines a protocol simulator,
dedicated learning labs, visual photon-state representations, QBER
feedback and a 3D Alice--Eve--Bob quantum-network visualization to make
quantum cryptography easier to understand and demonstrate.

------------------------------------------------------------------------

## 16. Handover note

This document consolidates the Q-SHIELD details preserved in prior
conversation context as of 14 December 2026. It is a project-history
record, not a substitute for the live source code. Where exact
implementation details were not preserved, they are explicitly marked
for verification rather than filled in with assumptions.

**Primary links**

-   GitHub:
    <https://github.com/shemantkishore2007-sys/Quantum-Learn-A-Thon->
-   Vercel: <https://quantum-learn-a-thon.vercel.app/>
