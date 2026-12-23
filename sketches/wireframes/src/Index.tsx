import { Link, useSearchParams } from 'react-router'
import { BANDS, ENTRIES, TAG_GROUPS, kebab, sizeLabel, type BandId, type WfProject } from './data'
import { Note, Shell } from './ui'

// Index wireframe: /projects. Plausible's pattern with the ruler across the top: the five scales are always in
// view and one list sits underneath, one scale at a time. The sixth option, Filter, is the only place scales mix.
// State is in the query: ?scale=room, or ?view=filter&scale=...&from=... Default: Building, as the zoom.

const YEARS = Array.from({ length: 14 }, (_, i) => 2006 + i)
const KIND = (p: WfProject) => (p.variant === 'consequence' ? 'Interactive' : p.variant === 'link-out' ? 'Live site' : p.hero === 'model' ? '3D' : '')
const newest = (a: WfProject, b: WfProject) => b.year - a.year

export default function Index() {
  const [q] = useSearchParams()
  const filter = q.get('view') === 'filter'
  const band = (BANDS.find((b) => b.id === q.get('scale'))?.id ?? 'building') as BandId
  const count = (id: BandId) => ENTRIES.filter((e) => e.band === id).length

  return (
    <Shell>
      <div className="page index">
        <nav className="ruler" aria-label="Projects by scale">
          {BANDS.map((b) => (
            <Link key={b.id} to={`/projects?scale=${b.id}`} aria-current={!filter && b.id === band ? 'page' : undefined}>
              <span className="ruler-name">{b.name}</span>
              <span className="mono small">{b.range}</span>
              <span className="dots" aria-label={`${count(b.id)} projects`}>{'\u25cf'.repeat(count(b.id))}</span>
            </Link>
          ))}
          <Link to="/projects?view=filter" className="ruler-filter" aria-current={filter ? 'page' : undefined}>
            <span className="ruler-name">Filter</span>
            <span className="mono small">across all scales</span>
          </Link>
        </nav>
        <Note>Ruler always on top: five scales with dot counts (honest tempo), plus Filter as a sixth option. A scale shows one list; Filter is the one view where scales mix. Each option is a link, so back works and every view can be shared. At 375 px the six options wrap to a 3 &times; 2 grid.</Note>

        {filter ? <FilterView /> : <BandView band={band} />}
      </div>
    </Shell>
  )
}

function BandView({ band }: { band: BandId }) {
  const b = BANDS.find((x) => x.id === band)!
  const rows = ENTRIES.filter((e) => e.band === band).sort(newest)
  return (
    <section aria-labelledby="h-band">
      <p className="eyebrow">{b.range} &middot; {rows.length} projects</p>
      <h1 id="h-band" className="display">{b.name}</h1>
      <p className="lede mono">{b.line}</p>
      <Rows rows={rows} />
      <Note>The Plausible band view: punchy band name, its one line, then the rows, newest first. Free labs appears under Component (labs 1 and 2) and Room (lab 3); both rows open the one page.</Note>
    </section>
  )
}

function FilterView() {
  const [q] = useSearchParams()
  const scales = q.getAll('scale')
  const from = Number(q.get('from') ?? 2006)
  const to = Number(q.get('to') ?? 2019)
  const rows = ENTRIES.filter((p) => (!scales.length || scales.includes(p.band)) && p.year >= from && p.year <= to).sort(newest)
  return (
    <section aria-labelledby="h-filter">
      <h1 id="h-filter" className="display">Filter</h1>
      <form method="get" action="/projects" className="filters">
        <input type="hidden" name="view" value="filter" />
        <fieldset>
          <legend>Scale</legend>
          {BANDS.map((b) => (
            <label key={b.id}><input type="checkbox" name="scale" value={b.id} defaultChecked={scales.includes(b.id)} /> {b.name}</label>
          ))}
        </fieldset>
        <fieldset className="years">
          <legend>Year</legend>
          <label>From <select name="from" defaultValue={from}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></label>
          <label>to <select name="to" defaultValue={to}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></label>
        </fieldset>
        {TAG_GROUPS.map((g) => (
          <fieldset key={g.id} className={g.id === 'with' ? 'minor' : ''}>
            <legend>{g.name}</legend>
            {g.tags.map((t) => (
              <label key={t}><input type="checkbox" name={g.id} value={kebab(t)} defaultChecked={q.getAll(g.id).includes(kebab(t))} /> {t}</label>
            ))}
          </fieldset>
        ))}
        <p className="actions">
          <button type="submit" className="btn">Show projects</button>
          <Link to="/projects?view=filter" className="mono">Clear</Link>
        </p>
      </form>
      <p className="lede mono">{rows.length} of {ENTRIES.length}, newest first.</p>
      <Rows rows={rows} showBand />
      {!rows.length && <p className="mono">Nothing matches. <Link to="/projects?view=filter">Clear the filters</Link>.</p>}
      <Note>Native checkboxes and selects in a GET form, one submit; no live filtering (no focus loss, no announcements to manage). Scale is a filter here, and each row names its scale. Scale and year work; tag filters are shown but not wired until 2.2 supplies tags. &ldquo;Built with&rdquo; sits last and quieter.</Note>
    </section>
  )
}

function Rows({ rows, showBand = false }: { rows: WfProject[]; showBand?: boolean }) {
  return (
    <ul className="rows">
      {rows.map((p) => (
        <li key={p.title} className="row">
          <span className="mono yr">{p.year}</span>
          <Link to={`/projects/${p.slug}`} className="title" viewTransition>{p.title}</Link>
          <span className="mono place">{showBand ? `${BANDS.find((b) => b.id === p.band)!.name} \u00b7 ` : ''}{p.place}</span>
          <span className="mono size">{sizeLabel(p)}</span>
          <span className="mono kind">{KIND(p)}</span>
          <Link to={`/#w=${Math.round(p.size * 3)}`} className="mono scale">At scale</Link>
        </li>
      ))}
    </ul>
  )
}
