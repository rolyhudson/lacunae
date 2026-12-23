# Prototype (1.6): Lansdowne Road

Status: **built 2026-12-23, awaiting Roly's check in a real browser.** The first real project page, built to the confirmed 1.5 template (`wireframes.md`, proposals 10–17), with a real 3D model. It runs inside the wireframe app, so the zoom card, the menu and Smaller / Larger reach it as they will on the site:

```
LACUNAE_SRC=<archive> node scripts/prototype-images.mjs   # once: optimised images, gitignored
npm run sketch:prototype                                   # port 5185, /projects/lansdowne-road
```

`/?open=lansdowne-road` opens the zoom card; its Open link carries the square into the page hero.

## Layout: the Plausible stage (option B, Roly 2026-12-23)

The first version put the model in a 16:9 box under the heading, so it started about 450 px down and ran past the fold. Roly chose option B over a split stage: **3D-led pages open on the Plausible stage**. The model fills the first screen under the header (height measured, since the header wraps on phones). Eyebrow, heading and lede sit over its top left on the sketch's translucent paper backing. The load button and, once loaded, the controls sit on the stage; the caption is in a thin bar along the bottom. Under 700 px the heading stacks above the model, so it never covers the drawing. Facts, body, images and the rest scroll below. All other project pages keep the confirmed stacked template.

- The loaded view opens exactly on the poster at any box shape: distance comes from the poster's framing, and in a box narrower than the poster the field of view widens, as `mask-size: contain` does (`cameraFor` in `lines.ts`). Controls live on the stage, not in the bar, because a bar that grows on load resizes the stage and re-frames the camera (caught in review: a 6% jump).
- Arrow, zoom and reset controls are SVG icons: IBM Plex Mono has no arrow glyphs, so they showed as underscores. Under 700 px all seven fit in one row.
- Checked at 1440 × 900, 1280 × 680 and 375 × 740: the hero ends exactly at the fold, one `h1`, no overflow.

## What was built

| Piece | Where | Notes |
|---|---|---|
| Converter | `scripts/convert-3d.mjs` | Legacy `var coords=[…]` line file to `lacunae-lines/1`: vertices welded at 1 mm, Uint16 positions quantised over the bounding box, Uint16/Uint32 index, JSON header. Z-up mm to Y-up m, centred. Archive paths never written. |
| Poster | `scripts/poster-3d.mjs` | Renders the viewer's first frame in Node (same camera maths as the viewer, `src/viewer/lines.ts`), auto-framed on the projected drawing. Output is an alpha mask, so CSS paints it in the ink token, one file for light and dark. Writes `view` into the header so the viewer opens on the poster's frame. |
| Decoder + camera | `src/viewer/lines.ts` | Pure (no DOM), shared by Node and the browser. Positions stay Uint16 on the GPU (normalised), scaled by the object matrix. |
| Viewer | `src/viewer/LineModel.tsx` | R3F, renders on demand (no idle frames), no auto-rotate, no damping. Lazy chunk. |
| Hero | `src/viewer/ModelHero.tsx` | Poster + "Load 3D model · 586 KB". three.js loads on click only. No WebGL: no button, a note, the poster stays. Buttons for turn, tilt, zoom and reset, so the model works without a pointer. The wheel scrolls the page; Ctrl/Cmd + wheel zooms. |
| Embed | `src/viewer/Embed.tsx` | Click-to-load Sketchfab/YouTube; no third-party request before the click. |
| Page | `sketches/prototype/src/Lansdowne.tsx` | Template order: eyebrow, heading, lede, hero, facts, body, 9 images + lightbox, 2 Sketchfab models, 3 papers, Smaller / Larger. |
| Lightbox | `sketches/prototype/src/Lightbox.tsx` | Native `<dialog>`: focus trapped, Esc closes, arrows move, focus returns to the thumbnail. |

## Data

- **Model:** `allpanels.js` (façade panels), 3.8 MB of JS to **586 KB** binary (460 KB gzipped), 70 592 segments, 52 944 vertices, 1.6 mm precision. Poster 149 KB. Committed under `public/models/lansdowne-road/` (geometry the old site already published).
- **Images:** 9 of 46, telling the story from model to data, factory, site and built. Left out: identifiable faces, and the render whose file name names a client. **Gitignored** (`sketches/prototype/public/img/`) until the 5.4 imagery review, so nothing unreviewed reaches the public repo.
- **Sketchfab:** all four legacy models are live on Roly's own account; the page uses Structure and Brackets + Tubes (they complement the panels model).
- **Papers:** both IJAC 9(2) 2011 papers and the PhD chapter, listed without PDFs until 2.6 settles permission.

## Results

Production build (`vite build` + `vite preview`), Lighthouse 12, headless Chromium:

| | Performance | Accessibility | Best practices | LCP | CLS |
|---|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 0.6 s | 0.011 |
| Mobile (simulated slow 4G) | **89** | 100 | 100 | 3.5 s | 0.001 |

(Stage layout. The first, inline layout scored mobile 86.)

- **Mobile LCP is all render delay**: the heading can't paint until the JS bundle loads and React renders (client-side SPA). Prerendering each page to HTML at build is what closes it. That is the open question for 3.1, and this is the evidence for answering it with prerendering.
- **Bundle:** page JS 97 KB gzipped. three.js + R3F (~250 KB gzipped) load only on click. Before the fix three.js had leaked into the page bundle through an eager decoder import; the decoder is now loaded with the viewer.
- **CLS fixed at the root (tokens):** the first mobile run scored CLS 0.37. Swapping in the web fonts re-wrapped the menu label and the lede. Fallback stacks are now width-matched (measured): Courier New = Plex Mono; Arial ≈ Archivo body (1% off); Arial Narrow Bold ≈ condensed display (0.1% off). New token `--sans-condensed`.
- **375 px:** no horizontal overflow; facts go to 2 columns, gallery to 2.
- **Dark mode:** the poster mask and the viewer lines follow the ink token.
- **No WebGL:** checked with WebGL disabled: no button, the note shows, the poster stays as a labelled image.
- **Keyboard:** the model loads and moves from buttons; lightbox arrows/Esc/focus return checked.
- **View transition:** the card square and the hero share `sq-lansdowne-road`, and the transition now fires (checked: one `startViewTransition` per Open). **Bug found:** React Router runs view transitions only with a data router. The 1.5 wireframes use `<BrowserRouter>`, so their handoff was always a plain cut. The prototype uses `createBrowserRouter`; the Phase 3 shell must too.

**Not checked:** a real phone, a real GPU, a screen reader, the transition's look with a real pointer (headless can't show the animation).

## For Roly

1. **Heading (draft):** "One model, from first sketch to factory floor". The rule says use a consequence heading where one is written, so this one needs approving or rewriting.
2. **Size:** the shared data says ≈ 430 m (estimate); the model measures about 211 × 190 m in plan. Switch to 211 m, basis `model`? Same band (Building) either way, but Smaller / Larger order may change.
3. **Years:** the page merges Stadium (2006) and Roof (2008) as 2006–2008. OK?
4. **Copy:** lede and three body paragraphs are drafts from the legacy text, with no client names. They go to the 5.4 edit pass.
5. **Prerendering (3.1):** propose answering the open question with prerendering, for mobile Perf ≥ 90.
