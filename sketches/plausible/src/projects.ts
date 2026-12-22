// Sketch-only project list. Scale bands and consequence markers are PROPOSALS for review,
// hand-authored from the legacy metadata; the real pipeline (Phase 2) replaces this.

export type BandId = 'component' | 'room' | 'building' | 'site' | 'territory'

export interface Band {
  id: BandId
  name: string
  range: string
  line: string
}

/** Lower bound of each band in metres (decided 2026-12-22). The one source for band thresholds. */
export const BAND_FROM = { component: 0, room: 4, building: 30, site: 500, territory: 10_000 } as const

export const BANDS: Band[] = [
  { id: 'component', name: 'Component', range: 'under 4 m', line: 'A panel, a tile, a joint.' },
  { id: 'room', name: 'Room', range: '4 to 30 m', line: 'A column, a shade, a house.' },
  { id: 'building', name: 'Building', range: '30 to 500 m', line: 'Stadiums, domes, towers, pavilions.' },
  { id: 'site', name: 'Site', range: '500 m to 10 km', line: 'A circuit, a hillside, a masterplan.' },
  { id: 'territory', name: 'Territory', range: 'over 10 km', line: 'A country\u2019s climate.' },
]

// shown: consequence on screen in this sketch. data: consequence data exists in the archive. object: object only.
export type Consequence = 'shown' | 'data' | 'object'

export interface Project {
  title: string
  year: number
  place: string
  band: BandId
  consequence: Consequence
  /** hash route, only for projects built in this sketch */
  route?: string
  note?: string
}

export const PROJECTS: Project[] = [
  // Component
  { title: 'Folded sheet-metal facades (SQ_85)', year: 2017, place: 'Bogot\u00e1', band: 'component', consequence: 'object' },
  { title: 'SmartGeometry ceramics', year: 2012, place: 'Troy, USA', band: 'component', consequence: 'object' },
  { title: 'Free labs 1 and 2', year: 2010, place: 'Halifax', band: 'component', consequence: 'object' },
  { title: 'Free lab 3', year: 2010, place: 'Halifax', band: 'room', consequence: 'object' },
  { title: 'Samson photographs', year: 2016, place: 'Canada', band: 'component', consequence: 'object' },
  // Room
  { title: 'Home office optimisation', year: 2019, place: 'Nova Scotia', band: 'room', consequence: 'data', note: 'daylight at four times of day' },
  { title: 'Miami Shade', year: 2016, place: 'Bogot\u00e1 + Maine', band: 'site', consequence: 'object' },
  { title: 'Chicago Kiosk', year: 2015, place: 'Chicago', band: 'room', consequence: 'object' },
  { title: 'Hotel Columns', year: 2014, place: 'Singapore', band: 'room', consequence: 'object' },
  // Building
  { title: 'REschool', year: 2019, place: 'Botswana', band: 'building', consequence: 'object' },
  { title: 'TORO', year: 2017, place: 'Plugin', band: 'site', consequence: 'data', note: 'view quality' },
  { title: 'Forest Green Rovers Stadium', year: 2016, place: 'Stroud', band: 'building', consequence: 'object' },
  { title: 'SG50', year: 2015, place: 'Singapore', band: 'building', consequence: 'shown', route: '#/sg50', note: 'ten dated steps, 4 May to 18 June 2015' },
  { title: 'Daegu Library', year: 2014, place: 'Daegu', band: 'building', consequence: 'object' },
  { title: 'SeatView', year: 2014, place: 'Rhino plugin', band: 'building', consequence: 'data', note: 'view quality' },
  { title: 'Seating Bowl Generator', year: 2012, place: 'Online + plugins', band: 'building', consequence: 'shown', route: '#/bowl', note: '60015 analysed faces' },
  { title: 'Singapore Domes', year: 2008, place: 'Singapore', band: 'site', consequence: 'object' },
  { title: 'Stadium seating design tool', year: 2007, place: 'London', band: 'site', consequence: 'object' },
  { title: 'Towers: Blackfriars, Gazprom, Moscow', year: 2007, place: 'London, St Petersburg, Moscow', band: 'building', consequence: 'object' },
  { title: 'Lansdowne Road Stadium', year: 2006, place: 'Dublin', band: 'building', consequence: 'object' },
  // Site
  { title: 'Lost City', year: 2018, place: 'Sierra Nevada, Colombia', band: 'site', consequence: 'data', note: 'viewshed analysis' },
  { title: 'Distributed BIM dashboard', year: 2018, place: 'Tunbridge Wells', band: 'site', consequence: 'object' },
  { title: 'Racetrack design tool', year: 2009, place: 'Silverstone', band: 'site', consequence: 'object' },
  // Territory
  { title: 'Clima-Colombia', year: 2018, place: 'Colombia', band: 'territory', consequence: 'data', note: 'climate data, own repo' },
  { title: 'Climate classification', year: 2018, place: 'Colombia', band: 'territory', consequence: 'data', note: 'clustering, own repo' },
  { title: 'Colombia climate data processing', year: 2018, place: 'Colombia', band: 'territory', consequence: 'data', note: 'weather-station data' },
]
