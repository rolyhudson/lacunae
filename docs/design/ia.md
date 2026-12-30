# Information architecture and URL scheme (1.4)

Status: **approved by Roly, 2026-12-23.** Every section below is decided; changes go through the tracker's decisions log.

## Principles

1. **Scale is the spine, time the second axis, tags are filters** (review D4). Nothing becomes a rival way to navigate.
2. **The zoom is the front door, the index is the way in that always works.** Every project is reachable from `/projects` without the zoom: by keyboard, on a screen reader, on a phone, without WebGL.
3. **Flat, permanent URLs** (decided 2026-12-23). A project's band can change, as five already have, and its URL doesn't. Once a slug is published it never changes.
4. **One page per project; state in the query string.** Interactive tools live inside their project page, not on their own routes.

## Routes

All paths sit under the base `/lacunae/`. Each route below is prerendered (method decided in 3.1). Filter combinations are not.

| Route | Page | Built from | Notes |
|---|---|---|---|
| `/` | Home: the zoom, with the statement as `h1` | Unreasonable sketch | Zoom state stays in the hash (`#w=260`): shareable but not indexed, as now. Opens on the Building preset |
| `/projects` | Index: every project, grouped by scale band, newest first in each band | Plausible ruler + rows | Filters in the query: `?scale=building&does=rationalisation&with=c-sharp&from=2010&to=2015`. Each filter is a link or a native control, so the back button works and results can be shared |
| `/projects/:slug` | Project page | Stretch (consequence) or Plausible (object) | The variant follows the data, not the URL: *consequence* where the archive has data to show, *object* otherwise, *link-out* for the climate summaries. Deep-link state in the query (`?step=4`, `?section=40`) |
| `/other-work` | Other work: a sentence and an image each; clicking opens the image | Phase 6.4 | No per-entry pages |
| `/publications` | Papers, newest first; PDF where permission is clear, otherwise a link to the publisher | Phase 2.6 | Permission status per paper |
| `/about` | What Lacunae was, 2006–2019, and how to get in touch; one "Since 2019" line pointing to LinkedIn | — | Byline is "Lacunae" only (decided 2026-12-30) |
| anything else | 404, linking to `/projects` and `/` | — | Deep links on Pages go through the `404.html` fallback (3.1) |

**No** `/climate` **section** (decided 2026-12-23; changes `PLAN.md` 1.4). The three climate summaries are ordinary `/projects/:slug` pages in the Territory band, using the link-out variant. A separate section would be the rival navigation that D4 ruled out. The filter `?scale=territory` already gives the same list.

**No place filter** (decided 2026-12-23; the plan said "filter by place"). Almost every place is used once, so a place filter would be a list of 20 single-item options. Place stays a visible column on the index and a fact on each project page.

## Global navigation

- **Header, every page:** wordmark "Lacunae" → `/`; then Projects, Publications, Other work, About. A skip link comes first.
- **Between the zoom and the pages:** the zoom card's "Open" goes to `/projects/:slug`. Each project page and index row gets a "See it at scale" link to `/#w=<size>`, so the zoom works both ways.
- **Footer:** links to the climate repos, plus LinkedIn.

## Filters on the index

| Filter | Values | Source |
|---|---|---|
| Scale | Component, Room, Building, Site, Territory | Derived from size (`BAND_FROM`); never stored by hand |
| Year | 2006–2019, as a from/to range | Content model |
| What it does | Rationalisation, Panelisation, Fabrication, View analysis, Optimisation, Climate, Software tools, Information modelling … | Tags, group `does` |
| Building type | Stadium, Tower, Pavilion … | Tags, group `building` |
| Built with | Rhino + Grasshopper, GenerativeComponents, C#, OpenGL … | Tags, group `builtWith`; shown below the other two |

**Tags** (decided 2026-12-23) come from each legacy folder's `KEYWORDS` line, cleaned up by `content/tag-map.json`. The map turns 70 raw keywords (with drifting spellings) into tags, puts each in a group, and drops a few. A project can have any number of tags.

- Only tags used on **two or more pages** become filters. The rest still show on their own page.
- The `fact` group (competition, interdisciplinary team, remote collaboration, funded research, training) shows on the page and is **never a filter**, because it applies to nearly everything.
- Merged pages take the combined tags of their folders. Where the archive is thin (TORO has only "grasshopper"), tags are added by hand in `content/merge-map.json`.
- The pipeline (2.2) fails on any keyword missing from the map, so a new keyword can't slip through unmapped.
- Query values are tag slugs (`c-sharp`, `rhino-grasshopper`); several values in one group are OR, different groups are AND.

## Slugs (decided 2026-12-23)

Slug rules: lowercase ASCII, kebab-case, short, named after the work rather than a code or a client. **No client names until the 5.4 edit pass clears them**, because a slug can't be changed once published.

| Slug                             | Page (tracker #)                         | Band             |
| -------------------------------- | ---------------------------------------- | ---------------- |
| `lansdowne-road`                 | Lansdowne Road (1)                       | Building         |
| `forest-green-rovers`            | Forest Green Rovers Stadium (2)          | Building         |
| `seating-bowl-generator`         | Seating Bowl Generator (3)               | Building         |
| `seatview`                       | SeatView (4)                             | Building         |
| `toro`                           | TORO (5)                                 | Site             |
| `stadium-tools`                  | Stadium tools (6)                        | Site             |
| `racetrack-design-tool`          | Racetrack design tool (7)                | Site             |
| `sg50`                           | SG50 (8)                                 | Building         |
| `singapore-domes`                | Singapore Domes (9)                      | Site             |
| `hotel-columns`                  | Hotel Columns (10)                       | Room             |
| `daegu-library`                  | Daegu Library (11)                       | Building         |
| `sheet-metal-facades`            | SQ_85 + Sheet metal (12)                 | Component        |
| `towers`                         | Towers (13)                              | Building         |
| `miami-shade`                    | Miami Shade (14)                         | Site             |
| `chicago-kiosk`                  | Chicago Kiosk (15)                       | Room             |
| `lost-city`                      | Lost City (16)                           | Site             |
| `smartgeometry-troy`             | SmartGeometry Troy (17)                  | Component        |
| `free-labs`                      | Free labs (18)                           | Component + Room |
| `daylight-acoustic-optimisation` | OG optimisation (19)                     | Room             |
| `bim-dashboard`                  | Distributed BIM dashboard (20)           | Site             |
| `reschool`                       | REschool2018 (21)                        | Building         |
| `photo-sculptures`               | Photo sculptures, with Jonah Samson (22) | Component        |
| `clima-colombia`                 | Clima-Colombia (6.1)                     | Territory        |
| `climate-classification`         | Climate Classification App (6.2)         | Territory        |
| `colombia-climate-data`          | Colombia Climate Data Processing (6.3)   | Territory        |

The slug for #19 drops the client initials and names both things optimised (daylight and acoustics, as on LinkedIn). #22 is named after the work: sculptures 3D printed in metal and plastic, their surfaces generated from found black-and-white photographs, for artist Jonah Samson (Toronto exhibition, 2017). Credit him on the page; confirm in 5.4 that he is happy to be named.

## Not in scope

- **Legacy** `*.html` **URLs:** not redirected (the old host is dead; 7.5 confirms this).
- **Tag pages, search, per-year pages:** the index filters cover these.
- **A theme toggle:** dark mode follows the system (1.3).
