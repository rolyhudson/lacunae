import { Link, useParams, useSearchParams } from 'react-router'
import { BANDS, bySlug, neighbours, sizeLabel, type WfProject } from './data'
import { Box, Lines, Note, Shell } from './ui'
import NotFound from './NotFound'

// Project page wireframe: /projects/:slug. One template, three variants chosen by the data (ia.md):
// consequence (the archive has data to show), object (everything else; 3D-led or image-led), link-out (climate).
// ?variant= and ?hero= override, so every variant can be reviewed on any project.

export default function Project() {
  const { slug = '' } = useParams()
  const [q] = useSearchParams()
  const found = bySlug(slug)
  if (!found) return <NotFound />
  const p: WfProject = {
    ...found,
    variant: (q.get('variant') as WfProject['variant']) ?? found.variant,
    hero: (q.get('hero') as WfProject['hero']) ?? found.hero,
  }
  const band = BANDS.find((b) => b.id === p.band)!

  return (
    <Shell>
      <article className={`page project v-${p.variant}`}>
        <header className="p-head">
          <p className="eyebrow">{p.heading === p.title ? band.name : p.title} &middot; {p.year} &middot; {p.place}</p>
          <h1 className="consequence">{p.heading}</h1>
          {p.slug === 'seating-bowl-generator'
            ? <p className="lede">Every row must see over the head in front. Change how much, and watch what it costs in height, steepness and distance.</p>
            : <div className="lede"><Lines n={2} mono /></div>}
          <Note>Heading states the consequence where one is written (round 2d); the project name moves to the eyebrow. Until 5.4 writes them, most pages carry the name as the heading, at the same size (full display size is for section pages: a long name ran to three lines). Lede in mono, two lines at most.</Note>
        </header>

        {p.variant === 'consequence' && <Consequence p={p} />}
        {p.variant === 'object' && <ObjectHero p={p} />}
        {p.variant === 'link-out' && <LinkOut p={p} />}

        <Facts p={p} band={band.name} />

        <section className="body" aria-label="About the work">
          <Lines n={5} />
          <Lines n={4} />
          <Note>Body text: 65 characters a line, three short paragraphs at most. What the work did, for whom (once 5.4 clears client names), and what changed because of it.</Note>
        </section>

        {p.variant !== 'link-out' && <Gallery />}
        {p.variant !== 'link-out' && <Embeds />}
        <Papers />
        <ScaleWalk slug={p.slug} />
      </article>
    </Shell>
  )
}

function Consequence({ p }: { p: WfProject }) {
  return p.slug === 'sg50' ? <StepThrough p={p} /> : <StretchWork p={p} />
}

/** SG50: the Plausible step-through. */
function StepThrough({ p }: { p: WfProject }) {
  return (
    <section className="conseq" aria-label="Step-through">
      <p className="delta">
        <span className="bar" aria-hidden="true" />
        <span className="mono">Step 4 of 10: </span>
        <Lines n={1} mono />
      </p>
      <div className="conseq-grid">
        <Box label="Step-through: linework at step 4, ghost of step 3" ratio="16 / 10" name={`sq-${p.slug}`} />
        <div className="controls">
          <p className="eyebrow">Step</p>
          <div className="steps">{Array.from({ length: 10 }, (_, i) => <button key={i} type="button" aria-pressed={i === 3}>{i + 1}</button>)}</div>
        </div>
      </div>
      <dl className="readouts">
        {['Members', 'Nodes', 'Changed'].map((r) => (
          <div key={r}><dt className="eyebrow">{r}</dt><dd className="mono">&mdash;</dd></div>
        ))}
      </dl>
      <Note>SG50 keeps the Plausible step-through: what changed at this step in one line above the drawing; ten steps, keyboard-steppable; &ldquo;different layer&rdquo; state where a diff would lie. State in the query (?step=4).</Note>
    </section>
  )
}

const STRETCH_CONTROLS = [
  { label: 'C-value', help: true },
  { label: 'Row depth', help: true },
  { label: 'Rows per tier', help: false },
  { label: 'Tiers', help: true },
  { label: 'Setback from touchline', help: false },
]
const STRETCH_READOUTS = ['Seats per 100 m of stand', 'Back-row eye height', 'Steepest rake', 'Back row to far corner', 'Stand depth']

/** Seating Bowl Generator: the Stretch sketch's layout carried over as designed. */
function StretchWork({ p }: { p: WfProject }) {
  return (
    <section className="conseq" aria-label="Interactive">
      <p className="delta">
        <span className="bar" aria-hidden="true" />
        <span className="mono">The change, in one sentence: </span>
        <Lines n={1} mono />
      </p>
      <div className="work">
        <form className="controls stretch-controls" aria-label="Decisions" onSubmit={(e) => e.preventDefault()}>
          {STRETCH_CONTROLS.map((c, i) => (
            <label key={c.label} className={i === 0 ? 'lever main' : 'lever'}>
              <span className="cl">{c.label} <b>&mdash;</b></span>
              <input type="range" />
              {c.help && <Lines n={1} />}
            </label>
          ))}
          <button type="button" className="btn">Back to 2012 defaults</button>
        </form>
        <div className="figure">
          <Box label="Section drawing, live: stand, sightlines, rows past the limit marked" ratio="16 / 10" name={`sq-${p.slug}`} />
          <p className="legend mono">&#9473; this decision &nbsp; <span className="ghost-k">&#9476;</span> before your last change &nbsp; &#9472; sightlines, every fifth row</p>
        </div>
        <dl className="readout">
          {STRETCH_READOUTS.map((r) => {
            const over = r === 'Steepest rake'
            return (
              <div key={r} className={over ? 'over' : ''}>
                <dt className="eyebrow">{r}</dt>
                <dd>
                  {over && <span className="warn"><span aria-hidden="true">&#9650;</span> Over limit</span>}
                  <span className="big">{over ? '36.7\u00b0' : '\u2014'}</span>
                  {over ? <span className="limit mono">2.7&deg; over the 34&deg; safety limit</span> : <span className="chg mono">change since last move</span>}
                </dd>
              </div>
            )
          })}
        </dl>
      </div>
      <Note>As the Stretch sketch: controls left (C-value marked as the main lever, B3; help under each), section drawing centre with its legend, readouts stacked right with their change. Opens on the generator&rsquo;s 2012 defaults, so on the warning (36.7&deg;, hatch, filled label, excess in words, mark on the drawing). Only addition: the one-sentence change above (B4, for 1.6). Under 1000 px the three columns stack.</Note>
    </section>
  )
}

function ObjectHero({ p }: { p: WfProject }) {
  return (
    <section className="hero" aria-label={p.hero === 'model' ? '3D model' : 'Lead image'}>
      {p.hero === 'model' ? (
        <Box label="3D model: poster image until loaded" ratio="16 / 9" name={`sq-${p.slug}`}>
          <button type="button" className="btn on-box">Load 3D model &middot; size in MB</button>
        </Box>
      ) : (
        <Box label="Lead image" ratio="16 / 9" name={`sq-${p.slug}`} />
      )}
      <p className="caption mono">Caption: what it shows, and the basis of any number in it.</p>
      <Note>Object variant (Plausible). 3D-led pages show a poster plus a load button; three.js loads only on click, and without WebGL the poster stays, with the button explaining why. Image-led pages lead with one image. Compare with ?hero=image / ?hero=model.{p.couldShow ? ' The archive holds data that could make this a consequence page later.' : ''}</Note>
    </section>
  )
}

function LinkOut({ p }: { p: WfProject }) {
  return (
    <section className="linkout" aria-label="Live site">
      <Box label="One image: a screen of the live app" ratio="16 / 9" name={`sq-${p.slug}`} />
      <p className="actions">
        <a className="btn" href="#live">Open the live site &#8599;</a>
        <a className="mono" href="#repo">Code on GitHub &#8599;</a>
      </p>
      <Note>Link-out variant (climate summaries, 6.1&ndash;6.3). The work lives in its own repo and site; this page says what it does and sends you there. No gallery, no embeds. Links point to github.io only, never the dead domains.</Note>
    </section>
  )
}

function Facts({ p, band }: { p: WfProject; band: string }) {
  return (
    <section aria-label="Facts">
      <dl className="facts">
        <div><dt className="eyebrow">Size</dt><dd className="mono">{sizeLabel(p)} &middot; <Link to={`/#w=${Math.round(p.size * 3)}`}>see it at scale</Link></dd></div>
        <div><dt className="eyebrow">Scale</dt><dd><Link to={`/projects?scale=${p.band}`}>{band}</Link></dd></div>
        <div><dt className="eyebrow">Year</dt><dd className="mono">{p.year}</dd></div>
        <div><dt className="eyebrow">Place</dt><dd>{p.place}</dd></div>
        <div className="wide"><dt className="eyebrow">Tags</dt><dd className="tags"><a href="#t">Tag</a> <a href="#t">Tag</a> <a href="#t">Tag</a> <span className="grey">Fact tag</span></dd></div>
      </dl>
      <Note>Facts as a definition list. Scale and filter tags link back into the index with that filter on; &ldquo;fact&rdquo; tags (competition, funded research) are plain text, never links (ia.md). Size says its basis.</Note>
    </section>
  )
}

function Gallery() {
  return (
    <section aria-labelledby="h-gal">
      <h2 id="h-gal" className="eyebrow">Images</h2>
      <ul className="gallery">
        {Array.from({ length: 6 }, (_, i) => <li key={i}><button type="button" className="thumb" aria-label={`Open image ${i + 1}`}><Box label={`${i + 1}`} /></button></li>)}
      </ul>
      <Note>Up to 12 curated images, 3 columns (2 at 375 px); each opens a lightbox (Esc closes, arrows move, focus returns to the thumbnail). Alt text on every image.</Note>
    </section>
  )
}

function Embeds() {
  return (
    <section aria-labelledby="h-emb">
      <h2 id="h-emb" className="eyebrow">Models and video</h2>
      <div className="embeds">
        <Box label="Sketchfab: poster" ratio="16 / 9"><button type="button" className="btn on-box">Load from Sketchfab (third party)</button></Box>
        <Box label="YouTube: poster" ratio="16 / 9"><button type="button" className="btn on-box">Load from YouTube (third party)</button></Box>
      </div>
      <Note>Click-to-load Embed (4.6): nothing from a third party loads until asked. Only where the project has them.</Note>
    </section>
  )
}

function Papers() {
  return (
    <section aria-labelledby="h-pap">
      <h2 id="h-pap" className="eyebrow">Papers</h2>
      <ul className="papers">
        <li><a href="#pdf">Paper title</a> <span className="mono grey">Venue, year &middot; PDF</span></li>
        <li><a href="#pub">Paper title</a> <span className="mono grey">Venue, year &middot; at the publisher &#8599;</span></li>
      </ul>
      <Note>PDF only where permission is clear (2.6); otherwise the publisher&rsquo;s page. The same entries appear on /publications.</Note>
    </section>
  )
}

function ScaleWalk({ slug }: { slug: string }) {
  const { smaller, larger } = neighbours(slug)
  return (
    <nav className="walk" aria-label="Next project by size">
      {smaller ? <Link to={`/projects/${smaller.slug}`} viewTransition><span className="eyebrow">Smaller</span>{smaller.title} <span className="mono grey">{sizeLabel(smaller)}</span></Link> : <span />}
      {larger ? <Link to={`/projects/${larger.slug}`} viewTransition className="r"><span className="eyebrow">Larger</span>{larger.title} <span className="mono grey">{sizeLabel(larger)}</span></Link> : <span />}
      <Note>Previous and next by size, not by date: the scale spine, walked one step at a time from inside a page.</Note>
    </nav>
  )
}
