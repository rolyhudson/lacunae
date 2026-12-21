// Pre-commit guard: blocks oversized files, forbidden file types and obvious secrets.
// Mirrors the hard rules in CLAUDE.md. Run via .githooks/pre-commit.
import { execSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'

const MAX_BYTES = 25 * 1024 * 1024
const FORBIDDEN = /(\.php|\.htaccess|error_log|\.exe|\.crdownload|\.epw|\.pem|\.key)$/i
const SECRET = /(password\s*=|passwd\s*=|api[_-]?key\s*[=:]|secret\s*[=:]|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i
const TEXT = /\.(js|ts|tsx|jsx|json|md|html|css|mjs|yml|yaml|txt|csv)$/i

const files = execSync('git diff --cached --name-only --diff-filter=ACM', { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)

const problems = []
for (const f of files) {
  if (FORBIDDEN.test(f)) problems.push(`${f}: forbidden file type`)
  let size = 0
  try { size = statSync(f).size } catch { continue }
  if (size > MAX_BYTES) problems.push(`${f}: ${(size / 1048576).toFixed(1)} MB exceeds 25 MB`)
  // Skip this guard and lockfiles; scan other small text files for secrets.
  if (TEXT.test(f) && size < 2 * 1048576 && f !== 'scripts/check-staged.mjs' && !f.endsWith('package-lock.json')) {
    if (SECRET.test(readFileSync(f, 'utf8'))) problems.push(`${f}: possible secret/credential`)
  }
}

if (problems.length) {
  console.error('Commit blocked by scripts/check-staged.mjs:\n  ' + problems.join('\n  '))
  process.exit(1)
}
