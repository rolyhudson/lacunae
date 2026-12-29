// Parser for the legacy per-project description files (`<Project>/<Project>.txt`).
//
// The format is a list of upper-case section headers, each followed by its value on
// the next line(s). It drifted over the years: CRLF vs LF, a leading blank line,
// optional sections, an `endDescrip` terminator that only some files use, values
// written as pseudo-JSON with single quotes and trailing commas, dates as YYYYMM,
// YYYY or typos. This parser never throws on drift: it returns what it could read
// plus a `warnings` list so the pipeline (2.2) can decide what to do.
//
// Pure: takes the file text (or bytes), returns data. No file system access here.

export const SECTIONS = [
  'KEYWORDS',
  'SHORTDESCRIPTION',
  'DESCRIPTION',
  'IFRAMEDESCRIPTION',
  '3D',
  'VIDEOS',
  'LINKS',
  'DATE',
  'PLACE',
  'DOWNLOADMETA',
  'MAINIMGOVERRIDE',
]
const SECTION_SET = new Set(SECTIONS)
const END_MARKERS = new Set(['end', 'endDescrip'])

/** Decode bytes: UTF-8 first; if that produces U+FFFD, the file is a legacy Windows-1252 file. */
export function decodeText(bytes) {
  if (typeof bytes === 'string') return bytes.replace(/^\uFEFF/, '')
  let text = new TextDecoder('utf-8').decode(bytes)
  if (text.includes('\uFFFD')) text = new TextDecoder('windows-1252').decode(bytes)
  return text.replace(/^\uFEFF/, '')
}

const splitList = (value) =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/** `{ 'links':[{'name': 'A','link':'http://a'}, ... ] }` -> [{ name, url }]. Tolerates either quote style and trailing commas. */
function parseNamedPairs(value, nameKey, valueKey, outKey, warn, section) {
  const re = new RegExp(
    String.raw`\{\s*(['"])${nameKey}\1\s*:\s*(['"])(.*?)\2\s*,\s*(['"])${valueKey}\4\s*:\s*(['"])(.*?)\5\s*\}`,
    'g',
  )
  const out = []
  for (const m of value.matchAll(re)) out.push({ name: m[3].trim(), [outKey]: m[6].trim() })
  const expected = (value.match(new RegExp(String.raw`(['"])${nameKey}\1\s*:`, 'g')) ?? []).length
  if (out.length !== expected) warn(`${section}: read ${out.length} of ${expected} entries`)
  return out
}

/** YYYYMM -> { year, month }; YYYY -> { year, month: null }; anything else -> null + warning. */
function parseDate(value, warn) {
  const v = value.trim()
  let m = /^(\d{4})(\d{2})$/.exec(v)
  if (m) {
    const month = Number(m[2])
    if (month >= 1 && month <= 12) return { year: Number(m[1]), month }
    warn(`DATE: month out of range in "${v}"`)
    return { year: Number(m[1]), month: null }
  }
  m = /^(\d{4})$/.exec(v)
  if (m) return { year: Number(m[1]), month: null }
  warn(`DATE: cannot read "${v}"`)
  return null
}

/**
 * @param {string | Uint8Array} input file contents
 * @returns {{ data: object, warnings: string[] }}
 */
export function parseProjectTxt(input) {
  const warnings = []
  const warn = (msg) => warnings.push(msg)
  const lines = decodeText(input).split(/\r\n|\r|\n/)

  // Split into sections: a line that exactly matches a header starts one.
  const raw = {}
  let current = null
  for (const line of lines) {
    const trimmed = line.trim()
    if (SECTION_SET.has(trimmed)) {
      current = trimmed
      if (current in raw) warn(`${current}: section appears twice, contents joined`)
      raw[current] ??= []
      continue
    }
    if (END_MARKERS.has(trimmed)) {
      current = null // `end` closes the file; `endDescrip` closes the description
      continue
    }
    if (current) raw[current].push(line)
  }

  const text = (key) => (raw[key] ?? []).map((l) => l.trim()).filter(Boolean)
  const single = (key) => text(key).join(' ') || null

  const data = {
    tags: [],
    shortDescription: null,
    description: [],
    iframeDescription: null,
    threeD: [],
    videos: [],
    links: [],
    date: null,
    place: null,
    downloads: [],
    mainImage: null,
  }

  data.tags = splitList(single('KEYWORDS') ?? '').map((t) => t.toLowerCase())
  data.shortDescription = single('SHORTDESCRIPTION')
  data.description = text('DESCRIPTION') // one entry per paragraph/line, blanks dropped
  data.iframeDescription = single('IFRAMEDESCRIPTION')
  data.threeD = splitList(single('3D') ?? '')
  data.videos = splitList(single('VIDEOS') ?? '')
  const place = single('PLACE')
  data.place = place && !/^(none|n\/a|-)$/i.test(place) ? place : null // legacy files write "none" for no place
  data.mainImage = single('MAINIMGOVERRIDE')

  const links = single('LINKS')
  if (links) data.links = parseNamedPairs(links, 'name', 'link', 'url', warn, 'LINKS')
  const dl = single('DOWNLOADMETA')
  if (dl) data.downloads = parseNamedPairs(dl, 'name', 'file', 'file', warn, 'DOWNLOADMETA')

  const date = single('DATE')
  if (date) data.date = parseDate(date, warn)
  else warn('DATE: missing')

  if (data.description.length === 0) warn('DESCRIPTION: empty')
  if (!('DESCRIPTION' in raw)) warn('DESCRIPTION: section missing')
  if (data.tags.length === 0) warn('KEYWORDS: none')

  return { data, warnings }
}
