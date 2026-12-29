// Runs the legacy .txt parser over every project folder and prints a report.
// Read-only: never writes to LACUNAE_SRC. Usage:
//   LACUNAE_SRC=<archive> node scripts/parse-check.mjs [--json] [folder ...]
// Files are OneDrive placeholders: the first read is slow, so folders are read one at a time.
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { parseProjectTxt } from './lib/parse-project-txt.mjs'

const src = process.env.LACUNAE_SRC
if (!src) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const args = process.argv.slice(2)
const asJson = args.includes('--json')
const only = args.filter((a) => !a.startsWith('--'))

const exists = (p) => stat(p).then(() => true, () => false)

const folders = only.length
  ? only
  : (await readdir(src, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name)

const results = []
for (const name of folders.sort()) {
  const file = join(src, name, `${name}.txt`)
  if (!(await exists(file))) continue // not a project folder (downloads, results, VP, ...)
  const { data, warnings } = parseProjectTxt(await readFile(file))
  results.push({ name, data, warnings })
}

if (asJson) {
  console.log(JSON.stringify(results, null, 2))
} else {
  let withWarnings = 0
  for (const { name, data, warnings } of results) {
    const d = data.date ? `${data.date.year}${data.date.month ? '-' + String(data.date.month).padStart(2, '0') : ''}` : '----'
    console.log(
      `${name.padEnd(34)} ${d.padEnd(8)} tags ${String(data.tags.length).padStart(2)}  desc ${String(data.description.length).padStart(2)}  3d ${data.threeD.length}  vid ${data.videos.length}  links ${data.links.length}  dl ${data.downloads.length}`,
    )
    for (const w of warnings) console.log(`    ! ${w}`)
    if (warnings.length) withWarnings++
  }
  console.log(`\n${results.length} project files parsed, ${withWarnings} with warnings`)
}
