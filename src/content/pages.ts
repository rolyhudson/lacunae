// Curated, hand-written page content, keyed by project slug: the parts the generator cannot supply
// (approved headings, ledes, body copy, chosen embeds, named papers, a 3D model). Everything else on a
// project page comes from the generated content. A page with no entry here still renders: its heading is
// the project name and its lede is the consequence line, if one is written.
//
// Copy here is the base for the 5.4 edit pass (client names, tone, IP). Lansdowne Road's is the draft
// Roly accepted on 2026-12-23. Never paste legacy prose in: it can name clients (see content/legacy-copy.json).
import type { LinesHeader } from '../viewer/lines'
import type { StepsHeader } from '../viewer/steps'
import sg50Header from '../../public/models/sg50/steps.json'
import sg50Bin from '../../public/models/sg50/steps.bin?url'
import sg50Poster from '../../public/models/sg50/steps.poster.webp?url'
import daeguHeader from '../../public/models/daegu-library/steps.json'
import daeguBin from '../../public/models/daegu-library/steps.bin?url'
import daeguPoster from '../../public/models/daegu-library/steps.poster.webp?url'
import lansdowneHeader from '../../public/models/lansdowne-road/panels.json'
import lansdowneBin from '../../public/models/lansdowne-road/panels.bin?url'
import lansdownePoster from '../../public/models/lansdowne-road/panels.poster.webp?url'
import columnsHeader from '../../public/models/hotel-columns/panels.json'
import columnsBin from '../../public/models/hotel-columns/panels.bin?url'
import columnsPoster from '../../public/models/hotel-columns/panels.poster.webp?url'
import sheetHeader from '../../public/models/sheet-metal-facades/panels.json'
import sheetBin from '../../public/models/sheet-metal-facades/panels.bin?url'
import sheetPoster from '../../public/models/sheet-metal-facades/panels.poster.webp?url'

export interface PageModel {
  /** a line model, or the step model (SG50, 4.4): then the page shows the step panel instead of a caption */
  header: LinesHeader | StepsHeader
  /** base-aware asset URLs (imported with ?url) */
  bin: string
  poster: string
  /** what the drawing shows, for screen readers */
  label: string
  /** the caption's sentence after the counts */
  caption: string
  /** replaces the caption's "about W \u00d7 D m in plan" where plan is the wrong view (a facade strip: 0 \u00d7 13 m) */
  extent?: string
}

export interface PagePaper {
  title: string
  venue: string
  /** a publication id (`src/content/publications.json`): links to its hosted PDF, else its open or publisher link */
  pub?: string
  /** a PDF hosted under `public/papers/` */
  file?: string
}

export interface PageCopy {
  /** the display heading where one is approved; the project name moves to the eyebrow */
  heading?: string
  lede?: string
  body?: string[]
  model?: PageModel
  /** an interactive section in place of a model: the Seating Bowl Generator (4.5a) */
  widget?: 'bowl'
  embeds?: { kind: 'sketchfab' | 'youtube'; id: string; title: string }[]
  papers?: PagePaper[]
  /** team members or practices credited with a link (kept by Roly's call; both links checked live in 2.5) */
  /** where to get the thing: downloads and write-ups (rendered as "Get it") */
  links?: { label: string; href: string }[]
  credits?: { name: string; role: string; href?: string }[]
}

export const PAGE_COPY: Record<string, PageCopy> = {
  'lansdowne-road': {
    // David Hines took the site and factory photographs and gave permission to use all of them (Roly 2027-01-01).
    credits: [
      { name: 'Populous', role: 'Work done for Populous' },
      { name: 'Buro Happold', role: 'Project team', href: 'http://www.burohappold.com/' },
      { name: 'William Cox', role: 'Roof contractor' },
      { name: 'CLAD Engineering', role: 'Roof cladding sub-contractor', href: 'http://www.clad.ch/' },
      { name: 'David Hines', role: 'Site and factory photographs, used with permission' },
    ],
    heading: 'One model, from first sketch to factory floor',
    lede: 'A shared parametric model of the stadium\u2019s skin: the datum that structure and cladding were designed to, and the source of the data the contractors built from.',
    body: [
      'Lansdowne Road, now the Aviva Stadium, was designed around one shared parametric model. Its geometry was the datum both the structure and the cladding were designed to, from the first concept through to detailed design.',
      'Because every discipline read the same geometry, the team could test how the fa\u00e7ade ventilated the stands, cut coordination errors and stop redrawing work each time the form moved. At construction stage the same model produced the information the contractors built from: panel data, pack codes and fixing positions.',
      'For the roof, models automated the definition of the twisted polycarbonate panels and set out their fixing points along the purlins, for each of the 160 cladding bays, feeding straight into the fabricator\u2019s 3D workflow.',
    ],
    model: {
      header: lansdowneHeader as LinesHeader,
      bin: lansdowneBin,
      poster: lansdownePoster,
      label: 'Line drawing of the stadium\u2019s fa\u00e7ade panels from the shared model: a continuous band that curves in plan and rises at one end.',
      caption: 'The fa\u00e7ade panels from the shared model',
    },
    embeds: [
      { kind: 'sketchfab', id: '88db6174744e422aa8a42d6ee42a938d', title: 'Stadium structure' },
      { kind: 'sketchfab', id: '964edc348917472e865c3aeb842773c5', title: 'Fa\u00e7ade brackets and tubes' },
    ],
    papers: [
      { title: 'Aviva Stadium: a case study in integrated parametric design', venue: 'Hudson, Shepherd, Hines \u00b7 International Journal of Architectural Computing 9(2), 2011', pub: 'aviva-stadium-a-case-study-in-2011' },
      { title: 'Aviva Stadium: a parametric success', venue: 'Shepherd, Hudson, Hines \u00b7 International Journal of Architectural Computing 9(2), 2011', pub: 'aviva-stadium-a-parametric-success-2011' },
      { title: 'Lansdowne Road Stadium', venue: 'Hudson \u00b7 PhD thesis, chapter 5', file: 'Lansdowne Road Stadium Chapter from RHudsonEThesis-5.pdf' },
    ],
  },
  'forest-green-rovers': {
    // Lede approved by Roly 2026-12-31, for the 5.4 pass like the rest of this copy. No heading or consequence line yet.
    lede: 'A stadium treated as a landform: a crater-shaped bowl in the Gloucestershire hills, with the roof lifted on masts and the floodlights aimed to keep the sky dark.',
    credits: [
      { name: 'Richard Kroeker Design', role: 'Design team', href: 'https://www.richardkroekerdesign.com' },
      { name: 'Archineers (Trevor Butler)', role: 'Design team', href: 'https://www.archineers.com' },
    ],
    // Two of the six legacy videos, chosen by Roly 2026-12-31.
    embeds: [
      { kind: 'youtube', id: '_lUDrvpDAT8', title: 'Forest Green Rovers stadium, film 1' },
      { kind: 'youtube', id: 'IIA9w92Pyuk', title: 'Forest Green Rovers stadium, film 2' },
    ],
  },
  toro: {
    // No lede: the consequence line is the lede. Links, papers and images cleared by Roly 2026-12-31.
    links: [
      { label: 'Download from Food4Rhino', href: 'https://www.food4rhino.com/app/toro' },
      { label: 'Details on Grasshopper3d', href: 'https://www.grasshopper3d.com/profiles/blogs/toro-plugin-for-stadium-auditorium-design-and-analysis' },
    ],
    papers: [
      { title: 'Simulating human visual experience in stadiums', venue: 'Hudson, Westlake \u00b7 SimAUD 2015', pub: 'simulating-human-visual-experience-in-stadiums-2015' },
      { title: 'New metrics for view quality in spectator seating facilities in sports venues', venue: 'Hudson, Westlake \u00b7 Pan Stadia Journal, 2013', pub: 'new-metrics-for-view-quality-in-2013' },
    ],
  },
  'racetrack-design-tool': {
    credits: [
      { name: 'Populous', role: 'Work done for Populous' },
    ],
  },
  seatview: {
    credits: [
      { name: 'Populous', role: 'Work done for Populous' },
    ],
    // No lede: the consequence line is the lede. Images and set approved by Roly 2026-12-31; stadiumView was taken by Mike Westlake, used with permission (Roly 2027-01-01).
    body: ['Developed with Mike Westlake, co-author of the method, who also took the photograph of the view from the stand.'],
    papers: [
      { title: 'Simulating human visual experience in stadiums', venue: 'Hudson, Westlake \u00b7 SimAUD 2015', pub: 'simulating-human-visual-experience-in-stadiums-2015' },
    ],
  },
  'stadium-tools': {
    credits: [
      { name: 'Populous', role: 'Work done for Populous' },
    ],
    // No lede: the consequence line is the lede. Set, images and thesis hosting approved by Roly 2026-12-31.
    // Voucher and Dalhousie sentence dropped by Roly; stadiumcomp left out (not his).
    body: [
      'The rules came from a panel of expert stadium designers: formal regulations and informal personal methods, written down once and run as a parametric model in Generative Components.',
    ],
    papers: [
      { title: 'Stadium seating bowl modeller', venue: 'Hudson \u00b7 PhD thesis, chapter 5', file: 'StadiumSeating Bowl Modeller Chapter from RHudsonEThesis-5.pdf' },
    ],
  },
  'lost-city': {
    papers: [
      {
        title: 'Inter-visibility between settlements in pre-Hispanic Sierra Nevada de Santa Marta, Colombia',
        venue: 'Mazuera, Hudson \u00b7 Journal of Archaeological Science 129, 2021',
        pub: 'inter-visibility-between-settlements-in-pre-hispanic-sierra-2021',
      },
    ],
  },
  // Approved consequence headings (round 2d, 2026-12-22). Their interactive heroes arrive with 4.4 and 4.5a.
  'hotel-columns': {
    credits: [{ name: 'Passage Projects', role: 'Project team' }],
    // Model-led, on the Lansdowne Road stage (Roly 2027-01-01). No lede: the consequence line is the lede. Body line paraphrases the legacy description, for the 5.4 pass. The mesh is drawn as its face edges.
    body: ['Cast-in-place formwork for a hotel lobby in South-East Asia. A 2D Penrose tiling was mapped onto a structurally form-found surface, and a recursive subdivision split any panel that strayed too far from it.'],
    model: {
      header: columnsHeader as LinesHeader,
      bin: columnsBin,
      poster: columnsPoster,
      label: 'Wire drawing of three columns at eye level, each narrow at its base and flaring towards the top, drawn as a mesh of thin triangles.',
      caption: 'The column surfaces, as the triangles that became formwork',
    },
  },
  'sheet-metal-facades': {
    // No lede: the consequence line is the lede. Image set, credits and films cleared by Roly 2027-01-02: the images are credited to Frontis3d and icono urbano and used with permission; completed*, the class diagram and the models are Roly's. Body is for the 5.4 pass.
    credits: [
      { name: 'Frontis3d', role: 'Work done for Frontis3d' },
      { name: 'icono urbano', role: 'Architects', href: 'https://iconourbano.com/' },
    ],
    body: [
      'A folded, perforated metal facade for an office tower in Bogot\u00e1: 392 supports, 182 frames and 1600 panels over an existing 4500 m\u00b2 building. The panels come in six types, but every one has its own perforation pattern.',
      'Rhino and Grasshopper held the geometry. Autodesk Inventor, driven from code, folded and unfolded each sheet. Inventor cannot cut up to 300 perforations in one panel as solids, so they travel as 2D circles in the DXF of the flat pattern. The Grasshopper plugins behind this, for Inventor or SolidWorks, were written for Frontis3d and tested on this facade.',
      'Images by Frontis3d and icono urbano, used with permission.',
    ],
    model: {
      header: sheetHeader as LinesHeader,
      bin: sheetBin,
      poster: sheetPoster,
      label: 'Line drawing of a tall facade strip, thirty-six panels in a frame: each panel is filled with small perforations, thick at one end of the strip and thin at the other.',
      caption: '36 panels from the model, every perforation drawn',
      extent: '13 m wide and 5 m high',
    },
    embeds: [
      { kind: 'youtube', id: '4Bp6rBlAq2E', title: 'Sheet metal tools, film 1' },
      { kind: 'youtube', id: 'dEQfqlzC3oc', title: 'Sheet metal tools, film 2' },
    ],
  },
  'daegu-library': {
    // Credit line added in the 5.4 pass (Roly 2027-01-01): names from the legacy page; roles for Schaefer and Burnay are not known, so both read "Competition team".
    credits: [
      { name: 'Richard Kroeker', role: 'Competition team', href: 'https://www.richardkroekerdesign.com' },
      { name: 'Neil Forrest', role: 'Competition team \u00b7 ceramic sculptures' },
      { name: 'Gavin Schaefer', role: 'Competition team' },
      { name: 'Diogo Burnay', role: 'Competition team' },
    ],
    // SG50's step stage, reused (Roly 2027-01-01): three undated mesh exports from the sculpture-to-surface process. Units taken as metres (the zoom scale is an estimate). Body line paraphrases the legacy description, for the 5.4 pass.
    body: ['Competition entry for the Daegu Gosan Public Library, Korea (2014). A ceramic sculpture was scanned and the mesh decimated, then a coarse control mesh was fitted to it and subdivided into the smooth surface that the architecture and building systems follow.'],
    model: {
      header: daeguHeader as unknown as StepsHeader,
      bin: daeguBin,
      poster: daeguPoster,
      label: 'Wire drawing of a flat, branching form with round openings, drawn as a mesh of thin triangles: the decimated scan of the ceramic sculpture.',
      caption: 'Three exports from the scan-to-surface process',
    },
  },
  'singapore-domes': {
    // No lede: the consequence line is the lede. Credit, chapter and image set approved by Roly 2027-01-01; names as used at the time (Cool Dry, Cool Moist).
    credits: [
      { name: 'Wilkinson Eyre', role: 'Architects' },
      { name: 'Atelier One', role: 'Structural engineers' },
      { name: 'Chris Williams', role: 'Geometric basis: the single-equation form \u00b7 supervisor, University of Bath' },
    ],
    papers: [
      { title: 'Distributed intelligence or a simple coherent mental model', venue: 'Williams, Hudson \u00b7 Distributed Intelligence in Design, 2011', pub: 'distributed-intelligence-or-a-simple-coherent-2011' },
    ],
  },
  sg50: {
    credits: [{ name: 'Passage Projects', role: 'Project team' }],
    heading: 'Ten steps to a pavilion that can be built',
    // The sketch's lede (approved 2026-12-22), for the 5.4 pass like the rest of this copy.
    lede: 'Rationalising the geometry of Singapore\u2019s 50th anniversary pavilion. Each step is a dated export from the working model, 4 May to 18 June 2015.',
    // Three site photographs, cleared by Roly 2027-01-01: Passage Projects (the photographer) gave permission. No link known, so the credit is a body line.
    body: ['Site photographs by Passage Projects, used with permission.'],
    model: {
      header: sg50Header as unknown as StepsHeader,
      bin: sg50Bin,
      poster: sg50Poster,
      label: 'Line drawing of the pavilion\u2019s first proposal: a doubly curved grid shell that arches over one side and tapers to a point at the other.',
      caption: 'Ten dated exports from the working model',
    },
  },
  'seating-bowl-generator': {
    heading: 'Ask for a better view, and the stand climbs',
    // The Stretch sketch's lede (approved 2026-12-22), for the 5.4 pass like the rest of this copy.
    lede: 'Every row must see over the head in front. Change how much, and watch what it costs in height, steepness and distance.',
    widget: 'bowl',
  },
}
