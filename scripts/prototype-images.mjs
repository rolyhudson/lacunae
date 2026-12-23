// 1.6 prototype only: optimises the curated Lansdowne Road images into the prototype sketch.
// Output is gitignored: client imagery is not published until the 5.4 review (CLAUDE.md), and
// 2.4 replaces this with the real optimiser.
//
//   LACUNAE_SRC=<archive> node scripts/prototype-images.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const SRC = process.env.LACUNAE_SRC
if (!SRC) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const OUT = join(import.meta.dirname, '..', 'sketches', 'prototype', 'public', 'img')
mkdirSync(OUT, { recursive: true })

// Order tells the story: model, data, factory, site, built. Paths are relative to LACUNAE_SRC.
const IMAGES = [
  'Lansdowne Road Stadium/IMG/ventilation_concept (1).jpg',
  'Lansdowne Road Stadium/IMG/panel_data_extracted_from_model.jpg',
  'Lansdowne Road Stadium/IMG/panel_pack_coding.jpg',
  'Lansdowne Road Stadium/IMG/panels_in_factory.jpg',
  'Lansdowne Road Stadium/IMG/bracket_positioning.jpg',
  'Lansdowne Road Stadium/IMG/generalConstruction (7).jpg',
  'Lansdowne Road Stadium/IMG/panel_installation (4).jpg',
  'Lansdowne Road Stadium/IMG/roof_panel_installation (2).jpg',
  'Lansdowne Road Stadium/IMG/generalConstruction (16).jpg',
]

const slug = (f) => f.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const manifest = []
for (const f of IMAGES) {
  const id = slug(f)
  const img = sharp(join(SRC, f)).rotate()
  const full = await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(OUT, `${id}.webp`))
  const thumb = await img.clone().resize({ width: 480, height: 360, fit: 'cover', withoutEnlargement: true }).webp({ quality: 66 }).toFile(join(OUT, `${id}.thumb.webp`))
  manifest.push({ id, w: full.width, h: full.height, tw: thumb.width, th: thumb.height, kb: Math.round((full.size + thumb.size) / 1024) })
  console.log(id, `${full.width}x${full.height}`, `${Math.round(full.size / 1024)} KB + thumb ${Math.round(thumb.size / 1024)} KB`)
}
writeFileSync(join(OUT, 'images.json'), JSON.stringify(manifest, null, 2) + '\n')
