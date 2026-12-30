// 2.5b: what happens to each legacy link. Pure function, no client names: the per-host overrides
// (drops, credit-only) come from the gitignored content/link-fixes.json, the verdicts from the
// gitignored content/.link-audit.json (npm run links:audit).
//
//   fate: keep | rewrite | drop | credit | held
//   href: the link to show (null unless keep or rewrite)

const CLIMA_BASE = 'https://rolyhudson.github.io/climaColombiaOrg/'
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase() } catch { return '' } }
const hostMatches = (url, list = []) => list.some((h) => { const x = hostOf(url); return x === h || x.endsWith('.' + h) })
const isRoot = (u) => { try { return new URL(u).pathname.replace(/\/+$/, '') === '' } catch { return false } }

export function linkFate(link, audit, fixes = {}) {
  const raw = (link.url ?? '').trim()
  const out = (fate, href = null, why = '') => ({ fate, href, why })
  if (!raw) return out('drop', null, 'no URL')

  // dead hosts: rewrite to the climate site, hold for a GitHub-hosted replacement (F1, F2), or drop
  if (link.deadHost) {
    if (/clima-colombia\.org/i.test(raw)) return out('rewrite', CLIMA_BASE, 'clima-colombia.org -> github.io')
    const m = /lacunae\.io\/Clima-Colombia\/climaColombiaOrg\/(.*)$/i.exec(raw)
    if (m) return out('rewrite', CLIMA_BASE + m[1].replace(/index\.html?$/i, ''), 'lacunae.io climate site -> github.io')
    if (/lacunae\.io\/geovis/i.test(raw)) return out('held', null, 'F1 climate results viewer')
    if (/lacunae\.io\/Seating Bowl/i.test(raw)) return out('held', null, 'F2 bowl modeller')
    return out('drop', null, 'dead host with no replacement')
  }

  const url = audit?.target ?? raw
  if (!audit) return out('keep', /^https?:/i.test(raw) ? raw : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(raw) ? 'https://' + raw : raw, 'no audit verdict')
  const href = audit.v === 'redirected' ? audit.final : url
  if (hostMatches(href, fixes.creditOnlyHosts) || hostMatches(url, fixes.creditOnlyHosts)) return out('credit', null, 'credit by name, no link')
  if (hostMatches(href, fixes.dropHosts) || hostMatches(url, fixes.dropHosts)) return out('drop', null, 'host on the drop list')

  switch (audit.v) {
    case 'empty': case 'broken': case 'unreachable': return out('drop', null, audit.v)
    case 'redirected':
      // a deep link that now lands on a site root has lost its page: cannot be located, so drop
      return !isRoot(url) && isRoot(audit.final) ? out('drop', null, 'deep link now lands on a site root') : out('rewrite', audit.final, 'redirected')
    case 'local': return out('keep', raw, 'legacy viewer page')
    default: return out(audit.kind === 'noscheme' ? 'rewrite' : 'keep', url, audit.kind === 'noscheme' ? 'added https://' : audit.v)
  }
}
