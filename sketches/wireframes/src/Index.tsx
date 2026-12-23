import { Link, useSearchParams } from 'react-router'
import { BANDS, PAGES, TAG_GROUPS, kebab, sizeLabel } from './data'
import { Note, Shell } from './ui'

// Index wireframe: /projects. Every project, grouped by scale band, newest first in each band (ia.md).
// Filters are a native GET form: state lives in the query, back works, results can be shared, no JS needed.

const YEARS = Array.from({ length: 14 }, (_, i) => 2006 + i)

export default function Index() {
  const [q] = useSearchParams()
  const scales = q.getAll('scale')
  const from = Number(q.get('from') ?? 2006)
  const to = Number(q.get('to') ?? 2019)
  const rows = PAGES.filter((p) => (!scales.length || scales.includes(p.band)) && p.year >= from && p.year <= to)
  const active = scales.length + (from > 2006 ? 1 : 0) + (to < 2019 ? 1 : 0)

  return (
    <Shell>
      <div className="page index">
        <h1 className="display">Projects</h1>
        <p className="lede mono">{rows.length} of {PAGES.length}, smallest scale first, newest first in each.</p>

        <nav className="ruler" aria-label="Scale bands">
          {BANDS.map((b) => {
            const n = rows.filter((r) => r.band === b.id).length
            return (
              <a key={b.id} href={`#${b.id}`} className={n ? '' : 'empty'}>
                <span className="ruler-name">{b.name}</span>
                <span className="mono small">{b.range}</span>
                <span className="dots" aria-label={`${n} projects`}>{'\u25cf'.repeat(n)}</span>
              </a>
            )
          })}
        </nav>
        <Note>Plausible&rsquo;s ruler as the index header: five equal bands, uneven dots (honest tempo). Each band is a jump link. With filters on, the dots count what is left.</Note>

        <details className="filters" open={active > 0 || undefined}>
          <summary className="mono">Filter{active ? ` (${active} on)` : ''}</summary>
          <form method="get" action="/projects">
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
              <Link to="/projects" className="mono">Clear</Link>
            </p>
          </form>
          <Note>A closed &lt;details&gt; on every width: filters are a second route in, never the first thing you see. Native checkboxes and selects in a GET form, one submit; no live filtering (no focus loss, no announcements to manage). Scale and year work here; tag filters are shown but not wired until 2.2 supplies tags. &ldquo;Built with&rdquo; sits last and quieter.</Note>
        </details>

        {BANDS.map((b) => {
          const inBand = rows.filter((r) => r.band === b.id).sort((x, y) => y.year - x.year)
          if (!inBand.length) return null
          return (
            <section key={b.id} id={b.id} className="band" aria-labelledby={`h-${b.id}`}>
              <h2 id={`h-${b.id}`}>{b.name} <span className="mono small grey">{b.range}</span></h2>
              <ul className="rows">
                {inBand.map((p) => (
                  <li key={p.slug} className="row">
                    <span className="mono yr">{p.year}</span>
                    <Link to={`/projects/${p.slug}`} className="title" viewTransition>{p.title}</Link>
                    <span className="mono place">{p.place}</span>
                    <span className="mono size">{sizeLabel(p)}</span>
                    <span className="mono kind">{p.variant === 'consequence' ? 'Interactive' : p.variant === 'link-out' ? 'Live site' : p.hero === 'model' ? '3D' : ''}</span>
                    <Link to={`/#w=${Math.round(p.size * 3)}`} className="mono scale">At scale</Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {!rows.length && <p className="mono">Nothing matches. <Link to="/projects">Clear the filters</Link>.</p>}
        <Note>Rows: year, title (the one big link), place, size, what the page offers (Interactive / 3D / Live site), and &ldquo;At scale&rdquo; back into the zoom. At 375 px the row stacks: title first, then one mono line. No thumbnails in v0: 25 images would cost more than they tell; revisit after 2.4.</Note>
      </div>
    </Shell>
  )
}
