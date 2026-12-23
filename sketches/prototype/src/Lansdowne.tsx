// 1.6 prototype: the Lansdowne Road project page, built to the confirmed 1.5 template (proposal 10):
// eyebrow, heading, lede, hero (object variant, 3D-led), facts, body, images, models and video, papers,
// Smaller / Larger. Copy is a draft for Roly; no client names until the 5.4 review.
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { BANDS, bySlug, kebab, neighbours, sizeLabel } from '../../wireframes/src/data'
import { SketchMenu } from '../../wireframes/src/ui'
import Nums from '../../../src/design/Nums'
import Embed from '../../../src/viewer/Embed'
import ModelHero from '../../../src/viewer/ModelHero'
import type { LinesHeader } from '../../../src/viewer/lines'
import headerJson from '../../../public/models/lansdowne-road/panels.json'
import binUrl from '../../../public/models/lansdowne-road/panels.bin?url'
import posterUrl from '../../../public/models/lansdowne-road/panels.poster.webp?url'
import Gallery, { type Img } from './Lightbox'

const header = headerJson as LinesHeader

// Under 700 px the heading goes above the model (rendered once: one h1 either way).
const NARROW = '(max-width: 700px)'
const useNarrow = () => useSyncExternalStore(
  (cb) => { const m = matchMedia(NARROW); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
  () => matchMedia(NARROW).matches,
)
const SLUG = 'lansdowne-road'

// Tags from the two legacy folders' KEYWORDS through content/tag-map.json (union, as the merge rule says).
const TAGS: { group: 'does' | 'building' | 'with'; tag: string }[] = [
  { group: 'does', tag: 'Rationalisation' },
  { group: 'does', tag: 'Panelisation' },
  { group: 'does', tag: 'Fabrication' },
  { group: 'does', tag: 'Information modelling' },
  { group: 'does', tag: 'Geometry processing' },
  { group: 'building', tag: 'Stadium' },
  { group: 'with', tag: 'GenerativeComponents' },
  { group: 'with', tag: 'Rhino + Grasshopper' },
  { group: 'with', tag: 'C#' },
  { group: 'with', tag: 'OpenGL' },
]
const FACT_TAGS = ['Interdisciplinary team']

// Curated: model, data, factory, site, built. Nine of 46 legacy images; no identifiable faces.
const IMAGES: Img[] = [
  { id: 'ventilation-concept-1', w: 724, h: 510, caption: 'Ventilation study, rendered from the model', alt: 'Rendered façade from the shared model: horizontal bands of panels, with a patch of panels opened to ventilate the stand behind.' },
  { id: 'panel-data-extracted-from-model', w: 1296, h: 972, caption: 'Panel data, extracted from the model', alt: 'A wall chart of panel data pinned up in an office, colour-coded by panel row and type.' },
  { id: 'panel-pack-coding', w: 1296, h: 972, caption: 'A packed panel, coded for its place', alt: 'A shrink-wrapped stack of façade panels in a factory, labelled with its pack code and a barcode.' },
  { id: 'panels-in-factory', w: 1296, h: 972, caption: 'Finished panels waiting for dispatch', alt: 'A factory floor filled with pallets of finished polycarbonate façade panels.' },
  { id: 'bracket-positioning', w: 724, h: 510, caption: 'A bracket set out from the model', alt: 'A façade bracket fixed to a steel tube on site, against hoarding and sky.' },
  { id: 'generalconstruction-7', w: 724, h: 682, caption: 'Brackets and tubes behind the skin', alt: 'Close view of the façade framing: steel tubes and brackets holding glazing and panels off the main structure.' },
  { id: 'panel-installation-4', w: 724, h: 840, caption: 'The façade going on', alt: 'The curved end of the stadium during installation, panels being fixed over the steel ribs.' },
  { id: 'roof-panel-installation-2', w: 724, h: 965, caption: 'Roof panels over the twisted structure', alt: 'Workers laying roof panels on top of the white tubular roof structure.' },
  { id: 'generalconstruction-16', w: 724, h: 808, caption: 'Façade and roof as one surface', alt: 'The finished façade sweeping up into the roof against a pale sky.' },
]

export default function Lansdowne() {
  const p = bySlug(SLUG)!
  const band = BANDS.find((b) => b.id === p.band)!
  const { smaller, larger } = neighbours(SLUG)
  const narrow = useNarrow()
  const [w, , d] = header.max.map((v, a) => v - header.min[a])
  // Stage = the first screen under the header. The header wraps on phones, so measure it.
  const mast = useRef<HTMLElement>(null)
  const [mastH, setMastH] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = mast.current
    if (!el) return
    const ro = new ResizeObserver(() => setMastH(el.getBoundingClientRect().height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const head = (
    <>
      <p className="eyebrow">Lansdowne Road &middot; 2006&ndash;2008 &middot; Dublin</p>
      <h1 className="consequence">One model, from first sketch to factory floor</h1>
      <p className="lede">A shared parametric model of the stadium&rsquo;s skin: the datum that structure and cladding were designed to, and the source of the data the contractors built from.</p>
    </>
  )

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="mast mast-inner" ref={mast}>
        <Link to="/" className="wordmark" viewTransition>Lacunae</Link>
        <SketchMenu />
      </header>
      <main id="main" tabIndex={-1}>
        {/* Option B (Roly, 2026-12-23): the Plausible stage. The model fills the first screen, heading over it;
            under 700 px the heading stacks above the model so it never covers the drawing. */}
        <div className="stage-screen" style={{ height: mastH === null ? undefined : `calc(100dvh - ${mastH}px)` }}>
          {narrow && <div className="stage-head-narrow">{head}</div>}
          <ModelHero
            layout="stage"
            overlay={narrow ? undefined : <div className="head-text">{head}</div>}
            header={header}
            bin={binUrl}
            poster={posterUrl}
            name={`sq-${SLUG}`}
            label="Line drawing of the stadium's façade panels from the shared model: a continuous band that curves in plan and rises at one end."
            caption={<Nums>{`The façade panels from the shared model: ${header.segments} lines, about ${Math.round(w)} × ${Math.round(d)} m in plan. Converted from the original model data.`}</Nums>}
          />
        </div>
        <article className="page project v-object proto">
          <section aria-label="Facts">
            <dl className="facts">
              <div><dt className="eyebrow">Size</dt><dd className="mono">{sizeLabel(p)} &middot; <Link to={`/#w=${Math.round(p.size * 3)}`}>see it at scale</Link></dd></div>
              <div><dt className="eyebrow">Scale</dt><dd><Link to={`/projects?scale=${p.band}`}>{band.name}</Link></dd></div>
              <div><dt className="eyebrow">Years</dt><dd className="mono">2006&ndash;2008</dd></div>
              <div><dt className="eyebrow">Place</dt><dd>Dublin, Ireland</dd></div>
              <div className="wide">
                <dt className="eyebrow">Tags</dt>
                <dd className="tags">
                  {TAGS.map((t) => <Link key={t.tag} to={`/projects?view=filter&${t.group}=${kebab(t.tag)}`}>{t.tag}</Link>)}
                  {FACT_TAGS.map((t) => <span key={t} className="grey">{t}</span>)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="body prose" aria-label="About the work">
            <p>Lansdowne Road, now the Aviva Stadium, was designed around one shared parametric model. Its geometry was the datum both the structure and the cladding were designed to, from the first concept through to detailed design.</p>
            <p>Because every discipline read the same geometry, the team could test how the façade ventilated the stands, cut coordination errors and stop redrawing work each time the form moved. At construction stage the same model produced the information the contractors built from: panel data, pack codes and fixing positions.</p>
            <p>For the roof, models automated the definition of the twisted polycarbonate panels and set out their fixing points along the purlins, for each of the 160 cladding bays, feeding straight into the fabricator&rsquo;s 3D workflow.</p>
          </section>

          <Gallery images={IMAGES} />

          <section aria-labelledby="h-emb">
            <h2 id="h-emb" className="eyebrow">Models</h2>
            <div className="embeds">
              <Embed kind="sketchfab" id="88db6174744e422aa8a42d6ee42a938d" title="Stadium structure" />
              <Embed kind="sketchfab" id="964edc348917472e865c3aeb842773c5" title="Façade brackets and tubes" />
            </div>
          </section>

          <section aria-labelledby="h-pap">
            <h2 id="h-pap" className="eyebrow">Papers</h2>
            <ul className="papers">
              <li><span>Aviva Stadium: a case study in integrated parametric design</span> <span className="mono grey">Hudson, Shepherd, Hines &middot; International Journal of Architectural Computing 9(2), 2011</span></li>
              <li><span>Aviva Stadium: a parametric success</span> <span className="mono grey">Shepherd, Hudson, Hines &middot; International Journal of Architectural Computing 9(2), 2011</span></li>
              <li><span>Lansdowne Road Stadium</span> <span className="mono grey">Hudson &middot; PhD thesis, chapter 5</span></li>
            </ul>
            <p className="caption mono">PDFs and publisher links follow once permission is settled (2.6).</p>
          </section>

          <nav className="walk" aria-label="Next project by size">
            {smaller ? <Link to={`/projects/${smaller.slug}`} viewTransition><span className="eyebrow">Smaller</span>{smaller.title} <span className="mono grey">{sizeLabel(smaller)}</span></Link> : <span />}
            {larger ? <Link to={`/projects/${larger.slug}`} viewTransition className="r"><span className="eyebrow">Larger</span>{larger.title} <span className="mono grey">{sizeLabel(larger)}</span></Link> : <span />}
          </nav>
        </article>
      </main>
      <footer className="ftr">
        <ul className="mono">
          <li><a href="#climate-repos">Climate repos on GitHub</a></li>
          <li>Lacunae, 2006&ndash;2019</li>
        </ul>
      </footer>
    </>
  )
}
