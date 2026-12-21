# Lacunae Site: Tracker

Update this file in the same change as the work it describes. Plan lives in `PLAN.md`.

**Legend:** `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` dropped
**Last updated:** 2026-12-21 · **Current phase:** 0 (in progress)

## Phase 0: Setup and safeguards
- [x] 0.1 Scaffold Vite + React + TS; React Router 8, R3F 9, drei 10, three 0.188 installed; oxlint for linting (Prettier deliberately not added yet). `npm run build` and `npm run lint` pass. Note: single 1.2 MB JS chunk (three.js); fix with lazy-loaded viewer in Phase 4
- [x] 0.2 `git init`, `.gitignore`, pre-commit size/secret check (`scripts/check-staged.mjs` via `.githooks`, enabled with `core.hooksPath`)
- [x] 0.3 Base path `/lacunae/` (overridable via `VITE_BASE`); Router basename wired to `import.meta.env.BASE_URL`
- [~] 0.4 GitHub repo `rolyhudson/lacunae` public; first push done; `.github/workflows/deploy.yml` added (lint, build, 404.html fallback, 25 MB budget, deploy). **Owner:** Settings -> Pages -> Source = "GitHub Actions" (workflow fails at deploy until set)
- Local folder is still named `lacunae-site`; the repo and package are `lacunae`. Rename the folder later if wanted (update paths in `PLAN.md` and `CLAUDE.md`)
- [ ] 0.5 Blank site deploys from CI (exit)

## Phase 1: UI/UX definition (timebox ~3 days)
- [ ] 1.1 Brief, audience, references
- [ ] 1.2 Visual direction: 2-3 options, pick one
- [ ] 1.3 Design system v0 (tokens, light/dark, core components)
- [ ] 1.4 Information architecture and URL scheme
- [ ] 1.5 Wireframes (home, index, project variants, Other work, mobile)
- [ ] 1.6 Prototype: Lansdowne Road page with a real 3D model
- [ ] 1.7 **GATE:** Roland approves direction

## Phase 2: Content pipeline
- [ ] 2.1 `.txt` parser tolerant of format drift
- [ ] 2.2 Content model + schema -> `src/content/projects.json`
- [ ] 2.3 Merge map (`content/merge-map.json`)
- [ ] 2.4 Image optimiser (WebP/AVIF, thumbs, dimensions)
- [ ] 2.5 Link audit -> `docs/link-audit.md`
- [ ] 2.6 Publications JSON + PDFs; permission flags

## Phase 3: Site shell
- [ ] 3.1 Decide + implement prerender / sitemap / 404 fallback
- [ ] 3.2 Router, layout, nav, theming, transitions
- [ ] 3.3 Project index with filters
- [ ] 3.4 Project page template (+ lightbox)
- [ ] 3.5 Publications, About, 404
- [ ] 3.6 SEO head per route

## Phase 4: 3D framework
- [ ] 4.1 `<Viewer>` core (fit, Z-up normalise, fallbacks, lazy)
- [ ] 4.2 Data converters (coords JS + legacy JSON -> binary)
- [ ] 4.3 `<LineModel>`, `<MeshModel>`, `<StepViewer>`
- [ ] 4.4 SG50 step-through (collapse ~35 viewers)
- [ ] 4.5a Port `bowlMaster` (Seating Bowl Generator)
- [ ] 4.5b Port SG50 `layers`
- [ ] 4.5c Port OGHalifax `natural_lighting` explorer
- [ ] 4.6 `<Embed>` click-to-load (Sketchfab, YouTube)

## Phase 5: Project migration
Source folder names in `S3-dump`. Status per project; `done` = meets definition of done in `CLAUDE.md`.

| # | Page | Source folder(s) | Batch | Status | Notes |
|---|---|---|---|---|---|
| 1 | Lansdowne Road | Lansdowne Road Stadium, Lansdowne Road Roof | 1 | todo | 76+ files, 3 papers, 4 Sketchfab; also the 1.6 prototype |
| 2 | Forest Green Rovers Stadium | Forest Green Rovers Stadium | 1 | todo | 54 imgs, 6 videos |
| 3 | Seating Bowl Generator | Seating Bowl Generator | 1 | todo | interactive port 4.5a |
| 4 | SeatView | SeatView | 1 | todo | |
| 5 | TORO | TORO | 1 | todo | external links only |
| 6 | Stadium tools | Stadium Seating Design Tool, Stadium Competition, Hockey Rink Tool | 1 | todo | merged family |
| 7 | Racetrack design tool | Racetrack design tool | 1 | todo | |
| 8 | SG50 | SG50 | 2 | todo | StepViewer 4.4 + layers 4.5b |
| 9 | Singapore Domes | Singapore Domes | 2 | todo | |
| 10 | Hotel Columns | Hotel Columns | 2 | todo | |
| 11 | Daegu Library | DaeguLibrary | 2 | todo | |
| 12 | SQ_85 + Sheet metal | SQ_85, Sheet metal tools | 2 | todo | 17 MB linedata36.js |
| 13 | Towers | Blackfriars Tower, Gazprom Tower, Moscow Tower | 2 | todo | PhD sections |
| 14 | Miami Shade | Miami Shade | 3 | todo | |
| 15 | Chicago Kiosk | ChicagoKiosk | 3 | todo | |
| 16 | Lost City | Lost City | 3 | todo | |
| 17 | SmartGeometry Troy | SmartGeometryTroy | 3 | todo | |
| 18 | Free labs | Free lab 1, Free lab 2, Free lab 3 | 3 | todo | merged |
| 19 | OG optimisation | OGBazinet, OGVernacularMOO, OGHalifaxHomeOffice | 3 | todo | explorer port 4.5c |
| 20 | Distributed BIM dashboard | Distributed BIM dashboard | 3 | todo | server upload bits dropped |
| 21 | REschool2018 | REschool2018 | 3 | todo | |
| 22 | Samson Photos | SamsonPhotos | 3 | todo | |
- [ ] 5.4 Edit pass: summaries, client naming, IP check

## Phase 6: Climate link-outs and Other work
- [ ] 6.1 Clima-Colombia summary -> `rolyhudson.github.io/climaColombiaOrg` + repo
- [ ] 6.2 Climate Classification App summary -> `rolyhudson/climacolombia`
- [ ] 6.3 Colombia Climate Data Processing summary
- [ ] 6.4 Other work page (sentence + one image + lightbox): Popeso, Advanced Building Laboratory, Medeu Visitor Centre, Journal Cover Illustration, 3dMesh Head Mask, Professional training (Ian Simpson + Ramboll)

## Phase 7: QA and hardening
- [ ] 7.1 Lighthouse perf/a11y/SEO on key routes
- [ ] 7.2 Keyboard / screen reader / mobile device pass
- [ ] 7.3 CI: link check + asset budgets (25 MB/file, 300 MB total)
- [ ] 7.4 Secrets, personal data and client-confidentiality sweep
- [ ] 7.5 Legacy URL note confirmed

## Phase 8: Launch
- [ ] 8.1 Deploy to `main`; verify live URLs; sitemap
- [ ] 8.2 **Owner:** security cleanup on the climate repos (details in private notes)
- [ ] 8.3 Back-links from the two climate repos to the site

## Decisions log
| Date | Decision |
|---|---|
| 2026-12-21 | Hosting at `rolyhudson.github.io/lacunae` |
| 2026-12-21 | Stack: Vite + React Router + React Three Fiber |
| 2026-12-21 | Climate projects become independent apps; site links out with short summaries |
| 2026-12-21 | CentroCiclistaBoyacense dropped |
| 2026-12-21 | SG50 viewers collapse into one step-through |
| 2026-12-21 | Stubs go on one "Other work" page: sentence + one image, click opens image |
| 2026-12-21 | UI to be bold and cutting edge; dedicated UI/UX phase (Phase 1) before the build |
| 2026-12-21 | Repo renamed `lacunae-site` -> `lacunae` and made public; Pages at `/lacunae/`. Private working notes moved to gitignored `CLAUDE.local.md` before the first push |

## Open questions
- [ ] Prerender approach (3.1): `vite-react-ssg` vs plain SPA + 404 fallback
- [ ] Which client names/imagery are OK to show on project pages?
- [ ] Publisher permission for the 15 PDFs (esp. IJAC)
- [ ] Site identity: "Lacunae" branding only, or a named author byline?
- [ ] Domain: `lacunae.io` looks lapsed; stay on github.io?

## Session log
| Date | Who | What |
|---|---|---|
| 2026-12-21 | Claude | Surveyed legacy site (48 folders, 4.8 GB) and builder; agreed scope; created PLAN.md, TRACKER.md, CLAUDE.md. No code yet |
