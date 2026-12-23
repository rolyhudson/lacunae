# Information architecture and URL scheme (1.4)

Status: **draft for Roly's review**, 2026-12-23. Only "flat URLs" is decided; everything marked *proposal* waits for a yes.

## Principles
1. **Scale is the spine, time the second axis, type of work a filter** (review D4). Nothing becomes a rival way to navigate.
2. **The zoom is the front door, the index is the way in that always works.** Every project is reachable from `/projects` without the zoom: by keyboard, on a screen reader, on a phone, without WebGL.
3. **Flat, permanent URLs** (decided 2026-12-23). A project's band can change, as five already have, and its URL doesn't. Once a slug is published it never changes.
4. **One page per project; state in the query string.** Interactive tools live inside their project page, not on their own routes.

## Routes
All paths sit under the base `/lacunae/`. Each route below is prerendered (method decided in 3.1). Filter combinations are not.

| Route | Page | Built from | Notes |
|---|---|---|---|
| `/` | Home: the zoom, with the statement as `h1` | Unreasonable sketch | Zoom state stays in the hash (`#w=260`): shareable but not indexed, as now. Opens on the Building preset |
| `/projects` | Index: every project, grouped by scale band, newest first in each band | Plausible ruler + rows | Filters in the query: `?scale=building&type=tool&from=2010&to=2015`. Each filter is a link or a native control, so the back button works and results can be shared |
| `/projects/:slug` | Project page | Stretch (consequence) or Plausible (object) | The variant follows the data, not the URL: *consequence* where the archive has data to show, *object* otherwise, *link-out* for the climate summaries. Deep-link state in the query (`?step=4`, `?section=40`) |
| `/other-work` | Other work: a sentence and an image each; clicking opens the image | Phase 6.4 | No per-entry pages |
| `/publications` | Papers, newest first; PDF where permission is clear, otherwise a link to the publisher | Phase 2.6 | Permission status per paper |
| `/about` | What Lacunae was, 2006–2019, and how to get in touch | — | Waits on the byline question |
| anything else | 404, linking to `/projects` and `/` | — | Deep links on Pages go through the `404.html` fallback (3.1) |

**No `/climate` section** (*proposal*, this changes `PLAN.md` 1.4). The three climate summaries are ordinary `/projects/:slug` pages in the Territory band, using the link-out variant. A separate section would be the rival navigation that D4 ruled out. The filter `?scale=territory` already gives the same list.

**No place filter** (*proposal*, also a change to the plan, which says "filter by place"). Almost every place is used once, so a place filter would be a list of 20 single-item options. Place stays a visible column on the index and a fact on each project page.

## Global navigation
- **Header, every page:** wordmark "Lacunae" → `/`; then Projects, Publications, Other work, About. A skip link comes first.
- **Between the zoom and the pages:** the zoom card's "Open" goes to `/projects/:slug`. Each project page and index row gets a "See it at scale" link to `/#w=<size>`, so the zoom works both ways.
- **Footer:** links to the climate repos, plus LinkedIn once the byline question is settled.

## Facets on the index
| Facet | Values | Source |
|---|---|---|
| Scale | Component, Room, Building, Site, Territory | Derived from size (`BAND_FROM`); never stored by hand |
| Year | 2006–2019, as a from/to range | Content model |
| Type of work (*proposal*) | `tool` (software that others use), `analysis` (measures what a design does), `structure` (geometry for something built), `teaching` (workshops, courses) | Content model; a project can have more than one type |

`teaching` is the one addition to the three values in review D4: without it, the workshops (SmartGeometry, and probably REschool and Free labs) get forced into `structure`.

## Slugs and type of work (*proposal*, every row)
Slug rules: lowercase ASCII, kebab-case, short, named after the work rather than a code or a client. **No client names until the 5.4 edit pass clears them**, because a slug can't be changed once published.

| Slug | Page (tracker #) | Band | Type |
|---|---|---|---|
| `lansdowne-road` | Lansdowne Road (1) | Building | structure |
| `forest-green-rovers` | Forest Green Rovers Stadium (2) | Building | structure |
| `seating-bowl-generator` | Seating Bowl Generator (3) | Building | tool, analysis |
| `seatview` | SeatView (4) | Building | tool, analysis |
| `toro` | TORO (5) | Site | tool, analysis |
| `stadium-tools` | Stadium tools (6) | Site | tool |
| `racetrack-design-tool` | Racetrack design tool (7) | Site | tool |
| `sg50` | SG50 (8) | Building | structure |
| `singapore-domes` | Singapore Domes (9) | Site | structure |
| `hotel-columns` | Hotel Columns (10) | Room | structure |
| `daegu-library` | Daegu Library (11) | Building | structure |
| `sheet-metal-facades` | SQ_85 + Sheet metal (12) | Component | structure, tool |
| `towers` | Towers (13) | Building | structure |
| `miami-shade` | Miami Shade (14) | Site | structure ? |
| `chicago-kiosk` | Chicago Kiosk (15) | Room | structure |
| `lost-city` | Lost City (16) | Site | analysis |
| `smartgeometry-troy` | SmartGeometry Troy (17) | Component | teaching |
| `free-labs` | Free labs (18) | Component + Room | teaching, tool, structure |
| `daylight-optimisation` | OG optimisation (19) | Room | analysis |
| `bim-dashboard` | Distributed BIM dashboard (20) | Site | tool |
| `reschool` | REschool2018 (21) | Building | teaching ? |
| `samson-photos` | Samson Photos (22) | Component | ? |
| `clima-colombia` | Clima-Colombia (6.1) | Territory | tool, analysis |
| `climate-classification` | Climate Classification App (6.2) | Territory | analysis, tool |
| `colombia-climate-data` | Colombia Climate Data Processing (6.3) | Territory | analysis |

`?` marks a guess. The slug for #19 drops the client initials, and #22 may need renaming if "Samson" is a private person.

## Not in scope
- **Legacy `*.html` URLs:** not redirected (the old host is dead; 7.5 confirms this).
- **Tag pages, search, per-year pages:** the index filters cover these.
- **A theme toggle:** dark mode follows the system (1.3).
