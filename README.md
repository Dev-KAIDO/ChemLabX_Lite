<div align="center">

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Language-English-0f766e?style=for-the-badge" alt="English"></a>
  <a href="./README.ar.md"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-0891b2?style=for-the-badge" alt="Arabic"></a>
</p>

<img src="./assets/chemlab-cover.svg" alt="ChemLabX Lite — Animated Virtual Chemistry Lab Cover" width="100%">

<br><br>

<a href="https://dev-kaido.github.io/ChemLabX_Lite/"><img src="https://img.shields.io/badge/Launch%20Live%20Lab-GitHub%20Pages-0f766e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Launch Live ChemLabX Lite"></a>
<a href="#experiment-catalog-14-guided-labs"><img src="https://img.shields.io/badge/Catalog-185%20Materials%20%7C%2028%20Reactions-0891b2?style=for-the-badge" alt="185 Materials and 28 Reactions"></a>
<a href="#offline-first-pwa-architecture"><img src="https://img.shields.io/badge/Service%20Worker-chemlabx--v20-059669?style=for-the-badge" alt="Service Worker chemlabx-v20"></a>
<a href="#verification--data-integrity"><img src="https://img.shields.io/badge/Validators-4%2F4%20PASS-16a34a?style=for-the-badge" alt="4 of 4 Validators PASS"></a>
<a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge" alt="MIT License"></a>

<h1>ChemLabX Lite</h1>

<h3><strong>An Offline-First Virtual Chemistry Lab PWA &mdash; Bilingual, Safe &amp; Cloud-Free</strong></h3>

<p><em>Mix, heat, filter, stir, cool &amp; measure across 185 chemicals and 28 validated reactions &mdash; right inside your browser with zero backend and zero runtime network calls.</em></p>

<p>
  <a href="#live-reaction-bench-preview"><strong>Live Bench</strong></a> &bull;
  <a href="#the-learning-loop"><strong>Learning Loop</strong></a> &bull;
  <a href="#classroom--role-workflows"><strong>Roles</strong></a> &bull;
  <a href="#experiment-catalog-14-guided-labs"><strong>14 Experiments</strong></a> &bull;
  <a href="#safety-engine--architecture"><strong>Safety</strong></a> &bull;
  <a href="#offline-first-pwa-architecture"><strong>Offline PWA</strong></a> &bull;
  <a href="#run-locally--live-demo"><strong>Run</strong></a> &bull;
  <a href="#verification--data-integrity"><strong>Verify</strong></a>
</p>

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Try It Live

<div align="center">

<a href="https://dev-kaido.github.io/ChemLabX_Lite/"><img src="https://img.shields.io/badge/OPEN%20CHEMLABX%20LITE-PLAY%20IN%20BROWSER-0f766e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open ChemLabX Lite Live Demo"></a>

<sub><em>No download or signup server required. Installable as a standalone PWA via your browser's <strong>Install / Add to Home Screen</strong> menu.</em></sub>

</div>

<br>

<div align="center">
<img src="./assets/chemlab-showcase.jpg" alt="ChemLabX Lite Virtual Chemistry Studio — Borosilicate glassware bench, precipitate swirls, pH indicator arc, and molecular wireframes" width="100%">
</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Live Reaction Bench Preview

Every effect below uses exact reaction equations, `danger` flags, `tempChange`, `phChange`, and `XP` values pulled directly from [`js/data/reactions.js`](./js/data/reactions.js):

<div align="center">
<img src="./assets/reaction-lab.gif" alt="Animated ChemLabX Lite Virtual Reaction Bench showing Sodium + Water, Copper(II) Sulfate + NaOH, and Vinegar + Baking Soda" width="100%">
<sub><em>Real dataset simulation preview: exothermic gas evolution (<code>Na + H&#8322;O</code>), royal-blue precipitation (<code>CuSO&#8324; + NaOH</code>), and CO&#8322; effervescence (<code>CH&#8323;COOH + NaHCO&#8323;</code>).</em></sub>
</div>

<br>

### Verified Dataset Snapshot

| Metric | Verified Value | Authoritative Source |
| --- | ---: | --- |
| **Chemical Materials** | **185** unique keys | [`js/data/materials.js`](./js/data/materials.js) |
| **Validated Reactions** | **28** reactions | [`js/data/reactions.js`](./js/data/reactions.js) |
| **Guided Experiments** | **14** retained labs | [`js/data/content/experiments.js`](./js/data/content/experiments.js) |
| **Bilingual Lessons &amp; Quiz** | **6 lessons &middot; 20 Q** | [`js/data/content/manifest.js`](./js/data/content/manifest.js) |
| **Gamified Achievements** | **15 badges** | [`js/data/achievements.js`](./js/data/achievements.js) |
| **Self-Hosted Pages &amp; Fonts** | **10 HTML &middot; 16 `.woff2`** | Zero Google Fonts / CDN calls |
| **Offline Service Worker** | **`chemlabx-v20`** | [`sw.js`](./sw.js) |

<img src="./assets/chem-divider.svg" alt="" width="100%">

## The Learning Loop

ChemLabX Lite moves chemistry education beyond passive reading into a short, safe scientific cycle: hypothesize, prepare safely, experiment interactively, inspect evidence, and progress.

<div align="center">
<img src="./assets/lab-journey-premium.svg" alt="ChemLabX Lite 5-Stage Learning Loop from Learn to Grow" width="100%">
</div>

<br>

| Stage | What Happens Inside the Lab | Learner Outcome |
| --- | --- | --- |
| **01 &middot; Learn** | Bite-sized bilingual lesson + instant quiz feedback | Initial hypothesis, never random guessing |
| **02 &middot; Prepare** | Shelf material selection + visible hazard warnings | Safe setup within explicit limits |
| **03 &middot; Explore** | Mix, heat, cool, stir, filter &amp; measure in the vessel | Comparable hands-on observations |
| **04 &middot; Observe** | Live color, thermal (`&Delta;T`), pH (`&Delta;pH`), gas &amp; precipitate cues | Evidence-backed chemical reasoning |
| **05 &middot; Grow** | XP progression, 15 achievement badges &amp; safe retries | Persistent local mastery on device |

> **Design Principle:** *Mistakes are never hidden &mdash; learners iterate safely with hazard verdicts surfaced **before** visual simulation.*

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Classroom & Role Workflows

Built as a clean **Foundation build (`4.0.0-foundation`)** with full multi-role flows powered locally by `IndexedDB`, `localStorage`, and fail-closed RBAC ([`js/domain/authorization.js`](./js/domain/authorization.js)):

<table>
<tr>
<td width="33%" valign="top">
<h3>&#x1F393; Student (<code>TASK-013.3.1</code>)</h3>
<ul>
  <li>Join classes with a unique <strong>Join Code</strong></li>
  <li>Interactive lab, 6 lessons &amp; 20-question quiz</li>
  <li>Assignment filters (<em>All / Pending / Submitted / Returned</em>)</li>
  <li>Domain-enforced submissions via <code>Education.submitAssignment()</code></li>
  <li>Submission history, feedback display &amp; 15 badges</li>
</ul>
</td>
<td width="33%" valign="top">
<h3>&#x1F469;&#x200D;&#x1F3EB; Teacher (<code>TASK-013.2</code>)</h3>
<ul>
  <li>Create &amp; manage unlimited owned classes</li>
  <li>Add/remove students &amp; share join codes</li>
  <li>Draft, publish &amp; archive lab/lesson/quiz assignments</li>
  <li>Filter submissions &amp; return graded feedback</li>
  <li>Domain-enforced class ownership checks</li>
</ul>
</td>
<td width="33%" valign="top">
<h3>&#x1F6E1;&#xFE0F; Admin &amp; RBAC (<code>TASK-012</code>)</h3>
<ul>
  <li>Local user &amp; role governance panel (<code>admin.html</code>)</li>
  <li>Auto-provisioning for Teacher/Student profiles</li>
  <li>Trusted actor identity &amp; fail-closed reads</li>
  <li>4 roles &times; 8 permissions verified via Python</li>
  <li>Immutable audit trail via <code>changejournal.js</code></li>
</ul>
</td>
</tr>
</table>

<details>
<summary><strong>Local Demo Accounts</strong> (for local evaluation only &mdash; do not use in production)</summary>

| Role | Email | Password |
| --- | --- | --- |
| **Student** | `student@chemlabx.com` | `student123` |
| **Teacher** | `teacher@chemlabx.com` | `teacher123` |
| **Admin** | `admin@chemlabx.com` | `admin123` |

</details>

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Experiment Catalog (14 Guided Labs)

All 14 retained experiments are cross-validated against [`js/data/reactions.js`](./js/data/reactions.js) by [`test/validate_content.py`](./test/validate_content.py) (`K&#8322;Cr&#8322;O&#8327;+HCl` is intentionally excluded).

<details open>
<summary><strong>Expand Full 14-Experiment Table (Equations, Effects, &Delta;T, &Delta;pH, Safety &amp; XP)</strong></summary>

| # | Experiment | Balanced Equation | Observed Effect | Safety | &Delta;T | &Delta;pH | XP |
|---:|---|---|---|:---:|---:|---:|---:|
| **01** | Sodium + Water | `2Na + 2H₂O → 2NaOH + H₂↑` | Vigorous explosion &amp; H₂ gas | &#x26A0;&#xFE0F; Danger | `+45°C` | `+4.5` | `25` |
| **02** | Acid-Base Neutralization | `HCl + NaOH → NaCl + H₂O` | Complete neutralization | &#x2705; Safe | `+8°C` | `-1.0` | `15` |
| **03** | Zinc + Acid | `Zn + 2HCl → ZnCl₂ + H₂↑` | Hydrogen gas evolution | &#x26A0;&#xFE0F; Danger | `+12°C` | `-0.5` | `20` |
| **04** | Copper Deposition | `CuSO₄ + Zn → ZnSO₄ + Cu↓` | Copper precipitate on zinc | &#x2705; Safe | `+5°C` | `0.0` | `20` |
| **05** | Permanganate + Peroxide | `2KMnO₄ + 3H₂O₂ → 2MnO₂↓ + 2KOH + 3O₂↑` | Vigorous oxidation &amp; O₂ | &#x26A0;&#xFE0F; Danger | `+30°C` | `+2.0` | `35` |
| **06** | Silver Deposition | `2AgNO₃ + Cu → Cu(NO₃)₂ + 2Ag↓` | Silver crystals on copper | &#x2705; Safe | `+3°C` | `0.0` | `25` |
| **07** | Carbonate + Acid | `CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑` | CO₂ effervescence | &#x2705; Safe | `+6°C` | `-0.6` | `14` |
| **08** | Ammonia + Acid | `NH₃ + HCl → NH₄Cl` | White NH₄Cl smoke | &#x2705; Safe | `+6°C` | `-0.4` | `16` |
| **09** | Iron Hydroxide | `FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl` | Brown-red precipitate | &#x2705; Safe | `+3°C` | `+0.5` | `16` |
| **10** | Copper Hydroxide | `CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄` | Vivid blue precipitate | &#x2705; Safe | `+3°C` | `+0.8` | `16` |
| **11** | Slaking Lime | `CaO + H₂O → Ca(OH)₂` | Strong exothermic slaking | &#x26A0;&#xFE0F; Danger | `+40°C` | `+5.0` | `20` |
| **12** | Silver Chloride | `AgNO₃ + NaCl → AgCl↓ + NaNO₃` | White AgCl precipitate | &#x2705; Safe | `+2°C` | `0.0` | `18` |
| **13** | Sulfuric Acid Dilution | `H₂SO₄ + H₂O → (dilute)` | Highly exothermic (acid&rarr;water!) | &#x26A0;&#xFE0F; Danger | `+30°C` | `-2.0` | `15` |
| **14** | Vinegar + Baking Soda | `CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑` | Classic CO₂ foam volcano | &#x2705; Safe | `+4°C` | `-0.5` | `12` |

</details>

<details>
<summary><strong>Explore the 6 Bilingual Lessons &amp; 15 Achievement Badges</strong></summary>

- **6 Structured Lessons (`content-v1`):**
  1. Chemistry Basics (Elements, Compounds &amp; Reaction Types)
  2. Acids &amp; Bases (pH Scale &amp; Neutralization)
  3. Oxidation &amp; Reduction (Redox &amp; Electron Transfer)
  4. Chemical Reactions (Rates, Catalysts &amp; Classification)
  5. Organic Chemistry (Hydrocarbons, Alcohols &amp; Organic Acids)
  6. Lab Safety (PPE, Handling &amp; Emergency Procedures)
- **15 Achievements (`js/data/achievements.js`):** First Reaction, Active Researcher, Active Chemist, 50/100/200 XP milestones, Heating/Stirring/Filtration/Cooling/Pressure Experts, Tool Master, Accurate Researcher, Safety Aware, and Measurement Master.

</details>

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Safety Engine & Architecture

ChemLabX Lite isolates chemistry evaluation and safety rules as pure, versioned domain modules so UI rendering never invents outcomes or skips hazard warnings (from [`docs/architecture/08-chemistry-safety-boundary.mmd`](./docs/architecture/08-chemistry-safety-boundary.mmd)):

```mermaid
flowchart TD
    UI["UI Layer (renders representations &amp; verdicts only)"] --> CMD["Application: Laboratory Command"]
    CMD --> CHEM["Chemistry Engine (pure, versioned)"]
    CMD --> SAFE["Safety Engine (pure, versioned)"]
    CHEM --> DATASET["Pinned Chemistry Dataset (validated-v1)"]
    SAFE --> SAFEMODEL["Pinned Safety Model (prototype-rules-v1)"]
    SAFE -->|read-only ports| DATASET
    CHEM --> RESULT["DeterminationResult (pure data)"]
    SAFE --> VERDICT["RiskVerdict (Safe / Warning / Dangerous / Critical)"]
    RESULT --> UI
    VERDICT --> UI

    style UI fill:#042436,stroke:#67e8f9,color:#f0fdfa
    style CHEM fill:#0f4c49,stroke:#5eead4,color:#ecfdf5
    style SAFE fill:#5c3a0a,stroke:#fde68a,color:#fffbeb
    style VERDICT fill:#7f1d1d,stroke:#f87171,color:#fef2f2
```

More architecture specs live under [`docs/architecture/`](./docs/architecture/) (including school offline mode, RBAC model, sync foundation spec, and versioning).

---

## Offline-First PWA Architecture

<div align="center">
<img src="./assets/offline-architecture.svg" alt="ChemLabX Lite Air-Gapped Offline-First Architecture with Service Worker chemlabx-v20" width="100%">
</div>

- **Zero backend &amp; zero cloud database** &mdash; progress stays independently in each visitor's browser (`IndexedDB` + `localStorage`).
- **Self-hosted typography** &mdash; all **16 `.woff2` files** (`Cairo`, `Inter`, `Roboto Mono`) load locally with **0 Google Fonts requests**.
- **Deterministic precaching** &mdash; Service Worker [`chemlabx-v20`](./sw.js) caches all 10 pages, stylesheets, domain modules, icons, and fonts for instant offline launch.
- **Educational notice** &mdash; this is a local educational prototype, not an accredited scientific or medical reference.

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Run Locally & Live Demo

- **Live Web / PWA:** <https://dev-kaido.github.io/ChemLabX_Lite/> *(GitHub Pages active &mdash; HTTPS enforced)*
- **Why a local server?** Browsers block Service Workers on `file://`, so launch over `http://127.0.0.1`:

```bash
# Option A: Python (Windows / macOS / Linux)
git clone https://github.com/Dev-KAIDO/ChemLabX_Lite.git
cd ChemLabX_Lite
python -m http.server 8765
# Open http://127.0.0.1:8765/index.html
```

```powershell
# Option B: Built-in PowerShell Server (Windows)
powershell -NoProfile -ExecutionPolicy Bypass -File test/server.ps1 -Port 8765
```

<img src="./assets/chem-divider.svg" alt="" width="100%">

## Verification & Data Integrity

Run the **4 standalone Python validators** and the PowerShell end-to-end suite locally:

```powershell
# Standalone domain & integrity validators
python test/validate_content.py        # 37/37 PASS (SHA-256 contentHash verified)
python test/validate_chemistry.py      # PASS (185 materials, 28 reactions, 14 experiments)
python test/validate_changejournal.py  # PASS (ops, entity types, 11 required fields)
python test/validate_authorization.py  # PASS (4 roles, 8 permissions matrix)

# Full browser verification suite (online / offline x2 / preload)
powershell -NoProfile -ExecutionPolicy Bypass -File test/verify.ps1
```

> **Current Status Summary:** All **4 Python validators pass** locally on `def9fb6`, [`TASK-013.3.1-FINAL-REPORT.md`](./TASK-013.3.1-FINAL-REPORT.md) records **189 PASS / 0 FAIL**, and GitHub Pages deployment (`pages-build-deployment`) succeeded. *(Note: the latest `ChemLabX Lite CI` workflow run reported a failure on GitHub Actions; browser `verify.ps1` requires a local Chrome run and was not re-executed in this documentation-only update.)*

### Project Structure & Pinned Versions

```text
ChemLabX_Lite/
├── index.html … admin.html        # 10 interactive app pages
├── manifest.webmanifest · sw.js   # PWA manifest + Service Worker (chemlabx-v20)
├── css/                           # Theme tokens, RTL/LTR styles & local fonts
├── js/core/                       # i18n, auth, db, ui, versions, dataport
├── js/domain/                     # chemistry, safety, education, authorization, changejournal
├── js/data/                       # 185 materials, 28 reactions, 15 badges, content-v1
├── js/lab/                        # engine, bench, effects, particles, shelf
├── js/pages/                      # Page controllers (student, teacher, admin, lab)
├── fonts/                         # 16 self-hosted .woff2 files + licenses
├── test/                          # Harness, 4 Python validators, server & verify.ps1
├── docs/architecture/             # 10 Mermaid specs & foundation ADRs
└── assets/                        # Animated README visuals + PWA icons (192 / 512)
```

```text
APP_VERSION=4.0.0-foundation
SCHEMA_VERSION=2
CONTENT_VERSION=content-v1
CHEMISTRY_DATA_VERSION=validated-v1
SAFETY_MODEL_VERSION=prototype-rules-v1
SW_CACHE=chemlabx-v20
CONTENT_HASH=b52ba5d76b47faece3d998775a3daad42acae0b0704fbdeb1d1c194b4b6c77e6
```

---

## Limitations & Roadmap

- **Current Scope:** Browser-local storage only (clearing browser data clears progress), no cloud sync, no server-backed classrooms, and educational content is structurally validated rather than peer-reviewed by accredited chemists.
- **Next Milestones:** Expand verified experiment packs, deepen reaction explanations &amp; student feedback, keep offline performance &amp; accessibility strict before adding any backend complexity.

## License

**MIT License** &mdash; see [`LICENSE`](./LICENSE).  
Self-hosted fonts (`Cairo`, `Inter`, `Roboto Mono`) retain their original licenses in [`fonts/LICENSE.txt`](./fonts/LICENSE.txt) (SIL OFL 1.1 &amp; Apache 2.0).

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div align="center">

<a href="https://github.com/Dev-KAIDO"><img src="https://img.shields.io/badge/Creator-Eng__Abdulrhaman%20%28Dev--KAIDO%29-0f766e?style=for-the-badge&logo=github&logoColor=white" alt="Creator Eng Abdulrhaman"></a>
<a href="https://github.com/Dev-KAIDO/Eng_KAIDO"><img src="https://img.shields.io/badge/Portfolio-Eng__KAIDO-0891b2?style=for-the-badge&logo=github&logoColor=white" alt="Engineering Portfolio"></a>

<br><br>

**Learn safely &middot; Experiment locally &middot; Understand deeply**

</div>
