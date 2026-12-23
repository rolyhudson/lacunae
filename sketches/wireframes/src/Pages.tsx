import { Box, Lines, Note, Shell } from './ui'

// Other work, Publications, About: plain pages in the same shell.

const OTHER = ['Popeso', 'Advanced Building Laboratory', 'Medeu Visitor Centre', 'Journal cover illustration', '3D mesh head mask', 'Professional training']

export function OtherWork() {
  return (
    <Shell>
      <div className="page">
        <h1 className="display">Other work</h1>
        <p className="lede mono">Smaller pieces, one sentence and one image each.</p>
        <ul className="other">
          {OTHER.map((t, i) => (
            <li key={t}>
              <button type="button" className="thumb" aria-label={`Open the image for ${t}`}><Box label={`image ${i + 1}`} /></button>
              <h2>{t}</h2>
              <Lines n={2} />
            </li>
          ))}
        </ul>
        <Note>No per-entry pages (ia.md). The image opens in the same lightbox as project galleries. 3 columns, 1 at 375 px. These are not on the zoom: no sizes, no scale band.</Note>
      </div>
    </Shell>
  )
}

export function Publications() {
  return (
    <Shell>
      <div className="page narrow">
        <h1 className="display">Publications</h1>
        <p className="lede mono">Papers, newest first.</p>
        {[2019, 2015, 2012, 2008].map((y) => (
          <section key={y} aria-labelledby={`y${y}`}>
            <h2 id={`y${y}`} className="eyebrow">{y}</h2>
            <ul className="papers">
              <li><a href="#pdf">Paper title</a> <span className="mono grey">Authors &middot; Venue &middot; PDF</span> <span className="mono small">Project: <a href="#p">name</a></span></li>
              <li><a href="#pub">Paper title</a> <span className="mono grey">Authors &middot; Venue &middot; at the publisher &#8599;</span></li>
            </ul>
          </section>
        ))}
        <Note>Grouped by year, each paper linked to its project page. PDF where permission is clear, otherwise the publisher. Years shown are placeholders.</Note>
      </div>
    </Shell>
  )
}

export function About() {
  return (
    <Shell>
      <div className="page narrow">
        <h1 className="display">About</h1>
        <Lines n={4} />
        <Lines n={3} />
        <h2 className="eyebrow">Get in touch</h2>
        <Lines n={1} mono />
        <Note>Waits on the byline question (open). Shape only: what Lacunae was, 2006&ndash;2019, and one way to get in touch; no contact form (static hosting).</Note>
      </div>
    </Shell>
  )
}
