// Largest dimension per project (plan, or height for towers), in metres (order of magnitude is what matters for the zoom).
// Basis: 'model' = measured from the converted model (shown as "measured");
// 'estimate' = Roly's figure from memory, reviewed 2026-12-22; 'proposal' = unreviewed guess. Both show as "≈".
// Titles must match sketches/plausible/src/projects.ts.

import { fmtNum } from '../../../src/design/numbers'

export type SizeBasis = 'model' | 'estimate' | 'proposal'

export const SIZES: Record<string, { m: number; basis: SizeBasis }> = {
  'Folded sheet-metal facades (SQ_85)': { m: 2.2, basis: 'estimate' },
  'SmartGeometry ceramics': { m: 0.3, basis: 'estimate' },
  'Free labs 1 and 2': { m: 1, basis: 'estimate' },
  'Free lab 3': { m: 5, basis: 'estimate' },
  'Photo sculptures': { m: 0.5, basis: 'estimate' },
  'Home office optimisation': { m: 4, basis: 'estimate' },
  'Miami Shade': { m: 600, basis: 'estimate' },
  'Chicago Kiosk': { m: 4.5, basis: 'estimate' },
  'Hotel Columns': { m: 12, basis: 'estimate' },
  REschool: { m: 80, basis: 'estimate' },
  TORO: { m: 500, basis: 'estimate' },
  'Forest Green Rovers Stadium': { m: 450, basis: 'estimate' },
  SG50: { m: 61, basis: 'model' },
  'Daegu Library': { m: 190, basis: 'estimate' },
  SeatView: { m: 450, basis: 'estimate' },
  'Seating Bowl Generator': { m: 229, basis: 'model' },
  'Singapore Domes': { m: 2000, basis: 'estimate' },
  'Stadium seating design tool': { m: 650, basis: 'estimate' },
  'Towers: Blackfriars, Gazprom, Moscow': { m: 200, basis: 'estimate' }, // height: ~50 floors at 4 m,
  'Lansdowne Road Stadium': { m: 211, basis: 'model' }, // façade model, 211 x 190 m in plan (1.6, Roly 2026-12-23)
  'Lost City': { m: 2000, basis: 'estimate' },
  'Distributed BIM dashboard': { m: 800, basis: 'estimate' },
  'Racetrack design tool': { m: 3000, basis: 'estimate' },
  'Clima-Colombia': { m: 1_800_000, basis: 'estimate' },
  'Climate classification': { m: 1_800_000, basis: 'estimate' },
  'Colombia climate data processing': { m: 1_800_000, basis: 'estimate' },
}

export const fmtSize = (m: number) =>
  m >= 1000 ? `${fmtNum(m / 1000, m >= 10000 ? 0 : 1)} km` : m >= 1 ? `${Math.round(m)} m` : `${Math.round(m * 100)} cm`
