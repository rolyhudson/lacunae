# Lacunae: design brief (Phase 1)

Adapted from a "provocation" brief format. Timebox: about one week, solo, with three friendly testers.

## 1. The provocation
**What if the site showed what a decision does, instead of what it is?**

Portfolios show the object: the render, the model, the drawing. Computational design is mostly about *consequences*: what one rule changed across 4,700 members, what a seating row does to a view, what a roof light does to daylight at noon. Lacunae should put the consequence on screen as the main material, wherever the work has real data to show it.

Honesty limit: only some projects carry consequence data (SG50 rationalisation, seating-bowl view analysis, the Halifax daylight explorer, the climate work). The rest are objects, and the site treats them as objects. No invented numbers.

## 2. Why this, why now
- The archive is 2005-2019 work across scales from a sheet-metal panel to a country's climate. That range is the story, and category menus hide it.
- Generated portfolio sites all look alike. A site built from its own geometry and data is not mistakable for a template.

## 3. The rules we break (on purpose)
1. **Navigation by scale (main).** Five bands instead of category tabs: *Component, Room, Building, Site, Territory*. Projects live where their size puts them. Density differs per band by design (tempo): few things at component scale, many at building scale.
2. **The finished state (secondary).** Process is visible: SG50 is a dated sequence of steps, with what each step added and removed, dead ends included.
3. Held for the Stretch direction: **output after the fact**, i.e. live consequences while you drag a parameter.

## 4. What does not move
- **Real users:** a prospective client; a student; a curious colleague.
- **Real data:** the legacy line and mesh data in `LACUNAE_SRC` (SG50 process steps, seating-bowl analysis mesh), converted at build time.
- **Learnable:** a first-time visitor can say what Lacunae does, and what one decision changed in one project, in 10 minutes with no walkthrough.
- **Accessibility basics:** AA contrast, full keyboard path, no meaning carried by colour alone (counts and labels accompany every colour), `prefers-reduced-motion` respected, a no-WebGL fallback.
- **Buildable on the stack:** Vite, React, React Router, React Three Fiber, static hosting on GitHub Pages. Under 300 MB, no file over 25 MB.

## 5. One user, one moment
A client with a stadium brief lands on the site, goes to *Building*, opens a project, and within a minute sees what a specific decision did to the geometry or to a view. Then they decide whether to get in touch.

## 6. References and anti-references
Look at: Bruce Mau, *S,M,L,XL* (scale as an organising principle) and the *Incomplete Manifesto* (process over product); Ink & Switch, Malleable Software; UIST demo videos. Style input only: bruno-simon.com (the site as a world), iventions.com (projects staged like installations), by-kin.com (type-led editorial).

Do not make: a dashboard of KPI tiles; a chat sidebar; anything that would look at home on Dribbble; WebGL spectacle that outweighs the work.

Visual identity hypothesis: the archive's own look. Black linework on white, straight from CAD data, plus one hot accent used only for "what changed".

## 7. Three directions
| | Direction | What it is | Status |
|---|---|---|---|
| **Plausible** | Scale spine | Five-band scale navigation; project pages with the shared 3D viewer; SG50 step-through with computed diffs; bowl analysis viewer | **Sketched** (`sketches/plausible`) |
| **Stretch** | Live consequence | Drag a parameter, watch the consequence update. Bowl generator logic already runs in JS; daylight explorer would be scrubbable playback of precomputed results | **Sketched** (`sketches/stretch`) |
| **Unreasonable** | One continuous zoom | Panel to Colombia in one scroll, with a 2005-2019 time axis and dead ends visible; probably breaks on uneven data | **Sketched** (`sketches/unreasonable`) |

The three turned out to work at different levels of the site, not as rivals; see "Layered reading" in `notes.md`.

Process, not polish: sketches, failed paths and lessons go in `docs/design/notes.md`. One moment done deeply beats ten screens done thinly.

## 8. How we judge it
| Question | Good sign |
|---|---|
| Does it change what the visitor notices? | They spot a consequence they'd have missed in a gallery of renders |
| Does it change what they do? | They open a project they'd have skipped, or get in touch |
| Is it learnable? | Core task in 10 minutes, no help |
| Is it ours? | Nobody could mistake it for a template |
| Does it make us slightly nervous? | Yes |

**Kill criteria:** if three testers cannot find what the numbers mean, or nobody notices a consequence, the direction stops there.

## 9. Permission and protection
Permission to fail on Unreasonable. Feedback is input, not a vote. Unreasonable is not to be sanded down into Plausible.

## 10. Rhythm (one week)
| Day | Checkpoint |
|---|---|
| 1 | Provocation pushed back on and agreed; rules chosen (this document) |
| 2 | Plausible sketched on real data (done) |
| 3 | Rough Stretch and Unreasonable, same real data |
| 4 | Test with three people; record what they noticed |
| 5 | Choose or combine; commit design tokens; gate 1.7 |
