# Wireframes (1.5)

Status: **approved 2026-12-23** (review rounds 1–3, then every remaining proposal confirmed by Roly). The wireframes are live greyscale pages (format chosen by Roly, 2026-12-23): `npm run sketch:wireframes` (port 5184), source `sketches/wireframes/`. They use the real tokens (`src/design/`), the real project list, sizes and slugs, and the routes in `ia.md`. Placeholder boxes and grey bars stand in for images and copy, so nothing reads as proposed text. Each design decision is pinned to the page as a dashed **WF** note; the button at the bottom right hides them.

Checked at 1440 px and 375 px in headless Chromium (screenshots below). Typecheck and lint pass. **Not checked:** a real phone, screen reader, dark mode by eye, or the view transition with a real pointer (headless can't show it).

## Review links

| Page | Link (dev server) | Screenshots |
|---|---|---|
| Home (`?open=sg50` opens a card, `?menu` the menu) | `/` | [1440, menu open](wireframes/home-1440.png), [375](wireframes/home-375.png), [375 card](wireframes/home-card-375.png) |
| Index, one scale (menu open) | `/projects` (Building), `/projects?scale=room&menu` | [1440](wireframes/index-1440.png), [375](wireframes/index-375.png) |
| Index, filter | `/projects?view=filter&scale=component&scale=room` | [1440](wireframes/filter-1440.png) |
| Project: object, 3D-led | `/projects/lansdowne-road` (`?hero=image` for image-led) | [1440](wireframes/object-1440.png) |
| Project: consequence | `/projects/seating-bowl-generator` (Stretch), `/projects/sg50` (step-through) | [1440](wireframes/consequence-1440.png), [375](wireframes/consequence-375.png) |
| Project: link-out | `/projects/clima-colombia` | [375](wireframes/linkout-375.png) |
| Other work | `/other-work` | [1440](wireframes/other-work-1440.png) |
| Publications, About, 404 | `/publications`, `/about`, `/nope` | — |

`?variant=consequence|object|link-out` shows any project in any variant.

## Decided

- **Handoff (open question A7, decided by Roly 2026-12-23):** cut to `/projects/:slug`, and the square carries over: the card's plan box and the page's hero share a `view-transition-name`, so the drawing moves into place (320 ms). With reduced motion, or where view transitions aren't supported, it is a plain cut. The zoom does not stay mounted behind pages, so three.js never loads on a page that doesn't need it.

**Round 1 review (Roly, 2026-12-23):**
- **Home stays the Unreasonable sketch:** wordmark and statement, no menu, no project list; the zoom holds the centre. The zoom isn't rebuilt in the wireframe (the stage is a stand-in). One visible link under the statement, at every width: "Index of every project, without the zoom: Projects".
- **Header:** wordmark only on the landing; wordmark + Projects on every other page. **Publications, Other work and About move into a small footer**, on every page including the landing.
- **Index:** the ruler stays across the top, but the list underneath is Plausible's: one scale at a time (big band name, its line, the rows). **Filter is a sixth option** on the ruler and the only view where scales mix. Opens on Building.
- **Free labs:** two zoom entries restored ("Free labs 1 and 2", "Free lab 3"); the index lists it under Component and Room, both rows opening the one page.
- **Seating Bowl Generator page = the Stretch sketch:** its heading and lede, controls left, drawing centre, readouts right, opening on the warning. The only addition is the one-sentence change above (B4).

**Round 2 (Roly, 2026-12-23):**
- **Landing keeps the sketch's type sizes** (statement, 8 rem frame readout, mono mast) **and the scroll hint**; the frames are centred in the viewport, one screen high, readout left and jumps right over the drawing as in the sketch.
- **The sketch label "Unreasonable sketch: one continuous zoom" stays** as a process memory and **opens the site menu** (Projects, Publications, Other work, About): on hover, and as a button for click, tap and keyboard; Esc closes.
- **No footer on the landing:** scrolling drives the zoom there, so a footer would never be reached. Inner pages keep wordmark + Projects and the small footer.
- The card docks bottom left above the time strip, as in the sketch.

**Round 3 (Roly, 2026-12-23):**
- **One nav system site-wide:** every page has the wordmark and the sketch-label menu (Projects, Publications, Other work, About; the current page is marked). The header no longer has a Projects link, and the footer no longer carries navigation. Inner pages keep a thin footer with only the climate repos, LinkedIn (after the byline) and the dates; the landing has none.

**Close-out (Roly, 2026-12-23):** every remaining proposal confirmed as written, with two notes:
- **Footer** (was 2): superseded by round 3. Inner pages carry only the climate repos, LinkedIn once the byline is settled, and the dates. No navigation, no contact form.
- **Smaller / Larger and Free labs** (11): a page with two zoom entries takes its smaller one on the size walk (Free labs walks as Component, ~1 m), so every page has exactly one place on the spine.

## Confirmed proposals

**Home**
3. Label rule for the zoom (fixes the round 2 overrun at 375 px). A square gets its name only when the name fits inside it and clears the next square in; otherwise it has no label, and a tap opens its card. The time strip stays the keyboard path to every project.
5. Under 700 px the scale jumps leave the drawing for one row beneath it; the sketch label wraps to two lines at 375 px.

**Index**
7. Ruler options are links (`?scale=room`, `?view=filter`), so back works and every view can be shared. At 375 px the six options wrap to a 3 × 2 grid.
8. Filter view: a native GET form with one submit button, so there's no live filtering and it needs no JS. Scale is one of the filters, and each row names its scale. "Built with" goes last and quieter.
9. Rows show year, title (the one big link), place, size with its basis, what the page offers (Interactive / 3D / Live site) and **At scale** back into the zoom. No thumbnails in v0.

**Project page**
10. One template in this order: eyebrow, heading, lede, then the variant's hero, then facts, body, images, models and video, papers, then **Smaller / Larger**.
11. **Smaller / Larger** walks to the next project by size, not by date. A page with several zoom entries uses its smallest.
12. Heading: the consequence where one is written. Otherwise the project name at the same size, with the band in the eyebrow. Full display size is kept for section pages (Projects, Publications).
13. SG50 keeps the Plausible step-through (one line on what changed, ten steps, the "different layer" state).
14. Object variant: 3D-led pages show a poster and a "Load 3D model · size" button. Three.js loads on click, and without WebGL the poster stays. Image-led pages show one lead image. **Updated in 1.6 (Roly, 2026-12-23):** object pages open on the Plausible stage, with the model or the lead image filling the first screen and the heading over it; Lansdowne Road (`prototype.md`) is the model for every project page.
15. Link-out variant: one image, then "Open the live site" and "Code on GitHub". No gallery or embeds.
16. Facts as a definition list. Scale and filter tags link into the index with that filter on. Fact tags are plain text.
17. Images: up to 12, 3 columns (2 at 375 px), opening in a lightbox. Sketchfab and YouTube stay behind click-to-load posters. Lightbox keyboard and focus behaviour checked in a real browser in 1.6.

**Other work**: one sentence and one image each, 3 columns (1 at 375 px), sharing the same lightbox. Not on the zoom.

## Loose ends

- The time strip is a placeholder box here; the sketch's interactive strip carries over unchanged. Still open from round 2: hovering a tick whose project is out of frame.
- Tag filters are drawn but not wired until 2.2 supplies tags per page.
- The view transition and lightbox need a real-browser check in 1.6.
