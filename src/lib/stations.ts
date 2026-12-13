export type StationId = 'home' | 'tech' | 'branding' | 'side-quests' | 'dead-air'

export interface Station { id: StationId; label: string; freq: number; path: string; short: string }

export const DIAL_MIN = 88
export const DIAL_MAX = 108

export const STATIONS: Station[] = [
  { id: 'home', label: 'Sruthi FM', short: 'Home', freq: 88.4, path: '/' },
  { id: 'tech', label: '01 Tech', short: 'Tech', freq: 91.2, path: '/tech' },
  { id: 'branding', label: '02 Branding', short: 'Branding', freq: 96.4, path: '/branding' },
  { id: 'side-quests', label: 'Side quests', short: 'Side quests', freq: 101.7, path: '/side-quests' },
  { id: 'dead-air', label: 'Dead Air', short: 'Dead Air', freq: 106.9, path: '/side-quests/dead-air' },
]

export const stationById = (id: StationId) => STATIONS.find((s) => s.id === id)!
export const freqToPct = (f: number) => ((f - DIAL_MIN) / (DIAL_MAX - DIAL_MIN)) * 100

export function nearestStation(freq: number): Station {
  return STATIONS.reduce((a, b) => (Math.abs(b.freq - freq) < Math.abs(a.freq - freq) ? b : a))
}

export function stationForPath(path: string): Station {
  if (path.startsWith('/side-quests/dead-air')) return stationById('dead-air')
  const hit = STATIONS.filter((s) => s.path !== '/').find((s) => path.startsWith(s.path))
  return hit ?? stationById('home')
}
