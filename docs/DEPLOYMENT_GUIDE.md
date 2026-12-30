# FRAME.SYNC — Local Run & GitHub Deployment Guide

Everything in this kit was built and verified **locally first** without modifying or overwriting any of your existing GitHub repositories.

---

## 1. Run Locally

### Regenerate / verify animated GIFs & SVG assets
```powershell
cd C:\Users\itzfr\.gemini\antigravity\scratch\FRAME-SYNC
npm install
npm run generate:assets
npm run verify:assets
```

### Start the interactive portfolio website locally
```powershell
cd C:\Users\itzfr\.gemini\antigravity\scratch\FRAME-SYNC\website
npm install
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

### Build & preview production bundle
```powershell
npm run build
npm run preview
```

---

## 2. Deploy Option A (Recommended): Clean Root URL `https://itzframesync.github.io/`

### Step A — Update your GitHub Profile repo (`ItzFrameSync/ItzFrameSync`)
1. Copy into your `ItzFrameSync/ItzFrameSync` clone:
   - `README.md` (delete lowercase `readme.md` so there aren't two files!)
   - `assets/` (banners, characters, animations, icons, projects)
   - `.github/workflows/snake.yml` (upgraded cyan/violet contribution snake)
2. Commit and push to `main`.
3. Trigger **Actions → Generate Contribution Snake → Run workflow** once to refresh the `output` branch SVG with the new palette.

### Step B — Create & deploy the portfolio site repo (`ItzFrameSync/ItzFrameSync.github.io`)
1. Create a new public repo named **`ItzFrameSync.github.io`**.
2. Copy the contents of `FRAME-SYNC/website/` (including `.github/workflows/deploy.yml`, `public/`, `src/`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`) into that repo.
3. Push to `main`.
4. In repo **Settings → Pages**, set **Source** to **GitHub Actions**.
5. Wait for the `Deploy FRAME.SYNC Lab` workflow to turn green, then visit `https://itzframesync.github.io/` and `https://itzframesync.github.io/#/arcade`.

---

## 3. Deploy Option B: Single Monorepo (`ItzFrameSync/ItzFrameSync`)

If you prefer keeping everything inside `ItzFrameSync/ItzFrameSync`:
1. Copy `README.md`, `assets/`, `website/`, and `.github/workflows/` into `ItzFrameSync/ItzFrameSync`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `deploy-pages.yml` automatically sets `VITE_BASE_PATH=/ItzFrameSync/`, publishing to `https://itzframesync.github.io/ItzFrameSync/`.
4. *(If choosing Option B, update the two `https://itzframesync.github.io/` badge URLs in `README.md` to `https://itzframesync.github.io/ItzFrameSync/`.)*

---

## 4. Recommended Manual Follow-Up Tasks

- **Security (High Priority):** Rotate the hotspot/Wi-Fi password shown in `analog-project/8relaymodule.odp` Slide 6 and replace that slide with a redacted code screenshot.
- **Git author identity:** Your global `git config user.name` is currently `princejha2206`; update it before committing:
  ```powershell
  git config --global user.name "ItzFrameSync"
  git config --global user.email "princejha299@gmail.com"
  ```
- **Pin repositories:** On `https://github.com/ItzFrameSync`, pin `project-on-verilog-vivado-`, `project-on-matlab`, `internship`, `analog-project`, and `solidwork_project`.
- **Add repo descriptions, topics & MIT licenses** (and optionally apply the draft READMEs prepared in `docs/repo-readmes/`).
- **Add verified LinkedIn / Resume links** once available (replace the explicit placeholders in `README.md` and `website/src/data/portfolioData.ts`).
- **Update GitHub profile bio & website link** to point to your deployed GitHub Pages URL once live.
