// 3.7: copies the two geometry files the home zoom draws at true scale (bowl vertices, SG50 step 4 linework)
// from the sketch data (made by scripts/sketch-data.mjs, committed) into public/data/zoom/.
//   npm run zoom:data
import { copyFileSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const from = join(root, 'sketches', 'plausible', 'public', 'data')
const to = join(root, 'public', 'data', 'zoom')
mkdirSync(to, { recursive: true })
for (const [src, dst] of [['bowl/bowl.pos.bin', 'bowl.pos.bin'], ['sg50/step-04.pos.bin', 'sg50-step-04.pos.bin']]) {
  copyFileSync(join(from, src), join(to, dst))
  console.log(`zoom:data ${dst} ${Math.round(statSync(join(to, dst)).size / 1024)} kB`)
}
