// Gallery + lightbox (wireframes proposal 17). Native <dialog> with showModal(): focus is trapped and
// Esc closes for free, and the browser returns focus to the thumbnail that opened it. Arrows move.
// Thumbnails are real <button>s, so it works by keyboard; with no JavaScript the images simply don't open.
import { useEffect, useRef, useState } from 'react'
import type { PageImage } from '../../content'

const url = (slug: string, file: string) => `${import.meta.env.BASE_URL}img/${slug}/${file}`

export default function Gallery({ slug, images }: { slug: string; images: PageImage[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState<number | null>(null)
  const open = at !== null
  const img = open ? images[at] : null

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const move = (step: number) => setAt((i) => (i === null ? i : (i + step + images.length) % images.length))

  return (
    <section aria-labelledby="h-gal">
      <h2 id="h-gal" className="eyebrow">Images</h2>
      <ul className="gallery">
        {images.map((m, i) => (
          <li key={m.id}>
            <button type="button" className="thumb" onClick={() => setAt(i)} aria-label={`Open image ${i + 1} of ${images.length}${m.caption ? `: ${m.caption}` : ''}`}>
              <img src={url(slug, m.thumb?.file ?? m.file)} alt="" width={m.thumb?.w ?? m.w} height={m.thumb?.h ?? m.h} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={img ? `Image ${at! + 1} of ${images.length}` : 'Image'}
        onClose={() => setAt(null)}
        onClick={(e) => { if (e.target === e.currentTarget) setAt(null) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); move(1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) }
        }}
      >
        {img && (
          <figure>
            <img src={url(slug, img.file)} alt={img.alt} width={img.w} height={img.h} />
            <figcaption className="mono">
              <span>{img.caption}</span>
              <span className="grey">{at! + 1} / {images.length}</span>
            </figcaption>
          </figure>
        )}
        <div className="lb-actions">
          <button type="button" className="btn" onClick={() => move(-1)} aria-label="Previous image">&larr;</button>
          <button type="button" className="btn" onClick={() => move(1)} aria-label="Next image">&rarr;</button>
          <button type="button" className="btn" onClick={() => setAt(null)} autoFocus>Close</button>
        </div>
      </dialog>
    </section>
  )
}
