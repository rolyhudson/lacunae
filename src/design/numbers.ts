// Number style (decided 2026-12-22), part of the design system (1.3).
// SI / ISO 80000: numbers of five or more digits are grouped in threes by a thin gap, never a comma
// (a comma is a decimal mark in much of Europe and Latin America). Four digits and years stay ungrouped.
// The decimal mark is a point. In HTML the gap is CSS margin (see <Nums>), not a character, so screen
// readers and copy-paste see plain digits.

/** Plain digits, no grouping. maxFrac: most decimals to show. */
export const fmtNum = (n: number, maxFrac = 0) => n.toLocaleString('en-GB', { useGrouping: false, maximumFractionDigits: maxFrac })

/** Integer runs of five or more digits that are not part of a decimal fraction. */
export const LONG_RUN = /(?<![\d.])\d{5,}/g

/** Split a digit run into groups of three from the right: "60015" -> ["60", "015"]. */
export function groupsOf3(run: string): string[] {
  const head = run.length % 3 || 3
  const out = [run.slice(0, head)]
  for (let i = head; i < run.length; i += 3) out.push(run.slice(i, i + 3))
  return out
}

/** For canvas text (hidden from screen readers): group with a thin space character. */
export const canvasNums = (s: string) => s.replace(LONG_RUN, (r) => groupsOf3(r).join('\u2009'))

/** A size in metres as the site writes it: cm below 1 m, m up to 1 km, then km. */
export const fmtSize = (m: number) =>
  m >= 1000 ? `${fmtNum(m / 1000, m >= 10000 ? 0 : 1)} km` : m >= 1 ? `${Math.round(m)} m` : `${Math.round(m * 100)} cm`
