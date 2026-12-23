import Nums from '../../../src/design/Nums'
import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'
import { BANDS, PROJECTS, type BandId, type Consequence } from './projects'

const Sg50 = lazy(() => import('./Sg50'))
const Bowl = lazy(() => import('./Bowl'))

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash || '#/band/building')

const MARK: Record<Consequence, { glyph: string; label: string }> = {
  shown: { glyph: '\u25CF', label: 'Consequence on screen' },
  data: { glyph: '\u25D0', label: 'Consequence data exists, not built in this sketch' },
  object: { glyph: '\u25CB', label: 'Object only' },
}

function Home({ band }: { band: BandId }) {
  const idx = BANDS.findIndex((b) => b.id === band)
  const current = BANDS[idx]
  const rows = PROJECTS.filter((p) => p.band === band).sort((a, b) => b.year - a.year)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' && idx < BANDS.length - 1) window.location.hash = `#/band/${BANDS[idx + 1].id}`
      if (e.key === 'ArrowUp' && idx > 0) window.location.hash = `#/band/${BANDS[idx - 1].id}`
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx])

  return (
    <div className="home">
      <header className="mast">
        <span className="wordmark">LACUNAE</span>
        <span className="tag">Applied research in design computation, 2006 to 2019</span>
      </header>

      <nav className="ruler" aria-label="Scale">
        <p className="ruler-title">Scale</p>
        <ol>
          {BANDS.map((b, k) => {
            const n = PROJECTS.filter((p) => p.band === b.id).length
            return (
              <li key={b.id}>
                <a href={`#/band/${b.id}`} className={b.id === band ? 'on' : ''} aria-current={b.id === band ? 'true' : undefined}>
                  <span className="idx">{k + 1}</span>
                  <span className="nm">{b.name}</span>
                  <span className="rg">{b.range}</span>
                  <span className="dots" aria-label={`${n} projects`}>
                    {Array.from({ length: n }, (_, d) => (
                      <i key={d} />
                    ))}
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
        <p className="hint">&uarr; &darr; to change scale</p>
      </nav>

      <main className="band">
        <p className="eyebrow">
          Scale {idx + 1} of {BANDS.length} &middot; {current.range}
        </p>
        <h1 className="display">{current.name}</h1>
        <p className="lede">{current.line}</p>

        <ul className="rows">
          {rows.map((p) => {
            const m = MARK[p.consequence]
            const inner = (
              <>
                <span className="yr">{p.year}</span>
                <span className="ti">{p.title}</span>
                <span className="pl">{p.place}</span>
                <span className="cq" title={m.label}>
                  <span aria-hidden="true">{m.glyph}</span>
                  <span className="sr">{m.label}</span>
                  {p.note && <em><Nums>{p.note}</Nums></em>}
                </span>
              </>
            )
            return (
              <li key={p.title} className={p.route ? 'live' : 'idle'}>
                {p.route ? (
                  <a href={p.route}>{inner}</a>
                ) : (
                  <div title="Not built in this sketch">{inner}</div>
                )}
              </li>
            )
          })}
        </ul>

        <ul className="key" aria-label="Key">
          {(Object.keys(MARK) as Consequence[]).map((k) => (
            <li key={k}><span aria-hidden="true">{MARK[k].glyph}</span> {MARK[k].label}</li>
          ))}
        </ul>
        <p className="fine">Plausible sketch. Scale bands and markers are proposals. Only the two linked projects are built.</p>
      </main>
    </div>
  )
}

export default function App() {
  const hash = useHash()
  const m = hash.match(/^#\/band\/(\w+)/)
  let page
  if (hash.startsWith('#/sg50')) page = <Sg50 />
  else if (hash.startsWith('#/bowl')) page = <Bowl />
  else {
    const id = (m?.[1] as BandId) ?? 'building'
    page = <Home band={BANDS.some((b) => b.id === id) ? id : 'building'} />
  }
  return <Suspense fallback={<p className="status">Loading&hellip;</p>}>{page}</Suspense>
}
