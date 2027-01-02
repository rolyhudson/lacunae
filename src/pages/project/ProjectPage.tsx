// The project page template (3.4). One template for every page (Lansdowne Road is the model, decided
// 2026-12-23); data comes from the generated content, the curated copy in `content/pages.ts` and the image
// manifest. Order: eyebrow, heading, lede, hero, facts, body, lineage, images, models, papers, Smaller / Larger.
//
// Hero by variant: a page with a 3D model opens on the stage (poster, load on click). Pages with no model or
// lead image yet show the heading block only, and carry the view-transition name `sq-<slug>` on it so the
// zoom card's square still lands somewhere. SG50 (step-through, 4.4) and the climate link-outs (Phase 6)
// get their own heroes; Seating Bowl (4.5a) shows the Stretch widget under its heading.
import { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import StepPanel from '../../viewer/StepPanel'
import Bowl from '../../bowl/Bowl'
import { Link, useParams } from 'react-router'
import { BANDS, bandOf } from '../../content/bands'
import { atScale, FILTER_GROUPS } from '../../content/entries'
import { imagesFor, lineageFor, projectBySlug, projects, type Project } from '../../content'
import { PAGE_COPY } from '../../content/pages'
import publicationsJson from '../../content/publications.json'
import type { PublicationList } from '../../content/types'
import Nums from '../../design/Nums'
import { fmtSize } from '../../design/numbers'
import Embed from '../../viewer/Embed'
import ModelHero from '../../viewer/ModelHero'
import { NotFound } from '../placeholders'
import Gallery from './Gallery'
import Lineage from './Lineage'
import './project.css'

const publications = (publicationsJson as unknown as PublicationList).publications
const NARROW = '(max-width: 700px)'
const useNarrow = () =>
  useSyncExternalStore(
    (cb) => {
      const m = matchMedia(NARROW)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => matchMedia(NARROW).matches,
    () => false,
  )

/** The stage is the first screen under the header; the header wraps on phones, so measure it. */
function useStageHeight() {
  const [h, setH] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = document.querySelector('.mast')
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.getBoundingClientRect().height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return h
}

const yearsLabel = (p: Project) => (p.years[0] === p.years[1] ? `${p.years[0]}` : `${p.years[0]}\u2013${p.years[1]}`)
/** Size walk position: the page's smallest zoom entry, with its basis. */
const smallest = (p: Project) => [...p.zoom].sort((a, b) => a.size - b.size)[0]
const sizeLabel = (p: Project) => (smallest(p).basis === 'model' ? `${fmtSize(p.size)} (measured)` : `\u2248 ${fmtSize(p.size)}`)
const bySize = [...projects].sort((a, b) => a.size - b.size)
const publicHref = (file: string) => `${import.meta.env.BASE_URL}papers/${encodeURIComponent(file)}`

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const p = projectBySlug(slug)
  const narrow = useNarrow()
  const mastH = useStageHeight()
  const [step, setStep] = useState(0)
  if (!p) return <NotFound />

  const copy = PAGE_COPY[p.slug] ?? {}
  const band = BANDS.find((b) => b.id === bandOf(p.size))!
  const heading = copy.heading ?? p.title
  const lede = copy.lede ?? p.consequence
  const images = __IMAGES_PUBLISHED__ ? imagesFor(p.slug) : []
  const lineage = lineageFor(p.slug)
  const i = bySize.findIndex((q) => q.slug === p.slug)
  const smaller = bySize[i - 1]
  const larger = bySize[i + 1]
  const eyebrow = [heading === p.title ? band.name : p.title, yearsLabel(p), p.places[0]?.split(',')[0]].filter(Boolean).join(' \u00b7 ')
  const [w, , d] = copy.model ? copy.model.header.max.map((v, a) => v - copy.model!.header.min[a]) : [0, 0, 0]

  const head = (
    <>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="consequence">{heading}</h1>
      {lede && <p className="lede">{lede}</p>}
    </>
  )

  // Tags that are filters (used on two or more pages) link into the index; the rest, and every fact tag, are plain text.
  const filterFor = (t: Project['tags'][number]) => FILTER_GROUPS.find((g) => g.group === t.group && g.tags.some((x) => x.slug === t.slug))
  const papers = (copy.papers ?? []).map((q) => {
    const pub = q.pub ? publications.find((x) => x.id === q.pub) : undefined
    const href = q.file ? publicHref(q.file) : pub?.pdf ? publicHref(pub.pdf.file) : (pub?.openUrl ?? null)
    return { ...q, href, hosted: !!(q.file || pub?.pdf) }
  })

  return (
    <>
      {copy.model ? (
        <div className="stage-screen" style={{ height: mastH === null ? undefined : `calc(100dvh - ${mastH}px)` }}>
          {narrow && <div className="stage-head-narrow">{head}</div>}
          <ModelHero
            layout="stage"
            overlay={narrow ? undefined : <div className="head-text">{head}</div>}
            header={copy.model.header}
            step={step}
            panel={copy.model.header.format === 'lacunae-steps/1' ? <StepPanel title={copy.model.header.title} noun={copy.model.header.noun} steps={copy.model.header.steps} step={step} onStep={setStep} /> : undefined}
            bin={copy.model.bin}
            poster={copy.model.poster}
            name={`sq-${p.slug}`}
            label={copy.model.label}
            caption={copy.model.header.format === 'lacunae-steps/1' ? undefined : <Nums>{`${copy.model.caption}: ${copy.model.header.segments} lines, about ${copy.model.extent ?? `${Math.round(w)} \u00d7 ${Math.round(d)} m in plan`}. Converted from the original model data.`}</Nums>}
          />
        </div>
      ) : null}
      <article className={`page project v-${p.variant}`}>
        {!copy.model && (
          <header className="p-head" style={{ viewTransitionName: `sq-${p.slug}` }}>
            {head}
          </header>
        )}

        {copy.widget === 'bowl' && <Bowl />}

        <section aria-label="Facts">
          <dl className="facts">
            <div>
              <dt className="eyebrow">Size</dt>
              <dd className="mono">
                {sizeLabel(p)} &middot; <Link to={atScale(p.size)}>see it at scale</Link>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Scale</dt>
              <dd>
                <Link to={`/projects?scale=${band.id}`}>{band.name}</Link>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{p.years[0] === p.years[1] ? 'Year' : 'Years'}</dt>
              <dd className="mono">{yearsLabel(p)}</dd>
            </div>
            {p.places.length > 0 && (
              <div>
                <dt className="eyebrow">Place</dt>
                <dd>{p.places.join('; ')}</dd>
              </div>
            )}
            {p.tags.length > 0 && (
              <div className="wide">
                <dt className="eyebrow">Tags</dt>
                <dd className="tags">
                  {p.tags.map((t) => {
                    const f = filterFor(t)
                    return f ? (
                      <Link key={t.slug} to={`/projects?view=filter&${f.param}=${t.slug}`}>{t.name}</Link>
                    ) : (
                      <span key={t.slug} className="grey">{t.name}</span>
                    )
                  })}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {copy.body && (
          <section className="body prose" aria-label="About the work">
            {copy.body.map((t, k) => (
              <p key={k}>{t}</p>
            ))}
          </section>
        )}

        {lineage && <Lineage lineage={lineage} current={p.slug} />}

        {images.length > 0 && <Gallery slug={p.slug} images={images} />}

        {copy.links && copy.links.length > 0 && (
          <section aria-labelledby="h-get">
            <h2 id="h-get" className="eyebrow">Get it</h2>
            <ul className="papers">
              {copy.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} rel="noreferrer">{l.label} &#8599;</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {copy.embeds && copy.embeds.length > 0 && (
          <section aria-labelledby="h-emb">
            <h2 id="h-emb" className="eyebrow">{copy.embeds.every((e) => e.kind === 'youtube') ? 'Films' : 'Models'}</h2>
            <div className="embeds">
              {copy.embeds.map((e) => (
                <Embed key={e.id} kind={e.kind} id={e.id} title={e.title} />
              ))}
            </div>
          </section>
        )}

        {papers.length > 0 && (
          <section aria-labelledby="h-pap">
            <h2 id="h-pap" className="eyebrow">Papers</h2>
            <ul className="papers">
              {papers.map((q) => (
                <li key={q.title}>
                  {q.href ? (
                    <a href={q.href} {...(q.hosted ? {} : { rel: 'noreferrer' })}>{q.title}</a>
                  ) : (
                    <span>{q.title}</span>
                  )}{' '}
                  <span className="mono grey">{q.venue} &middot; {q.hosted ? 'PDF' : 'at the publisher \u2197'}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {copy.credits && copy.credits.length > 0 && (
          <section aria-labelledby="h-cred">
            <h2 id="h-cred" className="eyebrow">Team</h2>
            <ul className="papers">
              {copy.credits.map((c) => (
                <li key={c.name}>
                  {c.href ? <a href={c.href} rel="noreferrer">{c.name}</a> : c.name} <span className="mono grey">{c.role}{c.href ? " \u2197" : ""}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="walk" aria-label="Next project by size">
          {smaller ? (
            <Link to={`/projects/${smaller.slug}`} viewTransition>
              <span className="eyebrow">Smaller</span>
              {smaller.title} <span className="mono grey">{sizeLabel(smaller)}</span>
            </Link>
          ) : (
            <span />
          )}
          {larger ? (
            <Link to={`/projects/${larger.slug}`} viewTransition className="r">
              <span className="eyebrow">Larger</span>
              {larger.title} <span className="mono grey">{sizeLabel(larger)}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </>
  )
}
