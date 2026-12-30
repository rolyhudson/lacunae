// Scale bands (decided 2026-12-22). A project's band is derived from its size, never stored, so a project
// can move band without its URL changing (docs/design/ia.md). Copied from the sketches' projects.ts, which
// stays until the sketches retire.
export type BandId = 'component' | 'room' | 'building' | 'site' | 'territory'

export interface Band {
  id: BandId
  name: string
  range: string
  line: string
}

/** Lower bound of each band in metres. The one source for band thresholds. */
export const BAND_FROM = { component: 0, room: 4, building: 30, site: 500, territory: 10_000 } as const

export const BANDS: Band[] = [
  { id: 'component', name: 'Component', range: 'under 4 m', line: 'A panel, a tile, a joint.' },
  { id: 'room', name: 'Room', range: '4 to 30 m', line: 'A column, a shade, a house.' },
  { id: 'building', name: 'Building', range: '30 to 500 m', line: 'Stadiums, domes, towers, pavilions.' },
  { id: 'site', name: 'Site', range: '500 m to 10 km', line: 'A circuit, a hillside, a masterplan.' },
  { id: 'territory', name: 'Territory', range: 'over 10 km', line: 'A country\u2019s climate.' },
]

export const bandOf = (sizeM: number): BandId =>
  sizeM < BAND_FROM.room ? 'component' : sizeM < BAND_FROM.building ? 'room' : sizeM < BAND_FROM.site ? 'building' : sizeM < BAND_FROM.territory ? 'site' : 'territory'
