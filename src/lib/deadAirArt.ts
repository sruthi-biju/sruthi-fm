import { SIGNALS, WIDTH } from './deadAir'

export const ROWS = 24
export const ROOF = 19
export type Cell = { ch: string; c: string }
export const COL = { sky: '#2b2660', star: '#c9c1ff', violet: '#a08bf0', dim: '#5d54a8', teal: '#76ffe0', yellow: '#ffe795', coral: '#ff89bd', paper: '#fff3cb' }

function rand(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

/** Static rooftop scene drawn in characters. Original art, inspired by references/game.png. */
export function buildScene(): Cell[][] {
  const g: Cell[][] = Array.from({ length: ROWS }, () => Array.from({ length: WIDTH }, () => ({ ch: ' ', c: COL.sky })))
  const put = (x: number, y: number, ch: string, c: string) => {
    if (x >= 0 && x < WIDTH && y >= 0 && y < ROWS) g[y][x] = { ch, c }
  }
  const text = (x: number, y: number, s: string, c: string) => [...s].forEach((ch, i) => ch !== ' ' && put(x + i, y, ch, c))
  const r = rand(7)
  for (let i = 0; i < 70; i++) put(Math.floor(r() * WIDTH), 1 + Math.floor(r() * 8), r() < 0.25 ? '+' : '.', COL.star)
  text(70, 2, '_.', COL.yellow); text(69, 3, '(  ', COL.yellow); text(70, 4, "'-", COL.yellow)
  text(8, 6, '.----.', COL.violet); text(5, 7, '.-(      )-.', COL.violet); text(4, 8, "'------------'", COL.dim)
  text(52, 7, '.-----.', COL.violet); text(49, 8, '.-(       )--.', COL.violet); text(48, 9, "'--------------'", COL.dim)
  // skyline (right)
  ;[[58, 12, 5], [64, 10, 4], [69, 13, 4], [74, 9, 5]].forEach(([x, top, w]) => {
    for (let y = top; y < ROOF - 1; y++) for (let i = 0; i < w; i++) put(x + i, y, i === 0 || i === w - 1 ? '|' : (y + i) % 3 === 0 ? ':' : ' ', i === 0 || i === w - 1 ? COL.dim : COL.yellow)
    text(x, top - 1, '_'.repeat(w), COL.dim)
  })
  // rooftop hut (left)
  for (let y = 12; y < ROOF; y++) { put(1, y, '|', COL.violet); put(11, y, '|', COL.violet) }
  text(1, 11, '.---------.', COL.violet)
  for (let y = 14; y < ROOF; y++) { put(4, y, '[', COL.violet); put(7, y, ']', COL.violet) }
  text(5, 13, '__', COL.violet); put(6, 16, 'o', COL.yellow)
  text(2, 9, '|=|=|', COL.dim); text(3, 8, 'TV', COL.dim); for (let y = 10; y < 11; y++) put(4, y, '|', COL.dim)
  // power line from hut to tower
  text(12, 10, '`--._', COL.dim); text(17, 11, '`---.._____..----', COL.dim)
  // AC unit and tank
  text(22, 16, '.----.', COL.teal); text(22, 17, '|(##)|', COL.teal); text(22, 18, "'----'", COL.teal)
  text(29, 15, '(===)', COL.violet); text(29, 16, '|   |', COL.violet); text(29, 17, '|   |', COL.violet); text(30, 18, '/ \\', COL.violet)
  // transmission tower (centre)
  const tx = 45
  text(tx - 3, 2, '((*))', COL.coral)
  for (let y = 3; y < ROOF; y++) {
    const k = Math.floor((y - 3) / 3)
    put(tx - k - 1, y, '/', COL.violet)
    put(tx + k + 1, y, '\\', COL.violet)
    for (let i = -k; i <= k; i++) put(tx + i, y, (y + i) % 2 ? 'x' : ' ', COL.dim)
  }
  text(tx - 4, 6, '-=', COL.violet); text(tx + 3, 6, '=-', COL.violet)
  // railing and dish (right)
  for (let x = 51; x < WIDTH; x++) put(x, ROOF - 2, x % 4 === 0 ? '+' : '-', COL.teal)
  for (let x = 51; x < WIDTH; x += 4) put(x, ROOF - 1, '|', COL.teal)
  text(73, 13, '\\__', COL.violet); text(73, 14, ' \\_)', COL.violet); text(74, 15, '/|', COL.violet)
  text(60, 16, '[ z ]', COL.yellow)
  // roof surface and facade
  for (let x = 0; x < WIDTH; x++) {
    put(x, ROOF, '=', COL.teal)
    for (let y = ROOF + 1; y < ROWS; y++) put(x, y, x % 9 === 0 ? '|' : (y + x) % 5 === 0 ? '#' : (y % 2 ? ' ' : '.'), x % 9 === 0 ? COL.dim : '#3a346f')
  }
  // signal masts
  SIGNALS.forEach((s) => {
    for (let y = 14; y < ROOF; y++) put(s, y, '|', COL.dim)
    put(s - 1, 18, '/', COL.dim)
    put(s + 1, 18, '\\', COL.dim)
  })
  return g
}
