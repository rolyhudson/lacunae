// Largest plan dimension per project, in metres. Two are measured from the converted models;
// the rest are PROPOSALS for review (order of magnitude is what matters for the zoom).
// Titles must match sketches/plausible/src/projects.ts.

import { fmtNum } from '../../plausible/src/numbers'

export type SizeBasis = 'model' | 'proposal'

export const SIZES: Record<string, { m: number; basis: SizeBasis }> = {
  'Folded sheet-metal facades (SQ_85)': { m: 1.2, basis: 'proposal' },
  'SmartGeometry ceramics': { m: 0.3, basis: 'proposal' },
  'Free labs 1 to 3': { m: 1, basis: 'proposal' },
  'Samson photographs': { m: 0.5, basis: 'proposal' },
  'Home office optimisation': { m: 4, basis: 'proposal' },
  'Miami Shade': { m: 6, basis: 'proposal' },
  'Chicago Kiosk': { m: 4.5, basis: 'proposal' },
  'Hotel Columns': { m: 12, basis: 'proposal' },
  REschool: { m: 80, basis: 'proposal' },
  TORO: { m: 250, basis: 'proposal' },
  'Forest Green Rovers Stadium': { m: 200, basis: 'proposal' },
  SG50: { m: 61, basis: 'model' },
  'Daegu Library': { m: 90, basis: 'proposal' },
  SeatView: { m: 250, basis: 'proposal' },
  'Seating Bowl Generator': { m: 229, basis: 'model' },
  'Singapore Domes': { m: 200, basis: 'proposal' },
  'Stadium seating design tool': { m: 250, basis: 'proposal' },
  'Towers: Blackfriars, Gazprom, Moscow': { m: 300, basis: 'proposal' },
  'Lansdowne Road Stadium': { m: 230, basis: 'proposal' },
  'Lost City': { m: 2000, basis: 'proposal' },
  'Distributed BIM dashboard': { m: 800, basis: 'proposal' },
  'Racetrack design tool': { m: 3000, basis: 'proposal' },
  'Clima-Colombia': { m: 1_800_000, basis: 'proposal' },
  'Climate classification': { m: 1_800_000, basis: 'proposal' },
  'Colombia climate data processing': { m: 1_800_000, basis: 'proposal' },
}

export const fmtSize = (m: number) =>
  m >= 1000 ? `${fmtNum(m / 1000, m >= 10000 ? 0 : 1)} km` : m >= 1 ? `${Math.round(m)} m` : `${Math.round(m * 100)} cm`
