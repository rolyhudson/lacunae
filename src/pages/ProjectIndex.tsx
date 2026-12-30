// /projects (3.3), from the approved 1.5 wireframe: Plausible's pattern with the ruler across the top. The five
// scales are always in view and one list sits underneath, one scale at a time; Filter is a sixth option and the
// only view where scales mix. All state is in the query (?scale=room, ?view=filter&scale=...&from=...), so back
// works and every view can be shared. Default: Building, as the zoom lands.
//
// The prerendered HTML is the default view; the query is applied after hydration (useHydrated). With JavaScript
// off, a plain list of every project replaces the live view (a static host cannot filter a query).
import { Form, Link, useSearchParams } from 'react-router'
import { BANDS, type BandId } from '../content/bands'
import { ENTRIES, FILTER_GROUPS, YEAR_MAX, YEAR_MIN, type Entry } from '../content/entries'
import { LOG_MAX, LOG_MIN } from '../zoom/model'
import { fmtSize } from '../design/numbers'
import { useHydrated } from '../shell/useHydrated'
import './index.css'

const YEARS = Array.from({ length: YEAR_MAX - YEAR_MIN + 1 }, (_, i) => YEAR_MIN + i)
const newest = (a: Entry, b: Entry) => b.year - a.year || a.title.localeCompare(b.title)
const KIND = (p: Entry) => (p.variant === 'consequence' ? 'Interactive' : p.variant === 'link-out' ? 'Live site' : p.hero === 'model' ? '3D' : '')
const sizeLabel = (p: Entry) => (p.measured ? `${fmtSize(p.size)} (measured)` : `\u2248 ${fmtSize(p.size)}`)
const bandName = (id: BandId) => BANDS.find((b) => b.id === id)!.name
const count = (id: BandId) => ENTRIES.filter((e) => e.band === id).length

/** The frame that shows an entry well on the zoom (it about a third of the frame), as a `#w=` value in metres. */
function atScale(size: number) {
  const m = Math.min(10 ** LOG_MAX, Math.max(10 ** LOG_MIN, size / 0.35))
  return `/#w=${+m.toPrecision(3)}`
}

export default function ProjectIndex() {
  const [params] = useSearchParams()
  const hydrated = useHydrated()
  const q = hydrated ? params : new URLSearchParams()
  const filter = q.get('view') === 'filter'
  const band = (BANDS.find((b) => b.id === q.get('scale'))?.id ?? 'building') as BandId

  return (
    <div className="page index">
      <div className="index-live">
        <nav className="ruler" aria-label="Projects by scale">
          {BANDS.map((b) => (
            <Link key={b.id} to={`/projects?scale=${b.id}`} aria-current={!filter && b.id === band ? 'page' : undefined}>
              <span className="ruler-name">{b.name}</span>
              <span className="mono small">{b.range}</span>
              <span className="dots" role="img" aria-label={`${count(b.id)} projects`}>
                {'\u25cf'.repeat(count(b.id))}
              </span>
            </Link>
          ))}
          <Link to="/projects?view=filter" className="ruler-filter" aria-current={filter ? 'page' : undefined}>
            <span className="ruler-name">Filter</span>
            <span className="mono small">across all scales</span>
          </Link>
        </nav>

        {filter ? <FilterView q={q} /> : <BandView band={band} />}
      </div>
      <noscript>
        <AllProjects />
      </noscript>
    </div>
  )
}

function BandView({ band }: { band: BandId }) {
  const b = BANDS.find((x) => x.id === band)!
  const rows = ENTRIES.filter((e) => e.band === band).sort(newest)
  return (
    <section aria-labelledby="h-band">
      <p className="eyebrow">
        {b.range} &middot; {rows.length} projects
      </p>
      <h1 id="h-band" className="display">
        {b.name}
      </h1>
      <p className="lede mono">{b.line}</p>
      <Rows rows={rows} />
    </section>
  )
}

function FilterView({ q }: { q: URLSearchParams }) {
  const scales = q.getAll('scale')
  const from = Number(q.get('from')) || YEAR_MIN
  const to = Number(q.get('to')) || YEAR_MAX
  const rows = ENTRIES.filter(
    (p) =>
      (!scales.length || scales.includes(p.band)) &&
      p.year >= from &&
      p.year <= to &&
      // different groups are AND, several values within one group are OR
      FILTER_GROUPS.every((g) => {
        const wanted = q.getAll(g.param)
        return !wanted.length || p.tags.some((t) => t.group === g.group && wanted.includes(t.slug))
      }),
  ).sort(newest)
  return (
    <section aria-labelledby="h-filter">
      <h1 id="h-filter" className="display">
        Filter
      </h1>
      {/* A native GET form with one submit button: no live filtering, so no focus loss and nothing to announce. */}
      <Form method="get" action="/projects" className="filters" key={q.toString()}>
        <input type="hidden" name="view" value="filter" />
        <fieldset>
          <legend>Scale</legend>
          {BANDS.map((b) => (
            <label key={b.id}>
              <input type="checkbox" name="scale" value={b.id} defaultChecked={scales.includes(b.id)} /> {b.name}
            </label>
          ))}
        </fieldset>
        <fieldset className="years">
          <legend>Year</legend>
          <label>
            From{' '}
            <select name="from" defaultValue={from}>
              {YEARS.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <label>
            to{' '}
            <select name="to" defaultValue={to}>
              {YEARS.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
        </fieldset>
        {FILTER_GROUPS.map((g) => (
          <fieldset key={g.param} className={g.param === 'with' ? 'minor' : ''}>
            <legend>{g.name}</legend>
            {g.tags.map((t) => (
              <label key={t.slug}>
                <input type="checkbox" name={g.param} value={t.slug} defaultChecked={q.getAll(g.param).includes(t.slug)} /> {t.name}
              </label>
            ))}
          </fieldset>
        ))}
        <p className="actions">
          <button type="submit" className="btn">
            Show projects
          </button>
          <Link to="/projects?view=filter" className="mono">
            Clear
          </Link>
        </p>
      </Form>
      <p className="lede mono" aria-live="polite">
        {rows.length} of {ENTRIES.length}, newest first.
      </p>
      <Rows rows={rows} showBand />
      {!rows.length && (
        <p className="mono">
          Nothing matches. <Link to="/projects?view=filter">Clear the filters</Link>.
        </p>
      )}
    </section>
  )
}

function Rows({ rows, showBand = false }: { rows: Entry[]; showBand?: boolean }) {
  return (
    <ul className="rows">
      {rows.map((p) => (
        <li key={p.title} className="row">
          <span className="mono yr">{p.year}</span>
          <Link to={`/projects/${p.slug}`} className="title" viewTransition>
            {p.title}
          </Link>
          <span className="mono place">
            {showBand ? `${bandName(p.band)} \u00b7 ` : ''}
            {p.place}
          </span>
          <span className="mono size">{sizeLabel(p)}</span>
          <span className="mono kind">{KIND(p)}</span>
          <Link to={atScale(p.size)} className="mono scale">
            At scale
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Without JavaScript: every project, by scale. */
function AllProjects() {
  return (
    <>
      <h1 className="display">Projects</h1>
      {BANDS.map((b) => (
        <section key={b.id} className="band">
          <h2>{b.name}</h2>
          <Rows rows={ENTRIES.filter((e) => e.band === b.id).sort(newest)} />
        </section>
      ))}
    </>
  )
}
