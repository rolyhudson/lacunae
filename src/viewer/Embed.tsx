// Click-to-load third-party embed (CLAUDE.md: Sketchfab and YouTube never load until asked).
// No third-party request of any kind, poster included, before the click.
import { useState } from 'react'
import './viewer.css'

interface Props {
  kind: 'sketchfab' | 'youtube'
  /** Sketchfab model id or YouTube video id */
  id: string
  title: string
}

const SRC = {
  sketchfab: (id: string) => `https://sketchfab.com/models/${id}/embed?autostart=1&ui_theme=dark&dnt=1`,
  youtube: (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
}
const HOST = { sketchfab: 'Sketchfab', youtube: 'YouTube' }

export default function Embed({ kind, id, title }: Props) {
  const [on, setOn] = useState(false)
  return (
    <div className="embed">
      {on ? (
        <iframe src={SRC[kind](id)} title={`${title} (${HOST[kind]})`} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen loading="lazy" />
      ) : (
        <div>
          <p className="embed-title">{title}</p>
          <button type="button" className="btn" onClick={() => setOn(true)}>Load from {HOST[kind]}</button>
          <p className="embed-note">Loads a viewer from {HOST[kind]}, a third party, which may set cookies.</p>
        </div>
      )}
    </div>
  )
}
