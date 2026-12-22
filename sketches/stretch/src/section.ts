// Port of the legacy Seating Bowl Generator section logic (bowlFns.js: baseSection,
// setEyePoints, sectionSurfPoints), 2012. Same recursion, same defaults; the super-riser
// (wheelchair platform) branch is left out of this sketch.
//
// Coordinates are a 2D section in metres: x = horizontal distance from the focal point
// (the near touchline), z = height above it. Each row's eye clears the sightline over the
// eye in front by C:  z[n] = z[n-1] + C + d * (z[n-1] + C) / x[n-1].

export interface Pt { x: number; z: number }

export interface Params {
  C: number // sightline clearance, m (legacy default 0.09)
  rowWidth: number // row depth d, m (legacy default 0.8)
  rows: number // rows per tier
  tiers: number // 1 to 3
  boundDist: number // front row setback from the touchline, m (legacy sideBound 5)
}

// Legacy generator constants (bowlMaster.html genParams).
export const EYE_HEIGHT = 1.2 // eye above tread
export const EYE_OFFSET = 0.15 // eye forward of the riser
export const FIRST_EYE_Z = 1.2 // tier 1 front-row eye above the focal point (legacy randomised 0 to 3)
// Upper tiers: legacy per-tier startX / startZ, relative to the end of the tier below.
// Fixed here so only the decisions under test move: -3 m overhang, +4 m concourse.
export const TIER_OFFSET = { x: -3, z: 4 }
// Pitch from the generator defaults (playWidth 60, playLength 100).
export const PITCH = { width: 60, length: 100 }
export const SEAT_WIDTH = 0.5

export const DEFAULTS: Params = { C: 0.09, rowWidth: 0.8, rows: 25, tiers: 2, boundDist: 5 }

function eyePoints(startX: number, startZ: number, C: number, n: number, d: number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    if (i === 0) out.push({ x: startX, z: startZ })
    else {
      const p = out[i - 1]
      out.push({ x: p.x + d, z: p.z + C + d * ((p.z + C) / p.x) })
    }
  }
  return out
}

function surfPoints(eyes: Pt[], d: number): Pt[] {
  const out: Pt[] = []
  for (const e of eyes) {
    const z = e.z - EYE_HEIGHT
    out.push({ x: e.x - d + EYE_OFFSET, z }, { x: e.x + EYE_OFFSET, z })
  }
  return out
}

export interface Tier { eyes: Pt[]; surf: Pt[] }

export function section(p: Params): Tier[] {
  const tiers: Tier[] = []
  let lastX = 0
  let lastZ = 0
  for (let t = 0; t < p.tiers; t++) {
    const sx = t === 0 ? p.boundDist + p.rowWidth - EYE_OFFSET : TIER_OFFSET.x
    const sz = t === 0 ? FIRST_EYE_Z : TIER_OFFSET.z
    const eyes = eyePoints(sx + lastX, sz + lastZ, p.C, p.rows, p.rowWidth)
    const surf = surfPoints(eyes, p.rowWidth)
    tiers.push({ eyes, surf })
    lastX = surf[surf.length - 1].x
    lastZ = surf[surf.length - 1].z
  }
  return tiers
}

export interface Outcome {
  seats: number // per 100 m of straight stand
  backEyeZ: number // m above the focal point
  maxRake: number // degrees, steepest row-to-row gradient
  farCorner: number // back-row eye to far corner flag, m (section at the halfway line)
  depth: number // horizontal depth of the stand, m
}

export function outcome(p: Params, tiers: Tier[]): Outcome {
  let maxRake = 0
  for (const t of tiers)
    for (let i = 1; i < t.eyes.length; i++) {
      const a = t.eyes[i - 1]
      const b = t.eyes[i]
      maxRake = Math.max(maxRake, (Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI)
    }
  const back = tiers[tiers.length - 1].eyes.at(-1)!
  const last = tiers[tiers.length - 1].surf.at(-1)!
  return {
    seats: Math.round((p.rows * p.tiers * 100) / SEAT_WIDTH),
    backEyeZ: back.z,
    maxRake,
    farCorner: Math.hypot(back.x + PITCH.width, PITCH.length / 2, back.z),
    depth: last.x - p.boundDist,
  }
}

// Commonly cited limits, used only as reference marks.
export const LIMITS = {
  rake: 34, // UK Guide to Safety at Sports Grounds: max gradient of seated areas
  farCorner: 190, // widely cited maximum viewing distance for football (150 m optimum)
}
