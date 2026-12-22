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
