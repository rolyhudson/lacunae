# Lacunae Site: Tracker

Update this file in the same change as the work it describes. Plan lives in `PLAN.md`.

**Legend:** `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` dropped
**Last updated:** 2026-12-29 · **Current phase:** 2 (content pipeline; 2.1 to 2.5 done; Phase 1 closed, gate 1.7 passed). Phase 1 history: 1.2 closed; 1.3 tokens v0 built (`src/design/`), dark mode and focus rule live in the sketches, dark mode checked by Roly in a browser and pushed; 1.4 IA approved (`docs/design/ia.md`); 1.5 wireframes approved (`docs/design/wireframes.md`); 1.6 Lansdowne Road prototype done, stage layout approved by Roly (`docs/design/prototype.md`); next 1.7 gate; Phase 0 complete

## Next up (handoff for a new session)
Read `CLAUDE.md` and `CLAUDE.local.md` first, then `docs/design/brief.md` and `docs/design/notes.md`.
0. **Gate 1.7 passed 2026-12-29; Phase 2 is done (2.1 to 2.6); Phase 3 started 2026-12-30 (3.1, 3.2 and 3.7 done, next 3.3).** Phases 3–5 are unlocked. 1.6 was done: Roly checked the prototype in a browser and approved the stage layout (2026-12-23). `LACUNAE_SRC=<archive> node scripts/prototype-images.mjs` once, then `npm run sketch:prototype` (port 5185) -> `/projects/lansdowne-road`, or `/?open=lansdowne-road` for the zoom handoff. Five questions for Roly at the end of `docs/design/prototype.md` (heading draft, size 430 vs 211 m, years, copy, prerendering). Lighthouse: desktop 100/100, mobile Perf 89 / A11y 100; 3D-led pages now use the Plausible stage (option B) (LCP is SPA render delay: prerender in 3.1). Phase 3 shell must use a data router (`createBrowserRouter`), or view transitions never run. Screenshots: Playwright's `chrome-headless-shell`; Lighthouse with Playwright's `chromium-1200` as `CHROME_PATH`; in Git Bash prefix Vite with `MSYS_NO_PATHCONV=1` or `--base /` gets mangled.
1. **Repo state:** everything through round 2f committed and pushed; push only with Roly's go-ahead (a push deploys; the sketches are in the public repo but not on the live site). (The stray `boundary-pushing-design-brief.md` template was deleted 2026-12-30.)
2. **Pages deploy live (0.4/0.5 done):** every push to `main` deploys to `https://rolyhudson.github.io/lacunae/`. Manual trigger: `gh workflow run deploy.yml`. Housekeeping: actions still target Node 20 (deprecated warning); bump versions on the next workflow edit.
3. **Next task: 1.2 sketch round 2** (in `sketches/unreasonable`, extended; the source of truth is the confirmed findings table in `docs/design/review-questions.md`). Build in this order, one commit each:
   a. ~~**Non-linear zoom**~~ **done (local, not yet felt on a real scroll):** content-weighted warp in `App.tsx` (`WARP`). The empty 16 to 630 km stretch went from 22% to 6% of the runway; 3 m to 1 km went from 35% to 48%. Tuning knobs: `FLOOR`, `SIGMA`. `#w=` links and jump buttons go through the same table. Roly scrolled it: tempo good.
   b. ~~**Interactive time strip**~~ **done (local; not yet tried with a pointer, headless Edge failing on this machine today):** ticks are buttons with hairline marks, spread within each year so same-year projects don't overlap; hover/focus shows a label and highlights the square; click/Enter flies to a frame where the project is about a third of the width. One tab stop, arrows/Home/End move (roving tabindex).
   c. ~~**Handoff**~~ **done:** `Card.tsx`. Click a label, a square edge or inside the smallest square; shared squares list their projects first. Keyboard path is the time strip (Enter flies and opens); Esc returns focus. Plan drawn from the model for SG50 and the bowl. Sketches now on fixed ports (Plausible 5181, Stretch 5182, Unreasonable 5183) so "Open" reaches the stand-ins. Consequence lines for SG50 and the bowl are drafts for Roly to check; the rest show "not written yet".
   d. ~~**Consequence headings and type**~~ **done:** display heading states the consequence, project name moves to the eyebrow (SG50 "Ten steps to a pavilion that can be built"; bowl "About 15 000 seats, each scored for its view"; Stretch "Ask for a better view, and the stand climbs"). Ledes, captions and data in monospace. `--hair` and `--wash` now shared in `sketches/plausible/src/styles.css`; 18 rules went 2 px -> 1 px. One face is not one seat: seats estimated as faces ÷ 4 (decided 2026-12-22), stat keeps the face count. Font decided (see below).
   Also done: the zoom lands on the Building preset (260 m) instead of 20 cm; hint says the zoom goes both ways; `#w=` still overrides; reload always lands on Building.
   e. ~~**Warning state (Stretch)**~~ **done (local):** the black fill is gone. An over-limit readout gets a hazard-hatched left edge, a filled hot "▲ Over limit" label (ink on hot) and the excess spelled out ("2.7° over the 34° safety limit"). On the section drawing, rows past the rake limit get a hot band under the eye line plus a labelled marker. Forced-colours fallback added. Defaults open over the limit (36.7°), so the page still opens on the warning. Hot covers warnings (decisions log). Roly checked it in a browser: works. Section drawing strokes (pitch, scale bar, stand, ghost, sightlines) now use `--hair`; only the warning band stays wide, as a highlight rather than a line. Diagram labels halved (0.65 m text in drawing units), warning triangle halved, focal point halved.
   f. ~~**One-line home statement**~~ **done, approved by Roly 2026-12-22**: Roly picked option B of three, framed as a past body of work. In a band under the mast on the zoom home, as the page's `h1`: "Software that shows architects and engineers what a design decision does, from a façade panel to a country's climate." Second line (mono, hidden under 700 px): "Lacunae, 2006–2019 · software architecture, systems engineering and computational design for architecture, engineering and construction" (agrees with LinkedIn). Frame readout and scale jumps now flow under the header instead of sitting at a fixed 4.5 rem. Dates follow the earliest project year in the data (2006); `PLAN.md` and the brief corrected from 2005. "Façade panel" kept. Checked at 375 px by Roly: works.
   **1.3 design tokens: built 2026-12-23** (proposal below confirmed by Roly). `src/design/tokens.css` is the one source (colour light/dark, line, type scale, space scale, focus, base); `tokens.ts` (`usePalette`) feeds canvas and three.js and re-renders on a light/dark flip; `numbers.ts` + `Nums.tsx` moved there. Sketches and `src/` import it; no hex left in components. Added tokens beyond the proposal: `--ink-soft`, `--grey-on-ink`, `--ghost`, `--faint`, `--plate` (see decisions log). Sketch dark mode is wired, not polished (agreed). Still to do in 1.3: core components (button, card, stat, legend) land with the Phase 3 shell rather than as sketch rewrites. Original brief: Move the decided tokens into `src/design/` as the one source, wire the sketches to it, replace hardcoded colours (`#d0d0d0`, `#3a3a3a`, `#eee`, `#9a9a9a`, `#b5b5b5`, `white`, the 3D `<color>` backgrounds and line materials, the zoom canvas `#ffffff`). Add spacing and type scales.
   - **Dark ("drawing on a lightbox"):** follows `prefers-color-scheme`, no toggle in v0. paper `#111111`, ink `#ebebeb` (15.8:1), grey `#9a9a9a` (6.7:1), wash `#2a2a2a`, rule `#bdbdbd` (light lines read heavier on dark, so dim the colour, keep 1 px), hot `#ff3d00` unchanged (5.3:1). New `--on-hot: #0a0a0a` in both modes: light ink on hot is 3.0:1 and fails, so the rule becomes "dark text on hot". Bowl result colours stay on a light plate in both modes.
   - **Focus:** one rule for everything: 2 px outline in ink + 2 px paper halo (box-shadow) outside it, square corners, `:focus-visible` only; outline carries it in forced-colours. Never hot. Replaces the 3 px (Plausible) and 2 px (strip) rings.
   - **Hot on paper is 3.5:1:** fine for graphics (bars, hatch, drawing marks), never for text.
   Then: IA (1.4) with type-of-work filters on the index, gate 1.7.
   ~~Second reviewer~~ dropped 2026-12-22: no second reviewer; the 10-minute learnability test waits for 7.2 or later.
   Roly reviewed (2026-12-22; all now `estimate` except the two `model` sizes; titles checked against `projects.ts`) the project sizes in `sketches/unreasonable/src/sizes.ts`. Edits there flow live into the squares, the scroll warp, the strip and the cards. Two gotchas: the five scale buttons are fixed frames (`BAND_FRAME`) and don't follow sizes; a title that doesn't match `sketches/plausible/src/projects.ts` exactly silently falls back to 1 m (a name check in `sketch:check` was offered, not built).
   Round 2 loose ends: hovering a strip tick whose project is out of frame only shows its label (option: a "smaller"/"larger" pointer); at 375 px, canvas labels run past their squares and the scale buttons sit over the drawing (fix in 1.5 mobile wireframe). SG50 and bowl consequence lines checked by Roly.
   **Type (decided):** Archivo variable (width 62–125%, weight 100–900) for display and text, IBM Plex Mono 400/700 for data; both OFL via Fontsource, self-hosted. `--condensed` (72%) is the display width; on the zoom the frame readout's width and weight follow scale (`scaleType` in `App.tsx`: 110%/600 at 20 cm to 62%/900 at 3000 km). Osifont (ISO 3098 lettering) for drawing labels only is still to do: not on npm, so source it and confirm its licence first.
4. **Phase 2 can run in parallel:** start with the `.txt` parser (2.1). `scripts/sketch-data.mjs` already has a decoder for the legacy bowl JSON (face layout `[64, a, b, c, colourIndex]`) to reuse in Phase 4.
5. **Design findings to act on** (details in `docs/design/notes.md`): the bowl is sideways (Z-up; review C3 confirmed), so normalise in 4.1 and the Plausible section slider cuts across the plan, not by tier; only 3 of 10 SG50 steps are diffable (keep the "different layer" state); the bowl export lost its colour legend (recover from the original definition or the SIMAUD 2015 paper if possible); the pitch polygon needs labelling or exclusion; font decided (see 3).
6. **Run the sketches:** `LACUNAE_SRC=<archive> npm run sketch:data` once, then `npm run sketch` (port 5181) / `sketch:stretch` (5182) / `sketch:unreasonable` (5183); fixed ports so the preview card's "Open" links resolve; checks: `npm run sketch:check`, `npm run lint`, `npm run build`. Headless-browser screenshots need a long virtual-time budget (software GL is slow) and an isolated profile; in Git Bash prefix Vite commands with `MSYS_NO_PATHCONV=1`; for the zoom use `#w=<m>&still`. Not yet verified: phone widths, real GPU, screen reader. On 2026-12-22 headless Edge kept crashing (GPU process exit, pipe conflict), so round 2b and 2c were checked by Roly in a real browser, not by screenshot.
7. **Reference: Roly's LinkedIn** (https://www.linkedin.com/in/roly-hudson-5847826/) links to this site, so site copy must agree with it: the Lacunae positioning, project facts and figures (e.g. AVIVA Stadium = Lansdowne Road), dates, and the climate MSc description for Phase 6. Match facts and positioning, not CV prose: the site shows the work. The mapping of LinkedIn entries to projects is in `CLAUDE.local.md`.
8. **Owner actions outside this repo** are in `CLAUDE.local.md` (security cleanup on the climate repos).

## Phase 0: Setup and safeguards
- [x] 0.1 Scaffold Vite + React + TS; React Router 8, R3F 9, drei 10, three 0.188 installed; oxlint for linting (Prettier deliberately not added yet). `npm run build` and `npm run lint` pass. Note: single 1.2 MB JS chunk (three.js); fix with lazy-loaded viewer in Phase 4
- [x] 0.2 `git init`, `.gitignore`, pre-commit size/secret check (`scripts/check-staged.mjs` via `.githooks`, enabled with `core.hooksPath`)
- [x] 0.3 Base path `/lacunae/` (overridable via `VITE_BASE`); Router basename wired to `import.meta.env.BASE_URL`
- [x] 0.4 GitHub repo `rolyhudson/lacunae` public; `.github/workflows/deploy.yml` (lint, build, 404.html fallback, 25 MB budget, deploy); Pages source set to GitHub Actions
- Local folder is still named `lacunae-site`; the repo and package are `lacunae`. Rename the folder later if wanted (update paths in `PLAN.md` and `CLAUDE.md`)
- [x] 0.5 Blank site deploys from CI (exit): run 51036699774 green, live URL returns 200

## Phase 1: UI/UX definition (timebox ~1 week; see `docs/design/brief.md`)
- [x] 1.1 Brief written: `docs/design/brief.md` (provocation, rules to break, constraints, three directions, kill criteria). Audience: potential clients, students, curious colleagues; byline "Lacunae" only. Style references: bruno-simon.com, iventions.com, by-kin.com
- [x] 1.2 Visual direction (round 2 approved 2026-12-22): three directions in `docs/design/brief.md`, all sketched on real data: Plausible `sketches/plausible` (`npm run sketch`), Stretch `sketches/stretch` (`npm run sketch:stretch`), Unreasonable `sketches/unreasonable` (`npm run sketch:unreasonable`). Layered reading: Unreasonable = navigation, Stretch = consequence pages, Plausible = object pages + accessible ruler. Review round 1 done (one reviewer); findings in `docs/design/review-questions.md`
- [~] 1.3 Design system v0: tokens + light/dark + focus done (`src/design/`); core components move to 3.2 with the shell
- [x] 1.4 Information architecture and URL scheme: `docs/design/ia.md` approved (routes, nav, filters, slugs); `content/tag-map.json` covers all 70 legacy keywords
- [x] 1.5 Wireframes: live greyscale pages (`sketches/wireframes`, `docs/design/wireframes.md`); approved 2026-12-23 after rounds 1–3 and a close-out pass (landing = Unreasonable, one site menu from the sketch label, index one scale at a time + Filter, bowl page = Stretch, project template + Smaller/Larger by size)
- [x] 1.6 Prototype: Lansdowne Road page with a real 3D model (`sketches/prototype`, `docs/design/prototype.md`): converter, poster, lazy viewer, click-to-load embed, lightbox; 3D-led pages on the Plausible stage (option B), approved by Roly 2026-12-23; Lighthouse desktop 100/100, mobile 89/100. Open: the five questions at the end of `prototype.md`
- [x] 1.7 **GATE:** Roly approved the direction on the sketches (2026-12-29); Phases 3-5 unlocked

## Phase 2: Content pipeline
- [x] 2.1 `.txt` parser tolerant of format drift: `scripts/lib/parse-project-txt.mjs` (pure; never throws, returns data + warnings) and `npm run content:check` (`LACUNAE_SRC=<archive>`, read-only report). All 43 project files parse; the only warning is the dropped CentroCiclistaBoyacense (date `2001502`). Handles CRLF/LF, BOM, Windows-1252, `end`/`endDescrip`, optional `SHORTDESCRIPTION`/`IFRAMEDESCRIPTION`, pseudo-JSON links and downloads (single quotes, trailing commas), YYYYMM or YYYY dates. `SuperveneLacunae` (no project `.txt`) is skipped. Tags are lower-cased only; `content/tag-map.json` cleans them in 2.2
- [x] 2.2 Content model + schema -> `src/content/projects.json`: `npm run content` (`scripts/content.mjs`, `LACUNAE_SRC=<archive>`) writes 25 pages + 6 other-work items from the merge map, tag map and parser; the model is `src/content/types.ts`, typed access `src/content/index.ts`. Fails, writing nothing, on an unmapped keyword, a folder not accounted for exactly once, a bad or duplicate slug, or a missing size. Band is derived from size at runtime, never stored. Legacy prose and link labels (they can name clients) go to gitignored `content/legacy-copy.json` for 5.4, not into the public JSON. See open questions for what it found
- [x] 2.3 Merge map (`content/merge-map.json`): 25 pages (slugs as `ia.md`), 6 other-work items, CentroCiclistaBoyacense dropped; sizes and zoom entries copied from `sketches/unreasonable/src/sizes.ts` (the merge map is now the site's source; `sizes.ts` stays the sketches' until they retire); `fileFixes` and `addTags` hooks for hand corrections (no tags added yet, see open questions)
- [x] 2.4 Image optimiser: `npm run images` (`scripts/images.mjs`) builds WebP (<= 1600 px, q78) + 480x360 thumbs + dimensions from the hand-curated `content/images.json` (per page: ordered `{src, id?, alt, caption?}`, first = lead, alt required, max 12, validated before anything is built); SVGs copied as drawn, GIFs become a still and are flagged `animated`; incremental (`--force` rebuilds). Output `public/img/<slug>/` is gitignored until the 5.4 client review; the manifest `src/content/images.json` is committed (`imagesFor(key)` in `src/content/index.ts`). `npm run images:sheet -- <slug>` makes a local contact sheet (`.contact/`, gitignored) of every legacy image for a page, to choose from. Only Lansdowne Road is curated (its 9 prototype images); the rest are curated per page in Phase 5 batches. AVIF skipped: WebP only keeps one `<img>` and the saving is small at these sizes (revisit if the 300 MB budget tightens). The archive holds 547 images (238 MB) before curation
- [x] 2.5 Link audit: `npm run links:audit` (`scripts/link-audit.mjs`) checks all 86 legacy links live (dead hosts listed, not fetched) -> `docs/link-audit.md` (labels and URL paths left out: they can name clients; detail in gitignored `content/.link-audit.json`). Result: 40 ok, 5 redirected, 2 broken, 22 unreachable (curl cross-check in the report), 6 dead-host, 4 empty, 1 blocked, 6 local. The audit only reports: rewrite/drop calls per link wait for Roly (open questions)
- [x] 2.5b Apply link dispositions: `scripts/lib/link-policy.mjs` (generic rules) + gitignored `content/link-fixes.json` (per-host drops and credit-only, since host names can identify clients) + the gitignored audit verdicts. Each link in `legacy-copy.json` gets a `fate` and `href`; originals stay in place so audit indices hold. Result of 86: 41 keep, 10 rewrite, 32 drop, 2 held (F1, F2), 1 credit only. `projects.json` unchanged (it carries no external links); the links reach pages at 5.x
- [x] 2.6 Publications: `npm run publications` (`scripts/publications.mjs`, run after `npm run content`) turns `publications.js` into `src/content/publications.json` (21 entries: 9 with a hosted PDF, 3 open link only (papers.cumincad.org, checked live), 9 citation only) and copies every hosted PDF (publications plus project downloads) to `public/papers/` (14 files, 39 MB). `content/publications-map.json` holds the file mapping, per-entry permission overrides and the one extra entry (the Clima-Colombia paper). Permission is `granted` for every hosted PDF (Roly's call, see decisions log); project downloads get the same flag

## Follow-ups (not in a phase yet)
- [ ] F1 Host the Climate Classification results viewer on GitHub (`S3-dump/results/index.html` + `geovis*` run folders, ~600 MB, so far over the site's budget and raw results dumps are barred from this repo). Belongs in `rolyhudson/climacolombia` (or a new results repo) with Pages; needs Roly's go-ahead before touching that repo. The run the old link used (`geovis2018_09_29_13_35_00`) is in the archive. Then 6.2 links to it and the dead `lacunae.io/geovis...` link is dropped
- [ ] F2 Host the legacy Seating Bowl Generator (`S3-dump/Seating Bowl Generator/Generator`: `bowlMaster.html`, `bowlFns.js`, three.js r-old, dat.gui, DXF/IFC export; `fileWrite.php` is server code and must not be copied) as a static live demo. Overlaps 4.5a (port to the shared viewer): decide whether F2 is a stopgap copy of the old tool or is replaced by the 4.5a port. Replaces the dead `lacunae.io/Seating Bowl Generator/...` link

## Phase 3: Site shell
- [x] 3.1 Prerender, sitemap, 404: `npm run build` now runs tsc, the client build, an SSR build of `src/entry-server.tsx`, then `scripts/prerender.mjs`, which writes `dist/<route>/index.html` for 30 URLs (home, projects, publications, other work, about, 25 project slugs), a real `404.html`, `sitemap.xml` and `robots.txt`. Routes live in `src/routes.tsx` (data router, shared by browser and server); pages are placeholders until 3.2 to 3.5. Checked in headless Chromium against `vite preview`: pages render with JavaScript off, hydrate with no console errors, client navigation works, an unknown URL gets the 404 page. CI no longer copies `index.html` to `404.html`
- [x] 3.2 Router, layout, nav, theming, transitions: `src/shell/` (`Shell` layout route, `SketchMenu`, `Footer`, `shell.css`), `src/design/base.css` (page primitives from the approved wireframes), real landing statement (`src/pages/Home.tsx`) and the final 404. As the wireframes: one nav system (wordmark + sketch-label menu on every page, current section marked), thin footer on inner pages only (climate repos, LinkedIn, dates), landing one screen with no footer, `viewTransition` on the wordmark and menu links, plain cut under reduced motion. Theming: follows the system through the tokens (no toggle), `color-scheme` and `theme-color` metas. Added: skip link, focus moves to `<main>` after a client navigation, `ScrollRestoration`, and a no-JS fallback (the menu links sit in the mast). Checked in headless Chromium: no hydration or console errors, menu by hover, click and Esc, 375 px with no overflow, light and dark by eye, JS off. Not checked: Lighthouse, a real phone, a screen reader, the view transition with a real pointer
- [x] 3.7 Home zoom: `src/zoom/` (`model.ts` items, warp, strip; `draw.ts` canvas and hit-testing; `Card.tsx` preview card; `Zoom.tsx`; `zoom.css`) ported from the Unreasonable sketch into the landing. Items come from `projects.json` (26 zoom entries); the zoom's short place labels and the two consequence lines (SG50, bowl) moved into `content/merge-map.json` (data, not code); the two geometry files it draws (bowl 397 kB, SG50 step 4 77 kB) are copied to `public/data/zoom/` by `npm run zoom:data`. Carried over as designed: continuous zoom 20 cm to 3000 km with the content-weighted warp, scale-driven readout type, jumps, interactive time strip (roving tab stop), card with plan, `#w=` links, `#w=&still` review mode, reduced-motion flight. From the confirmed wireframes: drawing sits under the statement with the readout left and jumps right, jumps drop to one row beneath the drawing under 700 px, a square is labelled only when the name fits and clears the next square. "Open" is a real link with a view transition. Prerendered: the readout, jumps, strip and a text list of every project are in the HTML; the canvas arrives after hydration. Checked in headless Chromium: wheel scroll, jumps, strip, card, Esc and focus return, canvas click, Open, Back, 375 px light and dark, JS off, no console errors. Lighthouse mobile on the landing: Perf 96, A11y 100, Best practices 100, SEO 90 (3.6 adds the description)
- [ ] 3.3 Project index with filters
- [ ] 3.4 Project page template (+ lightbox)
- [ ] 3.5 Publications, About (the 404 page was finished in 3.2; Publications reads `src/content/publications.json`, 2.6)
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
| 18 | Free labs | Free lab 1, Free lab 2, Free lab 3 | 3 | todo | merged into one page; two zoom entries (1 and 2 machines, Component; 3 shade, Room, 5 m) |
| 19 | OG optimisation | OGBazinet, OGVernacularMOO, OGHalifaxHomeOffice | 3 | todo | explorer port 4.5c |
| 20 | Distributed BIM dashboard | Distributed BIM dashboard | 3 | todo | server upload bits dropped |
| 21 | REschool2018 | REschool2018 | 3 | todo | |
| 22 | Photo sculptures (with Jonah Samson) | SamsonPhotos | 3 | todo | renamed 2026-12-23; credit the artist, confirm naming in 5.4 |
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
| 2026-12-22 | Design framed by a provocation brief: "show what a decision does, instead of what it is". Rules broken: navigation by scale (main), visible process (secondary). Phase 1 compressed to ~1 week |
| 2026-12-22 | Direction confirmed in principle as a layered combination: Unreasonable zoom as the front door (direction-setting), Stretch-style consequence pages where data supports it, Plausible-style object pages otherwise. The review gathers findings and does not compare sketches |
| 2026-12-22 | Review proceeds with one reviewer for now. Threshold: act on findings that confirm earlier ones, are cheap, or go to the heart of the provocation; taste-only findings stay hypotheses |
| 2026-12-22 | Review round 1 findings confirmed (10 actions in `docs/design/review-questions.md`). Scale stays the single navigation spine, with time as a second axis; type of work becomes index filters. Headings state the consequence, not the object |
| 2026-12-22 | No tool downloads hosted on the site: link out to the TORO plugin and the live climate sites |
| 2026-12-22 | Roly's LinkedIn profile is a reference: it will link to the site, so site copy agrees with its facts and Lacunae positioning |
| 2026-12-22 | One line weight (1 px hairline) for every rule, border and drawn square; measured vs proposal carried by solid vs dashed, not weight. Focus rings stay >= 2 px. Highlight = light grey wash (`#ececec`) under the geometry, no heavier edge. Both are token candidates for 1.3 |
| 2026-12-22 | Number style: SI grouping. Five or more digits grouped in threes by a thin gap (CSS margin, no character, so screen readers and copy-paste see plain digits); four digits and years ungrouped; no commas; decimal point. One formatter: `sketches/plausible/src/numbers.ts` + `Nums.tsx`; carries into the 1.3 tokens |
| 2026-12-22 | The zoom opens on the Building preset (densest scale, real geometry), not the 20 cm start; gives up the *Powers of Ten* build-up in favour of the geometry round 1 found most interesting |
| 2026-12-22 | The one hot accent (`#ff3d00`) means "look here" and covers both "what changed" and warnings; form tells them apart (change = thin bar beside one line; warning = hazard hatch + filled label + ▲ symbol + excess in words + mark on the drawing). Ink on hot only, never paper on hot. No second accent colour. Token candidate for 1.3 |
| 2026-12-22 | Home statement (option B): "Software that shows architects and engineers what a design decision does, from a façade panel to a country's climate." Lacunae framed as a past body of work (dated 2006–2019), not an active practice taking commissions; LinkedIn wording as the second line |
| 2026-12-22 | Home statement approved as written. Site dates follow the earliest project year in the data (2006), not a remembered start date |
| 2026-12-22 | Bowl copy talks in seats, estimated as analysed faces ÷ 4 (about 15 000), and says it is an estimate; the face count stays as the measured stat |
| 2026-12-22 | No second reviewer for round 2 |
| 2026-12-22 | Type: Archivo variable (display + text, width driven by scale on the zoom) + IBM Plex Mono (data); Osifont planned for drawing labels only, pending licence check. Easy to change later: one variable per family |
| 2026-12-22 | Free labs: one page (tools, then the structure built with them), two entries on the zoom: Free labs 1 and 2 (~1 m, Component) and Free lab 3 (~5 m, Room), both 2010. Size basis `estimate` = Roly's figure from memory; `proposal` = unreviewed |
| 2026-12-22 | Band thresholds: Component < 4 m, Room 4 to 30 m, Building 30 to 500 m, Site 500 m to 10 km, Territory > 10 km (`BAND_FROM` in `projects.ts`, one source). Sizes are the extent the work acts on: Miami Shade is a system applied to a site (600 m). Re-banded to Site: Miami Shade, TORO, Singapore Domes, Stadium seating tool. Towers sized by height (~50 floors at 4 m = 200 m), so Building; size = largest dimension, plan or height |
| 2026-12-23 | Tokens v0 confirmed as proposed: dark follows `prefers-color-scheme` (no toggle), `--on-hot` dark text on hot in both modes, one focus rule (2 px ink + 2 px paper halo, `:focus-visible`, never hot). Sketch dark mode wired but not polished; real dark-mode test is the Phase 3 shell |
| 2026-12-23 | Extra tokens for the remaining hardcoded greys: `--ink-soft` (idle text), `--grey-on-ink` (grey on an ink fill), `--ghost` and `--faint` (lines only, never text), `--plate` (light background for result colours, both modes) |
| 2026-12-23 | Flat project URLs: `/projects/:slug`, no scale band in the path, so moving a project to another band never breaks its link; slugs are permanent once published |
| 2026-12-23 | Tags, not a single type of work: each page's tags come from its legacy `KEYWORDS`, cleaned by `content/tag-map.json`, in three filter groups (What it does, Building type, Built with) plus page-only facts (competition, collaboration, funding, training). Only tags on 2+ pages become filters |
| 2026-12-23 | SamsonPhotos renamed "Photo sculptures", slug `photo-sculptures`, crediting artist Jonah Samson; his consent to be named checked in 5.4 |
| 2026-12-23 | IA approved: no `/climate` section (climate summaries are Territory-band project pages); no place filter (place shown, not filtered); slug table in `docs/design/ia.md` fixed, #19 = `daylight-acoustic-optimisation` (Roly) |
| 2026-12-23 | 1.5 wireframes are live greyscale pages (`sketches/wireframes`) on the real tokens and data, documented in `docs/design/wireframes.md`, not static drawings |
| 2026-12-23 | Zoom-to-page handoff: "Open" is a real link to `/projects/:slug`; the card's plan box and the page hero share a view-transition name so the square carries over; plain cut under reduced motion or without support. The zoom does not stay mounted behind pages |
| 2026-12-23 | Wireframe round 1 (Roly): home stays the Unreasonable sketch (no menu, no project list, zoom in the centre) plus one index link under the statement; header = wordmark + Projects (wordmark only on the landing); Publications, Other work, About in a small footer on every page; `/projects` = ruler across the top, one scale's list at a time (Plausible), Filter as a sixth option and the only mixed view, default Building; Free labs split kept on zoom and index; bowl page = the Stretch sketch as designed |
| 2026-12-23 | Wireframe round 2 (Roly): landing keeps the Unreasonable sketch's type sizes, scroll hint and centred frames; the "Unreasonable sketch: one continuous zoom" label stays as a process memory and opens the site menu (hover, plus click/tap/keyboard); no footer on the landing because scrolling drives the zoom |
| 2026-12-23 | Wireframe round 3 (Roly): one nav system site-wide. Every page uses the wordmark + sketch-label menu (Projects, Publications, Other work, About); no Projects link in the header, no navigation in the footer. Inner pages keep a thin footer (climate repos, LinkedIn after the byline, dates) |
| 2026-12-23 | Wireframe close-out (Roly): all remaining 1.5 proposals confirmed as written (zoom label rule, jumps below the drawing under 700 px, ruler as links, no-JS GET filter form, index rows without thumbnails, one project template, Smaller/Larger by size, heading rule, SG50 step-through, 3D on click behind a poster, link-out pages, facts as a definition list, 12-image grid + lightbox, Other work grid). Footer proposal superseded by round 3. A page with several zoom entries (Free labs) takes its smallest on the size walk |
| 2026-12-23 | 3D data format `lacunae-lines/1` (`scripts/convert-3d.mjs`): welded, Uint16-quantised positions + index, JSON header; poster rendered in Node from the same camera maths (`scripts/poster-3d.mjs`) as an alpha mask painted with the ink token. Lansdowne panels: 3.8 MB JS -> 586 KB at 1.6 mm |
| 2026-12-23 | Width-matched font fallbacks (fixes CLS 0.37 -> 0.001 on mobile): `--mono` falls back to Courier New, `--sans` to Arial, new `--sans-condensed` to Arial Narrow; every condensed rule uses it |
| 2026-12-23 | Prototype images stay gitignored until the 5.4 imagery review; `sharp` added as a dev dependency (2.4 needs it) |
| 2026-12-23 | Routing must use a data router (`createBrowserRouter`): React Router runs `viewTransition` only in data mode, so the 1.5 wireframes' handoff was a plain cut |
| 2026-12-23 | 3D-led project pages open on the Plausible stage (option B, Roly): the model fills the first screen under the header, heading over its top left on a paper wash, controls on the stage, caption in a bottom bar; under 700 px the heading stacks above. Every other project page keeps the stacked template. Viewer opens exactly on the poster at any box shape |
| 2026-12-23 | Lansdowne Road (1.6 questions, Roly): heading "One model, from first sketch to factory floor" approved; size 211 m, basis `model` (measured from the façade model, was ≈ 430 m estimate; still Building); merged page dated 2006–2008; draft lede and body accepted as the base for the 5.4 edit pass; Phase 3 prerenders pages to HTML at build (for mobile Perf ≥ 90), on a data router |
| 2026-12-23 | **Lansdowne Road is the model for every project page** (Roly): every page uses its shell, type, facts, body, gallery + lightbox, models, papers and Smaller / Larger. Only the hero varies by variant: 3D-led pages open on the stage with the model; image-led object pages open on the stage with one lead image (heading over its top left on the wash, stacked under 700 px); Seating Bowl keeps the Stretch layout, SG50 its step-through, climate pages the link-out hero. Supersedes the stacked lead image in wireframes proposal 14 |
| 2026-12-29 | Gate 1.7 passed: Roly approved the direction after running the sketches locally (landing = Unreasonable zoom, consequence pages = Stretch, project pages = Lansdowne Road model, tokens v0). Phases 3-5 unlocked; Phase 2 starts with 2.1 |
| 2026-12-29 | 2.2 content findings accepted (Roly): Free lab 3 takes the archive's 2012 (labs 1 and 2 stay 2010 and 2011); Lansdowne download `05_Shepherd.pdf` is `04_Shepherd.pdf`; Clima-Colombia paper added to the archive (`fileFixes` maps its filename); TORO gets hand tags Software tools, Information modelling, View analysis, Rhino + Grasshopper (`addTags` in the merge map); legacy prose and link labels stay in gitignored `content/legacy-copy.json` until the 5.4 client review |
| 2026-12-29 | 2.5 dispositions (Roly): `clima-colombia.org` links rewrite to `rolyhudson.github.io/climaColombiaOrg`; the Climate Classification results link and the Bowl Modeller link are not dropped but wait for GitHub-hosted replacements (follow-ups F1, F2); until then the pages carry no live link for them |
| 2026-12-30 | 3.7 home zoom (Claude, carrying the approved sketch and wireframe over; points to confirm): (1) the card shows no consequence line where none is written, instead of the sketch's "not written yet" note, because the site is public; (2) "Open" goes to every page, including those still placeholders until 3.4; (3) Back from a project lands on the Building preset, not the frame left (as the sketch's reload rule); (4) the label rule from wireframe proposal 3 applies at every width, so some desktop labels the sketch drew are now left off when they would overrun; (5) the drawing's box is the area under the statement (wireframe), so the frame is a little smaller than in the sketch at the same window size; (6) the card's plan carries the view-transition name `sq-<slug>`, and 3.4 must put the same name on the page hero |
| 2026-12-30 | 3.2 shell (Claude, reproducing the approved wireframes; no design changes): additions that are not in the wireframes and are plumbing, not design: the menu degrades to plain links without JavaScript (`html.js` class), focus moves to `<main>` after a client navigation, `ScrollRestoration` replaces the wireframe's scroll-to-top effect, and the review-only `?menu` hook is dropped. New task 3.7 added for the home zoom, which no task covered |
| 2026-12-30 | 3.1 prerender approach (Claude, within Roly's 2026-12-23 "prerender" decision): a ~60-line script over react-router's own static handler (`createStaticHandler` / `createStaticRouter`), not a framework or a plugin. Why: one dependency fewer, the base path, hydration and 404 are explicit, and it works with the data router view transitions need. Hydration data goes in `<head>` (`hydrate={false}`) so the markup in `#root` is exactly what `hydrateRoot` builds. Rule for pages: render on the server; three.js and anything needing `window` loads lazily on the client. Revisit only if a page needs loaders or per-route code splitting the script can't do |
| 2026-12-30 | Identity and scope (Roly): byline stays "Lacunae" only, no name on the site; domain `lacunae.io` is lapsed so the site stays on github.io; one "Since 2019" line on About points to LinkedIn, no post-2019 project pages; client names are fine to show, imagery is fine by default with exceptions (not Roly's, or under NDA) listed at the 5.4 edit pass; HKS contract work stays off |
| 2026-12-30 | 2.6 IASS (Roly): the Poirriez IASS 2016 paper is link-only, not hosted |
| 2026-12-30 | 2.6 IJAC (Roly): the two 2011 IJAC Aviva papers go `link-only`; readers are sent to the publisher DOI pages (10.1260/1478-0771.9.2.167 and .187); the Lansdowne download entries carry the same link. Everything else hosted stays `granted` |
| 2026-12-30 | 2.6 follow-up (Roly): the full thesis is not hosted; the entry links to the University of Bath research portal. The two files `Publications20182910.pdf` and `Publications211006.pdf` are ignored (not hosted, not listed). The Clima-Colombia paper links to its ResearchGate page |
| 2026-12-30 | 2.6 (Roly): every hosted PDF is set to permission `granted`, publisher permission not checked. Consequence: the PDFs (incl. the two IJAC papers and the 16.5 MB thesis) become public, and in git history, the moment the repo is pushed; flipping a flag later does not remove them from history. Entries with no local copy stay citation-only or link to the open papers.cumincad.org copy |
| 2026-12-30 | 2.5b (Roly): per-host overrides stay out of the public repo (gitignored `link-fixes.json`); `lrsdc.ie` dropped without a browser check; Frontis3d dropped (business closed); redirects rewritten to final hosts, or dropped if the page cannot be located (a deep link that now lands on a site root counts as lost); every unreachable link dropped |
| 2026-12-29 | 2.5 drop list approved (Roly): drop the empty-URL, 404, no-DNS, timed-out (Populous portfolio page, wikiclay) and expired-certificate links, plus `lrsdc.ie` after a browser check; keep Jonah Samson's credit by name without the link; redirected links move to their final hosts; scheme-less links get `https://`; ResearchGate 403 stays. Full list was reviewed in session (labels are private, so not recorded here) |
| 2026-12-21 | Repo renamed `lacunae-site` -> `lacunae` and made public; Pages at `/lacunae/`. Private working notes moved to gitignored `CLAUDE.local.md` before the first push |

## Open questions
- [x] Prerender approach (3.1): **prerender** (decided by Roly 2026-12-23); tool chosen in 3.1. 1.6 evidence: as an SPA the prototype scores mobile Perf 86, LCP 3.6 s, all render delay; prerendering is the proposed answer. Whichever tool, it must use a data router (view transitions need one)
- [x] Lansdowne Road (1.6), all decided by Roly 2026-12-23 (see decisions log): approve the draft heading "One model, from first sketch to factory floor"; size 430 m estimate vs 211 m measured from the model; years 2006–2008 for the merged page
- [x] Client names and imagery: decided by Roly 2026-12-30 (decisions log); the 5.4 pass lists exceptions
- [x] Publisher permission for the PDFs (closed by Roly 2026-12-30): set to `granted` by Roly 2026-12-30 (decisions log). Quick terms check 2026-12-30: IASS authors keep copyright and may post a PDF (page names institutional repositories, not personal sites); ACADIA authors keep rights (search result, page not read); eCAADe and SAGE (IJAC) pages blocked automated reads, not confirmed. IJAC's two 2011 papers were the risky pair and are now `link-only`. eCAADe and ACADIA: Roly 2026-12-30: all those papers end up on CumInCAD, so the site links to the CumInCAD copies (already the `openUrl` on each) and the policy pages need no further check; the three locally hosted copies stay `granted`. The IASS personal-site wording, the Bath thesis link and the ResearchGate link (Clima paper) were all checked and accepted by Roly 2026-12-30 (the last two return 403 to scripts, so only a browser confirms them). Paul Shepherd's old Bath page (preprints) now redirects to the Bath homepage, so there is no open copy of the two IJAC papers
- [x] Clima-Colombia paper: venue from Roly 2026-12-30: Humanizing Digital Reality (Springer), pp. 349-360. Year 2016, per Roly 2026-12-30 (ResearchGate shows July 2016; the PDF's text says 2017). The hosted PDF is a Word manuscript, probably the accepted version (Springer allows that on a personal site; not verified)
- [x] Site identity: "Lacunae" only for now (decided 2026-12-21); revisit a named byline later
- [x] 2.2 findings resolved by Roly 2026-12-29 (see decisions log): Free lab 3 year, Lansdowne download fix, Clima-Colombia paper, TORO tags, legacy prose kept out of the public repo. Still open: page places come from the legacy `PLACE` lines (some are odd, e.g. "Virtual. Bogota, Colombia + Mount Desert Island, Maine") and wait for the 5.4 edit pass
- [x] 2.5 link dispositions: decided by Roly 2026-12-29 (decisions log) and applied in 2.5b. `lrsdc.ie` and Frontis3d dropped 2026-12-30
- [x] Domain: `lacunae.io` is lapsed (Roly 2026-12-30); the site stays on github.io
- [x] Zoom-to-page handoff: cut to the page, with the square carried over by a view transition (decided 2026-12-23)
- [x] Tool downloads (review D3): none hosted; link out to the TORO plugin, Clima Colombia and the climate classification results sites (decided 2026-12-22)
- [x] Named byline: stays "Lacunae" only (Roly 2026-12-30, confirms the 2026-12-21 decision)
- [x] Scope beyond 2019: keep the 2006–2019 archive; one "Since 2019" line on About pointing to LinkedIn (Roly 2026-12-30)
- [x] IASS 2016 gridshell paper (Poirriez): link-only, links to the IASS proceedings on Ingenta (Roly 2026-12-30; the publisher's own host, preferred over Thomas Wortmann's ResearchGate copy). checked in a browser by Roly 2026-12-30: correct
- [-] Second reviewer: dropped 2026-12-22
- [x] Bands vs reviewed sizes: resolved 2026-12-22 (new thresholds; see decisions log)

## Session log
| Date | Who | What |
|---|---|---|
| 2026-12-21 | Claude | Surveyed legacy site (48 folders, 4.8 GB) and builder; agreed scope; created PLAN.md, TRACKER.md, CLAUDE.md. No code yet |
| 2026-12-21 | Claude | Phase 0: scaffold, git, guard, Pages workflow; pushed to `rolyhudson/lacunae` |
| 2026-12-22 | Claude | Phase 1: brief; Plausible sketch (`sketches/plausible`) on real SG50 and bowl data; `scripts/sketch-data.mjs`; notes in `docs/design/notes.md` |
| 2026-12-22 | Claude + Roly | Pages source set to GitHub Actions; first deploy green and live. Phase 0 closed |
| 2026-12-22 | Claude | Stretch sketch (port of legacy section maths, live consequences) and Unreasonable sketch (one zoom, 20 cm to 3,000 km); findings in `docs/design/notes.md` |
| 2026-12-22 | Claude + Roly | Layered reading of the three sketches recorded; brief status table fixed; review questions and record sheet in `docs/design/review-questions.md` |
| 2026-12-22 | Claude + Roly | Review round 1 (one reviewer) recorded; findings mapped to proposed actions and task IDs |
| 2026-12-22 | Claude + Roly | Round 1 findings confirmed (Powers of Ten precedent; tools link out); handoff for sketch round 2 written |
| 2026-12-22 | Claude + Roly | LinkedIn profile logged as a copy reference; byline and post-2019 scope raised as open questions |
| 2026-12-22 | Claude | 1.2 round 2a: non-linear zoom in the Unreasonable sketch (content-weighted scroll; dead range 22% -> 6% of the runway) |
| 2026-12-22 | Claude | 1.2 round 2b: interactive time strip (hover highlight, click to fly, keyboard path, hairlines) |
| 2026-12-22 | Claude + Roly | 1.2 round 2b tweaks: grey-wash highlight, all lines 1 px |
| 2026-12-22 | Claude + Roly | 1.2 round 2c: preview card handoff from the zoom; pushed |
| 2026-12-22 | Claude + Roly | 1.2 round 2d: consequence headings, mono ledes, shared hairline; SI number grouping across all three sketches |
| 2026-12-22 | Claude + Roly | Zoom lands on Building; a to d pushed |
| 2026-12-22 | Claude + Roly | 1.2 round 2e: Stretch warning state (hatch, label, symbol, drawing mark); hot accent covers warnings |
| 2026-12-22 | Claude + Roly | 1.2 round 2e tweak: Stretch section drawing to 1 px hairlines |
| 2026-12-22 | Claude + Roly | 1.2 round 2e tweak: Stretch diagram labels, warning triangle and focal point halved |
| 2026-12-22 | Claude + Roly | 1.2 round 2e pushed; round 2f: home statement on the zoom (option B, past-work framing) |
| 2026-12-22 | Claude + Roly | Session end: round 2f pushed; home statement review carried to next session |
| 2026-12-22 | Claude + Roly | 1.2 round 2f approved; 2005 -> 2006 in plan and brief; bowl in seats (faces ÷ 4); second reviewer dropped; size review started |
| 2026-12-22 | Claude + Roly | 375 px checked; consequence lines approved; type set: Archivo + IBM Plex Mono, scale-driven width on the zoom readout |
| 2026-12-22 | Claude + Roly | Size review done (all rows `estimate`); Free labs split on the zoom; 8 projects now sit outside their listed band (open question) |
| 2026-12-22 | Claude + Roly | Band thresholds reset (4 m / 30 m / 500 m / 10 km); five projects re-banded to Site |
| 2026-12-22 | Claude + Roly | Towers sized by height (200 m, Building); dark mode and focus proposal drafted for 1.3 |
| 2026-12-22 | Claude + Roly | Session end: round 2 closed and pushed; 1.3 starts next session from the dark/focus proposal |
| 2026-12-23 | Claude + Roly | 1.2 closed; 1.3 tokens v0: `src/design/` (tokens.css, tokens.ts, numbers), dark mode + focus rule, sketches and site rewired |
| 2026-12-23 | Claude + Roly | Dark mode checked by Roly (DevTools emulation); 1.3 tokens pushed, deploy green |
| 2026-12-23 | Claude + Roly | 1.4 started: flat URLs decided; IA draft (routes, nav, facets, slug table) for review |
| 2026-12-23 | Claude + Roly | 1.4: tags from legacy keywords (tag map, three filter groups) replace the single type; Samson project renamed Photo sculptures |
| 2026-12-23 | Claude + Roly | 1.4 done: IA approved, slugs fixed (#19 named by Roly) |
| 2026-12-23 | Claude + Roly | Session end: 1.3 tokens and 1.4 IA pushed; next session starts 1.5 wireframes |
| 2026-12-23 | Claude + Roly | 1.5 wireframes built (format and handoff decided by Roly); 375 px label and jump fixes folded in; 17 proposals await review |
| 2026-12-23 | Claude + Roly | 1.5 round 1: home back to Unreasonable (no menu or list), secondary pages to the footer, index one scale at a time with Filter as a sixth option, Free labs split restored, bowl page back to the Stretch layout |
| 2026-12-23 | Claude + Roly | 1.5 round 2: landing back to the sketch's sizes, hint and centred frames; site menu drops from the sketch label; no footer on the landing |
| 2026-12-23 | Claude + Roly | 1.5 round 3: sketch-label menu on every page; footer nav removed; screenshots refreshed. Commits local, not pushed |
| 2026-12-23 | Claude + Roly | Session end: 1.5 rounds 1–3 pushed; next session closes 1.5 from the open proposals in `docs/design/wireframes.md`, then 1.6 |
| 2026-12-23 | Claude + Roly | 1.5 closed: remaining proposals confirmed; Free labs walks by its smaller entry (made explicit in the wireframe data); next 1.6 |
| 2026-12-23 | Claude + Roly | 1.6 Lansdowne Road prototype built: converter, poster, lazy viewer, embed, lightbox; CLS fixed with width-matched fallbacks; view-transition router bug found and fixed in the prototype; Lighthouse desktop 100/100, mobile 86/100. Awaiting Roly's browser check |
| 2026-12-23 | Claude + Roly | 1.6 layout: model was cut off below the fold; Roly chose option B, the Plausible stage, for 3D-led pages. Viewer framing matches the poster at any aspect; arrow controls as icons |
| 2026-12-23 | Claude + Roly | 1.6 closed: Roly approved the stage layout in a browser; all 1.5 and 1.6 work pushed. Next: gate 1.7 |
| 2026-12-23 | Claude + Roly | 1.6 questions 1–5 decided (heading, size 211 m measured, 2006–2008, copy to 5.4, prerender in 3.1); size updated in `sizes.ts` |
| 2026-12-23 | Claude + Roly | Lansdowne Road confirmed as the model for all project pages (template shared, hero by variant; image-led pages on the stage) |
| 2026-12-29 | Claude + Roly | Gate 1.7 approved after local review of the sketches; Phase 1 closed |
| 2026-12-30 | Claude + Roly | Publication links closed: IASS personal-site wording accepted, Bath thesis and ResearchGate (Clima) links checked in a browser. F1 and F2 stay as follow-ups, not scheduled |
| 2026-12-30 | Claude + Roly | Tab icon removed (Roly): `index.html` carries an empty `data:,` icon; the Vite template's `favicon.svg` and the unused `icons.svg` deleted |
| 2026-12-30 | Claude | 3.7 done: home zoom ported (`src/zoom/`), data moved into the merge map, geometry in `public/data/zoom/`; landing Lighthouse mobile 96/100/100/90. Next 3.3 project index |
| 2026-12-30 | Claude | 3.2 done: shell, menu, footer, base CSS, landing statement and 404 in `src/`; 3.7 (home zoom) added. Next 3.3 project index |
| 2026-12-30 | Claude | 3.1 done: prerender script, route table, placeholder pages, 404/sitemap/robots, CI fallback step removed. Phase 0 smoke test (`App.tsx`) retired. Next 3.2 router, layout, nav, theming, transitions |
| 2026-12-30 | Claude + Roly | IASS 2016 Ingenta link checked by Roly: correct. 2.6 closed; Phase 3 starts at 3.1 |
| 2026-12-30 | Claude | Byline, domain, post-2019 scope and client rules logged; IASS 2016 paper flipped to link-only (10 PDFs, 11.3 MB; link awaited) |
| 2026-12-30 | Claude | Clima paper year set to 2016 (Roly); eCAADe/ACADIA question closed (CumInCAD links) |
| 2026-12-30 | Claude | Clima-Colombia paper citation completed (Springer, Humanizing Digital Reality, pp. 349-360) |
| 2026-12-30 | Claude | 2.6 IJAC flip: the two 2011 IJAC papers are `link-only` (DOI links, checked against Crossref), PDFs removed from `public/papers/` (11 PDFs, 18.3 MB); IJAC citations fixed to volume(issue); all six papers.cumincad.org links checked live and against their PDFs |
| 2026-12-30 | Claude | 2.6 follow-up: thesis now links to Bath's research portal (PDF no longer hosted, 23.5 MB in `public/papers/`); Clima-Colombia paper links to ResearchGate, author spelling Velasco; quick terms check done, IJAC still to decide (open questions) |
| 2026-12-30 | Claude | 2.6 done: publications generator, JSON, 14 PDFs in `public/papers/` (39 MB), permission `granted` as instructed; committed locally, not pushed. Next 2.7 or Phase 3 per the tracker |
| 2026-12-30 | Claude | 2.5b done: link fates applied in the generator (41 keep, 10 rewrite, 32 drop, 2 held, 1 credit); fixes file gitignored; stray design-brief draft deleted at Roly's say-so. Next 2.6 |
| 2026-12-29 | Claude | 2.5 done: link audit script and report (86 links; 6 dead-host, 2 broken, ~14 gone or expired, 4 empty, 13 without a scheme); dispositions left to Roly. Next 2.6 publications (first apply the 2.5 drop list in the generator) |
| 2026-12-29 | Claude | 2.4 done: image optimiser, curation file, contact-sheet tool; Lansdowne Road curated (9 images). Next 2.5 link audit |
| 2026-12-29 | Claude | 2.2 and 2.3 done: content model, merge map, generator; 25 pages and 6 other-work items; found a missing download, a typo'd filename and a Free lab 3 year clash (open questions). Next 2.4 |
| 2026-12-29 | Claude | 2.1 done: legacy `.txt` parser + `content:check` report; 43/43 files parse, one expected warning. Next 2.2 (content model + schema -> `projects.json`) |
