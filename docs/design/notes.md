# Design process notes (Phase 1)

Rough on purpose. Failed paths and findings go here, so the decisions are traceable.

## Sketch 1: Plausible (scale spine), 2026-12-22
Run it: `LACUNAE_SRC=<archive> npm run sketch:data` once, then `npm run sketch` (served at `/`), or `npm run sketch:build`.
Typecheck: `npm run sketch:check`. Source: `sketches/plausible/`.

### What it tests
- Navigation by scale: five bands, equal visual weight on the ruler, deliberately unequal content (tempo). The dots on the ruler show project counts per band.
- One moment done deeply: SG50 as a dated, keyboard-steppable sequence, with computed "what changed" numbers.
- A second moment: the seating-bowl analysis mesh with a section slider (sweep tier by tier).
- Identity: black linework on white, one hot accent reserved for "what changed".

### Findings from the real data
1. **SG50 steps are layers, not edits.** Only 3 of 10 steps (3, 4, 5) are true edits of the previous step, where at least half the previous geometry carries over. Step 6 onward each re-export a different layer (arches only, then nodes, then orientation vectors). A naive diff reported ~5,800 segments "deleted" at step 6, which is false. The sketch only shows a diff when it is meaningful and says so otherwise. **Lesson: a consequence display that lies is worse than none; keep the "not comparable" state.**
2. **Only the 10 steps that share one coordinate frame are used.** Other process exports (`rational05Conic`, `SUTD02/03`, `rational16Beams`, meshes) sit in different frames or the legacy mesh format. They would need re-registration to join the sequence. Left out for the sketch.
3. **The bowl export lost its colour legend.** 60,015 faces and 219 distinct colours survive, but not what they mean. The sketch shows the pattern, not values, and says so. If the original Grasshopper definition or the SIMAUD 2015 paper gives the scale, restoring a legend would turn this from a picture into a consequence display.
4. **Legacy bowl format** is three.js JSON v3 with a nonstandard face layout (`[64, a, b, c, colourIndex]`). Converted by `scripts/sketch-data.mjs`; the Phase 4 converter should reuse that decoder.
5. **Density is uneven, as intended:** Building holds 11 of 25 entries, Territory 3, Component 4. Whether that reads as honest tempo or as an unbalanced site is a testing question.
6. **Consequence markers** (shown / data exists / object only) are themselves a finding: only 2 of 25 entries show a consequence today, 9 have data that could, and 14 are objects. This sets realistic expectations for the Stretch direction.

7. **The big flat green polygon in the bowl is the pitch**, one face in the analysis colour range. It reads as noise to a stranger. The real page should label or exclude it.
8. **Section slider works as a reading tool** (sweep to see tiers), but with no legend it shows structure, not quality. Same open question as finding 3.

### Verified how
Rendered in headless Edge with software GL: home (building band), SG50 steps 1, 4 and 6, bowl at 100% and 40%. Software GL is slow, so the first frame can land after a short screenshot budget; the blanks I saw were timing, not bugs. Deep links for review: `#/sg50?step=4`, `#/bowl?section=40`.

### Open design questions to test with the three testers
- Do visitors understand the scale ruler without being told? (Core 10-minute task.)
- Do they notice "what changed" on SG50 before reading the caption?
- Does the bowl read as analysis, or as a pretty picture, given the missing legend?
- Is the type voice (condensed, heavy, uppercase) bold or just loud? Font is a system stack for now (no web font decided).

### Known gaps in this sketch
- No image content, project pages, or Other work page; only two projects are built.
- Scale assignments and "approx. size" ranges are my proposals, not verified dimensions.
- Rendered and checked in headless Edge with software GL only; not tested on a phone or a real GPU.
- Not part of the production build (kept outside `src/`, ignored by Pages).

## Sketch 2: Stretch (live consequence), 2026-12-22
Run it: `npm run sketch:stretch`. Source: `sketches/stretch/`. Deep link to a state, e.g. `#C=0.12&rowWidth=0.8&rows=25&tiers=2&boundDist=5`.

### What it tests
- Output during, not after: drag a decision (C-value, row depth, rows, tiers, setback) and the stand section and five consequences update live.
- "What changed" without colour alone: after a pause, the previous state stays as a dashed ghost, and each readout gives a signed delta in words ("+3.7 m higher").
- Real logic, not a mock: `section.ts` is a line-for-line port of the legacy generator's `setEyePoints` and `sectionSurfPoints` (bowlFns.js, 2012), with its defaults (C 0.09, row 0.8 m, eye 1.2 m, eye offset 0.15 m). Super-riser branch left out.

### Findings
1. **The generator's own defaults break the rake limit.** One tier at C 90 mm peaks at 26.5 degrees; adding the second tier (3 m overhang, 4 m concourse) takes the upper tier to 36.7 degrees, over the 34 degree seated-area limit. The sketch opens on that state. This is the kind of consequence the provocation is about; it is also a judgement call whether a first-time visitor should land on a warning.
2. **C is a steep lever.** 60 to 120 mm moves the back row 22.5 to 29.8 m high and the rake 31.8 to 41.1 degrees at constant capacity. Capacity only moves with rows and tiers, which is the trade the tool makes visible.
3. The legacy recursion puts the focal point at the near touchline at pitch level and ignores `boardHeight` except in the super-riser branch. Ported as found; worth checking against the SIMAUD paper before a real page claims precision.
4. Limits (34 degrees, 190 m to the far corner) are reference marks, not a compliance check, and the page says so.

## Sketch 3: Unreasonable (one continuous zoom), 2026-12-22
Run it: `npm run sketch:unreasonable`. Source: `sketches/unreasonable/`. Deep link to a frame width in metres: `#w=260` (scrolls there); `#w=260&still` freezes the frame for screenshots.

### What it tests
- Navigation by scale taken literally: one scroll from 20 cm to 3,000 km. Every project is a square at its real size; same-size projects share a square and stack their labels.
- Real geometry at true scale: the bowl mesh (points, plan) and SG50 step 4 (linework, plan) drawn concentric, so the 61 m SG50 structure sits visibly inside the 229 m bowl.
- A 2006 to 2019 time strip: projects in the current frame stand up.
- Accessible equivalent: a screen-reader list of all projects by size plus a live "in view" sentence; jump buttons per scale band for keyboard users.

### Findings (expected to break, per the brief)
1. **The data is lumpy, as predicted.** Eleven projects sit between 60 and 300 m; the zoom spends most of its length on empty space between 3 km and 1,800 km. That emptiness is honest tempo or dead scroll; a testing question.
2. **Only two sizes are measured.** Everything else is a proposal in `sizes.ts`; a real version needs a size field in the content model (Phase 2).
3. **Dead ends are not visible yet.** The archive does not record abandoned paths outside SG50's steps; the brief's "dead ends visible" needs a source before it can be built honestly.
4. **Bowl orientation (affects Plausible).** The converted bowl is plan in x/y with height in z (35 m), unlike SG50 (Y-up). The Plausible bowl viewer clips along Y, so its "section" slider likely sweeps across the plan, not tier by tier. Check before reusing that viewer.
5. **The archived bowl is a partial bowl** (a C-shape, open on one side), not a full ring. Visible only at true scale; worth knowing before it fronts a project page.
6. Labels state their basis: "(measured)" or "≈ size"; a square is drawn solid only when every size in it is measured.

### Verified how (Sketches 2 and 3)
Headless Edge, 1440 x 900: Stretch at defaults; zoom at 20 cm, 8 m, 300 m and 2,500 km. Typecheck and lint pass. Two harness quirks, not bugs: Git Bash rewrites `--base /` into a Windows path (use the npm scripts, or `MSYS_NO_PATHCONV=1`), and headless screenshots after a programmatic scroll come out blank (hence `&still`). **Not verified:** phone widths (headless Edge on Windows will not go below ~480 px), real GPU, screen reader, the ghost/delta behaviour after dragging (needs a real pointer; logic only).

## Layered reading of the three sketches, 2026-12-22
The sketches work at different levels of the site, so they combine instead of competing:

| Sketch | Navigation | Project page | What it proves |
|---|---|---|---|
| Plausible | Yes: five scale bands on a ruler | Yes: SG50 step-through, bowl viewer | The whole site, done conventionally |
| Stretch | No | Yes: one project (bowl generator) | What a page can *do* |
| Unreasonable | Yes: one continuous zoom | No: squares lead nowhere yet | What arriving can *feel like* |

**Direction (confirmed in principle by Roly):** Unreasonable is the front door and sets the direction. Its per-band jump buttons carry Plausible's ruler as the accessible, keyboard path. Project pages come in two kinds: consequence pages in the Stretch manner where real data supports it (2 today, up to 9 more), and honest object pages in the Plausible manner for the rest (14).

**Consequences for the work:**
- The zoom-to-page handoff (click a square, then what?) is unsketched and decides whether this reads as one site or two. Review question A7 collects expectations before it is designed.
- Unreasonable now carries the main risks: empty scroll between 3 km and 1,800 km, only two measured sizes, untested on phones.
- The review asks for observations, not preferences: no "which do you like better". Script: `docs/design/review-questions.md`.
