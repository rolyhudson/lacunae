# Wireframes (1.5)

Status: **built 2026-12-23, in review.** The wireframes are live greyscale pages (format chosen by Roly, 2026-12-23): `npm run sketch:wireframes` (port 5184), source `sketches/wireframes/`. They use the real tokens (`src/design/`), the real project list, sizes and slugs, and the routes in `ia.md`. Placeholder boxes and grey bars stand in for images and copy, so nothing reads as proposed text. Each design decision is pinned to the page as a dashed **WF** note; the button at the bottom right hides them.

Checked at 1440 px and 375 px in headless Chromium (screenshots below). Typecheck and lint pass. **Not checked:** a real phone, screen reader, dark mode by eye, or the view transition with a real pointer (headless can't show it).

## Review links

| Page | Link (dev server) | Screenshots |
|---|---|---|
| Home (card open) | `/?open=sg50` | [1440](wireframes/home-1440.png), [375](wireframes/home-375.png) |
| Index | `/projects`, `/projects?scale=building&from=2010` | [1440](wireframes/index-1440.png), [375](wireframes/index-375.png) |
| Project: object, 3D-led | `/projects/lansdowne-road` (`?hero=image` for image-led) | [1440](wireframes/object-1440.png) |
| Project: consequence | `/projects/seating-bowl-generator`, `/projects/sg50` | [1440](wireframes/consequence-1440.png), [375](wireframes/consequence-375.png) |
| Project: link-out | `/projects/clima-colombia` | [375](wireframes/linkout-375.png) |
| Other work | `/other-work` | [1440](wireframes/other-work-1440.png) |
| Publications, About, 404 | `/publications`, `/about`, `/nope` | — |

`?variant=consequence|object|link-out` shows any project in any variant.

## Decided

- **Handoff (open question A7, decided by Roly 2026-12-23):** cut to `/projects/:slug`, and the square carries over: the card's plan box and the page's hero share a `view-transition-name`, so the drawing moves into place (320 ms). With reduced motion, or where view transitions aren't supported, it is a plain cut. The zoom does not stay mounted behind pages, so three.js never loads on a page that doesn't need it.

## Proposals for review (not yet decided)

**Shell**
1. One header on every page, home included: skip link, wordmark, Projects, Publications, Other work, About. At 375 px the links wrap to a second line; no hamburger menu (four links fit, and it needs no JS).
2. Thin footer: dates, the climate repos, LinkedIn once the byline is settled. No contact form.

**Home**
3. Label rule for the zoom (fixes the round 2 overrun at 375 px). A square gets its name only when the name fits inside it and clears the next square in. Otherwise it gets a number. Squares too close to tell apart share one marker ("6–8").
4. A visible **In view** list, keyed to those numbers, at every width. It replaces the screen-reader-only list, so the canvas's text equivalent is on show for everyone.
5. Scale jumps leave the drawing at every width: a column to the right on desktop, and a 3 + 2 grid under the drawing at 375 px (fixes "buttons sit over the drawing").
6. The card is a panel at the right on desktop and a bottom sheet under 700 px.

**Index**
7. Plausible's ruler heads the index: five equal bands, with dots counting what the filters leave.
8. Filters sit in a closed `<details>` and use a native GET form with one submit button, so there's no live filtering. Back works, links can be shared, and it needs no JS. "Built with" goes last and quieter.
9. Rows show year, title (the one big link), place, size with its basis, what the page offers (Interactive / 3D / Live site) and **At scale** back into the zoom. No thumbnails in v0.

**Project page**
10. One template in this order: eyebrow, heading, lede, then the variant's hero, then facts, body, images, models and video, papers, then **Smaller / Larger**.
11. **Smaller / Larger** walks to the next project by size, not by date: the scale spine, used from inside a page.
12. Heading: the consequence where one is written. Otherwise the project name at the same size, with the band in the eyebrow. Full display size is kept for section pages (Projects, Publications), because a long name at display size ran to three lines.
13. Consequence variant: the sentence that states the change sits above the drawing (B4), the main lever is marked (B3), and readouts run in a row. At 375 px the controls go below the drawing.
14. Object variant: 3D-led pages show a poster and a "Load 3D model · size" button. Three.js loads on click, and without WebGL the poster stays. Image-led pages show one lead image.
15. Link-out variant: one image, then "Open the live site" and "Code on GitHub". No gallery or embeds.
16. Facts as a definition list. Scale and filter tags link into the index with that filter on. Fact tags are plain text.
17. Images: up to 12, 3 columns (2 at 375 px), opening in a lightbox. Sketchfab and YouTube stay behind click-to-load posters.

**Other work**: one sentence and one image each, 3 columns (1 at 375 px), sharing the same lightbox. Not on the zoom.

## Loose ends

- The time strip is a placeholder box here; the sketch's interactive strip carries over unchanged. Still open from round 2: hovering a tick whose project is out of frame.
- Tag filters are drawn but not wired until 2.2 supplies tags per page.
- The view transition and lightbox need a real-browser check in 1.6.
