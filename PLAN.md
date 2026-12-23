# Lacunae Site: Plan

Rebuild of the old Lacunae applied-research site (computational design in AEC, 2006-2019) as a modern static site.

- **Host:** GitHub Pages, `https://rolyhudson.github.io/lacunae/`
- **Stack:** Vite + React + React Router + React Three Fiber (drei). TypeScript.
- **Source of truth for content:** the legacy per-project `.txt` files plus images, read from a local
  archive via `LACUNAE_SRC` (read-only, never published as-is).
- **Progress:** see `TRACKER.md`. Working rules: see `CLAUDE.md`.

## Goals
1. A bold, cutting-edge portfolio of ~22 curated projects that reads as a body of work, not an archive.
2. One reusable 3D framework replacing ~55 hand-copied three.js pages.
3. Climate work (Clima-Colombia, Climate Classification, Colombia Climate Data Processing) lives in its own repos and is *summarised and linked* here.
4. Total published site well under 1 GB (target < 300 MB), no file > 25 MB, no secrets, no server code.

## Scope decisions (agreed)
| Decision | Outcome |
|---|---|
| Generator | Vite + React Router (SPA) + React Three Fiber |
| Climate projects | Separate apps: `rolyhudson/climaColombiaOrg` (already on Pages), `rolyhudson/climacolombia`. Site holds 3 short summary pages that link out |
| CentroCiclistaBoyacense | Dropped |
| SG50 | ~35 process viewers collapse into one step-through viewer |
| Stubs | One "Other work" page: one-line summary + one image each; click opens the image (lightbox) |
| Culled outright | SuperveneLacunae, VP, results, presentations, stale duplicate html, PHP / `.htaccess` / `error_log`, `snagit.exe` |
| Repo | `rolyhudson/lacunae`, public, Pages at `/lacunae/` |

## Phases

Phases 1 and 2 run in parallel. Phase 3 needs Phase 1's design tokens. Phase 5 needs 2, 3 and 4.

### Phase 0: Setup and safeguards (0.5 day)
- Scaffold Vite + React + TS, React Router, R3F, drei, ESLint/Prettier.
- `git init`, `.gitignore` (blocks `source/`, `*.php`, `.env`, `*.exe`, large files), pre-commit size check.
- `vite.config.ts` with `base: '/lacunae/'`; React Router `basename`.
- GitHub repo `rolyhudson/lacunae`, Pages via Actions.
- **Exit:** blank site deploys to the Pages URL from CI.

### Phase 1: UI/UX definition (short, timeboxed to ~1 week)
The design is driven by `docs/design/brief.md`: a provocation ("show what a decision does, instead of what it is"), the rules we break (navigation by scale; visible process), and three directions (Plausible, Stretch, Unreasonable). Sketches live in `sketches/`; process notes in `docs/design/notes.md`. The task list below still applies, read through that brief.

Purpose: decide the look before building 22 pages. Output is decisions and one proven prototype, not a finished design.
- **1.1 Brief and audience.** Who visits (clients, collaborators, academics, recruiters); what they should do/feel; 3 competitor or inspiration references; tone ("bold, technical, confident").
- **1.2 Visual direction.** 2-3 divergent directions as moodboards or quick HTML sketches; pick one. Must be genuinely bold: strong typography, large imagery, motion with restraint, the 3D as the hero.
- **1.3 Design system v0.** Tokens (colour, type scale, spacing, motion), light/dark, core components (project card, tag chip, filter bar, lightbox, viewer chrome).
- **1.4 Information architecture.** Home (the zoom) / project index (filter by scale, year and tags), project page template, Publications, Other work, About. Flat URLs (`/projects/:slug`). Climate summaries are Territory-band project pages, not a section. Decided in `docs/design/ia.md`.
- **1.5 Wireframes.** Home, index, project page (image-led, 3D-led, link-out variants), Other work, mobile.
- **1.6 Prototype and gate.** Build one real project page (Lansdowne Road) with a real 3D model in the chosen direction. Review: performance, readability, mobile, accessibility, WebGL fallback.
- **Exit gate:** direction approved by Roland; tokens committed to `src/design/`; wireframes in `docs/design/`.
- **Constraints to design for:** GitHub Pages static hosting, mobile first, WCAG AA contrast, `prefers-reduced-motion`, no-WebGL fallback (poster image).

### Phase 2: Content pipeline (2 days) - parallel with Phase 1
Build-time scripts in `scripts/`; the source folder is read via the `LACUNAE_SRC` env var and never copied wholesale.
- **2.1 Parser.** Read each `<Project>/<Project>.txt` (KEYWORDS, DESCRIPTION, 3D, VIDEOS, LINKS, DATE, PLACE, DOWNLOADMETA). Tolerate format drift (missing `endDescrip`, loose-JSON link blocks with single quotes, the multi-object LINKS in Lost City).
- **2.2 Content model.** Output `src/content/projects.json` with slug, title, date, place, tags, summary, body, images, models, videos, links, downloads, group. Schema-validate.
- **2.3 Merge map.** `content/merge-map.json`: Free labs -> one; Lansdowne Roof + Stadium; OG x3; Towers; SQ_85 + Sheet metal; stadium tools family; training.
- **2.4 Image optimiser.** Resize and convert to WebP/AVIF, thumbnails, dimensions manifest (target ~250 MB -> < 80 MB). SVG kept or optimised.
- **2.5 Link audit.** Rewrite or drop links to dead hosts (rolson.org, lacunae.io, clima-colombia.org); HTTP-check all external links, Sketchfab and YouTube embeds; report to `docs/link-audit.md`.
- **2.6 Publications.** Convert `publications.js` to JSON; copy 15 PDFs from `downloads/publications`. Flag the publisher-permission question per paper.
- **Exit:** `npm run content` produces a clean, validated manifest and optimised assets.

### Phase 3: Site shell (3 days) - needs Phase 1
- Router, layout, navigation, theming, page transitions, SEO head (title/description/OG per route).
- Project index with tag/place/date filtering, project template, lightbox, Publications page, About, 404.
- **Prerender decision:** SPA means crawlers see an empty shell. Use build-time prerendering of every route (e.g. `vite-react-ssg`) + `sitemap.xml` + the `404.html` redirect fallback for deep links. Decide in task 3.1.
- **Exit:** every route renders from the manifest with placeholder 3D.

### Phase 4: 3D framework (4-5 days) - starts after 1.6 prototype
- **4.1 Scene core.** `<Viewer>` with R3F canvas, orbit controls, fit-to-bounds (replaces `setCameraFromBSphere`), Z-up to Y-up normalise, lighting, edge rendering, reduced-motion and no-WebGL fallbacks, lazy load, pause off-screen.
- **4.2 Data converters** (`scripts/convert-3d`). Legacy `var coords=[...]` / faces / colours JS and legacy three `JSONLoader` JSON -> compact binary (`.bin`) + small JSON header (quantised floats). Decimate or drop `SQ_85/linedata36.js` (17 MB).
- **4.3 Components.** `<LineModel>`, `<MeshModel>` (vertex/face colours, optional control panel via leva), `<StepViewer>` (stepper/slider with captions).
- **4.4 SG50 StepViewer.** Collapse ~35 `processModels` into one story: original (SUTD) -> rationalisation steps -> final, with captions from the old pages ("Rationalising to conic sections", dates).
- **4.5 Interactive ports (3).** `bowlMaster` (parametric seating bowl generator), SG50 `layers`, OGHalifax `natural_lighting` results explorer (morning / afternoon / allday).
- **4.6 Embeds.** `<Embed>` wrapper for Sketchfab and YouTube: click-to-load facade, no third-party load until clicked.
- **Exit:** every legacy viewer has a ported equivalent or an explicit "dropped" note in the tracker.

### Phase 5: Project migration (5 days) - needs 2, 3, 4
Batches of related projects; each project must pass the definition of done in `CLAUDE.md`.
1. **Stadiums and bowls:** Lansdowne Road (Stadium + Roof), Forest Green Rovers, Seating Bowl Generator, SeatView, TORO, Stadium tools family (Seating Design Tool, Stadium Competition, Hockey Rink Tool), Racetrack.
2. **Geometry rationalisation:** SG50, Singapore Domes, Hotel Columns, Daegu Library, SQ_85 (+ Sheet metal), Towers (Blackfriars / Gazprom / Moscow).
3. **Design and research:** Miami Shade, Chicago Kiosk, Lost City, SmartGeometryTroy, Free labs, OG optimisation (3 merged), Distributed BIM dashboard, REschool2018, Photo sculptures (SamsonPhotos).
4. **Edit pass:** rewrite summaries to be tight, confident and consistent; check client naming and IP (see below).

### Phase 6: Climate link-outs and Other work (1 day)
- Three summary pages (Clima-Colombia, Climate Classification App, Colombia Climate Data Processing): short summary, hero image, key facts (funders, partners, years), links to `rolyhudson.github.io/climaColombiaOrg` and the GitHub repos; Design Modelling Symposium 2017 paper on Publications.
- **Other work** (single page): list of short entries, each = one info sentence + one image; click opens the image in a lightbox. Entries: Popeso, Advanced Building Laboratory, Medeu Visitor Centre, Journal Cover Illustration, 3dMesh Head Mask, Professional training (Ian Simpson Architects + Ramboll). Data: `content/other-work.json`.

### Phase 7: QA and hardening (2 days)
- Lighthouse (perf/a11y/SEO) on key routes; keyboard and screen-reader pass; mobile real-device check; GPU-light fallback.
- Link checker in CI; bundle and asset-size budget in CI (fail > 25 MB per file, > 300 MB total).
- Secrets and IP sweep: grep for credentials, personal data, client-confidential imagery.
- Redirect/legacy-URL note: old `*.html` URLs will not exist (rolson.org is dead, so low value; confirm).

### Phase 8: Launch (0.5 day)
- Merge to `main`, Pages deploy via Actions, verify live URLs, submit sitemap.
- Housekeeping outside this repo: security cleanup on the two climate repos (see private notes); add a README link back to the Lacunae site on both.

## Risks and open questions
| # | Risk / question | Mitigation |
|---|---|---|
| 1 | SPA hurts SEO and deep links on Pages | Prerender all routes; `404.html` fallback (decide in 3.1) |
| 2 | Legacy 3D data large and Z-up CAD units | Convert to quantised binary; decimate; normalise at load |
| 3 | Client names and imagery on legacy pages | Edit pass in Phase 5; owner confirms what's fine to show |
| 4 | Publisher permissions for PDFs (esp. IJAC) | Per-paper check in 2.6; link to open versions where possible |
| 6 | Sketchfab/YouTube embeds may be gone | Link audit 2.5; poster image fallback |
| 7 | "Bold" can cost performance and accessibility | Gate in 1.6; budgets in Phase 7 |

## Suggested order and rough effort
Phase 0 -> (1 || 2) -> 3 -> 4 -> 5 -> 6 -> 7 -> 8. About 3-4 working weeks end to end; the critical path runs through the 1.6 gate and Phase 4.
