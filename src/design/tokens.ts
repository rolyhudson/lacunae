// Runtime bridge from tokens.css to canvas and three.js, which cannot read CSS variables themselves.
// tokens.css stays the one source of values; this only reads it, and re-reads when the colour scheme flips.
import { useSyncExternalStore } from 'react'

export const COLOUR_TOKENS = ['paper', 'ink', 'ink-soft', 'grey', 'rule', 'wash', 'ghost', 'faint', 'hot', 'on-hot', 'plate'] as const
export type ColourToken = (typeof COLOUR_TOKENS)[number]
export type Palette = Record<ColourToken, string>

/** Current value of one CSS custom property on :root, e.g. token('ink'). */
export const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()

const DARK = '(prefers-color-scheme: dark)'
let cached: { dark: boolean; palette: Palette } | null = null

function read(): Palette {
  const dark = window.matchMedia(DARK).matches
  if (!cached || cached.dark !== dark) {
    const palette = Object.fromEntries(COLOUR_TOKENS.map((k) => [k, token(k)])) as Palette
    cached = { dark, palette }
  }
  return cached.palette
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(DARK)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/** The colour tokens as plain strings; components re-render when light/dark changes. */
// On the server (prerender) there is no page to read: empty strings. Nothing draws before hydration, and
// canvas code should skip a draw while a colour is empty.
const SERVER: Palette = Object.fromEntries(COLOUR_TOKENS.map((k) => [k, ''])) as Palette

export function usePalette(): Palette {
  return useSyncExternalStore(subscribe, read, () => SERVER)
}
