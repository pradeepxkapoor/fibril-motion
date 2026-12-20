import { currentCounts } from './currents.js'
import { clamp } from './math.js'

/** Colors are ordered from the base of a thread to the brightest tip. */
export type Palette = readonly [string, string, string]
export const palettes = {
  ice: ['#516373', '#3ad9ed', '#93ffff'],
  nacre: ['#70568e', '#ffa979', '#fff9d5'],
  ultraviolet: ['#4f4688', '#8d80ff', '#fea7ff'],
  copper: ['#844332', '#ff6724', '#fff793'],
  kelp: ['#164747', '#29e3a3', '#e6ff91'],
  pearl: ['#696877', '#e1e4fb', '#ffffff'],
} as const satisfies Record<string, Palette>

export type PaletteName = keyof typeof palettes
export const pathCounts = {
  ...currentCounts,
  swell:7, burst:3, vortex:3, veil:5, halo:3, ribbon:3, still:0,
  knot:1, medusa:2, twist:2, shell:1, crown:2, aurora:3,
} as const
export type Pattern = keyof typeof pathCounts
export type Quality = 'draft' | 'balanced' | 'high' | 'ultra'

export interface Material {
  pattern: Pattern
  palette: PaletteName | Palette
  background: string | null
  /** Height multiplier. */
  amplitude: number
  /** Playback rate. */
  speed: number
  /** Spatial frequency of a pattern. */
  scale: number
  /** How much of the strand follows the crest. */
  tension: number
  /** Lateral travel of the knot relative to its bed. */
  sweep: number
  /** Separation and disorder within each bundle. */
  fray: number
  /** Amount of small-scale variation in the wave. */
  turbulence: number
  /** Weight of the underlying scalloped web and of the raised crests. */
  web: number
  crest: number
  /** Filament brightness. */
  silk: number
  /** Tip intensity. */
  glint: number
  /** Concentrate highlights into small droplets along the filament tips. */
  beading: number
  /** How much a moving current carries the surrounding web with it. */
  coupling: number
  /** Directional light transmitted through the far side of a filament wall. */
  backlight: number
  /** Lens bloom strength. */
  bloom: number
  /** Depth of field strength. */
  aperture: number
  /** Signed focus offset in world units, positive away from the camera. */
  focus: number
  /** Camera elevation and roll in degrees. */
  elevation: number
  roll: number
  /** Camera orbit around the vertical axis in degrees. */
  orbit: number
  zoom: number
  /** Camera movement strength. */
  drift: number
  /** World height aimed at by the camera. */
  target: number
  /** Damping of the elastic response. */
  damping: number
  /** Wave propagation speed on the elastic mesh. */
  propagation: number
  /** Relative number of knots along one axis. */
  density: number
  seed: number
  /** A continuous input for UI, externally driven animations and custom patterns. */
  value: number
}

export const defaults: Material = {
  pattern: 'swell', palette: 'ice', background: '#000000',
  amplitude: 1, speed: 1, scale: 1, tension: 0.55, sweep: 1, fray: 0.45, turbulence: 0.65,
  web: 1, crest: 1, silk: 1, glint: 1, beading: 0, coupling: 0, backlight: 0, bloom: 0.4, aperture: 1, focus: 0,
  elevation: 23, roll: 13, orbit: 0, zoom: 1, drift: 0.7, target: 0.245,
  damping: 3, propagation: 1.7, density: 1, seed: 42, value: 0.5,
}

const sculpture = {
  ...defaults, drift:0, web:0, target:.35, density:1.56,
  fray:.64, aperture:.66, glint:1.26, silk:1.25, bloom:.61,
}

const water = {
  ...defaults, density:.695, tension:.48, fray:.312, turbulence:.427, aperture:1.29,
  silk:1.48, glint:1.42, beading:.78, coupling:1, bloom:.43, elevation:21, roll:17,
  target:.286, drift:.18, zoom:1.125, focus:-.11,
  palette:['#606875','#30cbe2','#87faff'] as Palette,
}

export const presets = {
  tide: { ...defaults, scale:.93, fray:.68, aperture:1.17, elevation:21, turbulence:.88, speed:.88 },
  corona: { ...defaults, pattern: 'burst', elevation: 24, roll: 15, turbulence: .37, fray: .54, drift: .38, zoom: 1.025, density: .8, aperture:1.19 },
  spiral: { ...defaults, pattern: 'vortex', palette: 'ultraviolet', elevation: 57, sweep: 1.15, zoom: .83, roll: -20, speed: .73, web: .7, focus: -.11, aperture: .75, fray: .62 },
  satin: { ...defaults, pattern: 'veil', palette: 'nacre', elevation: 24, tension: .79, sweep: .87, speed: .62, roll: -18, web: .25, aperture: .88, fray: .26, turbulence:.2 },
  orbit: { ...defaults, pattern: 'halo', palette: 'kelp', elevation: 82, roll: 0, target: .16, aperture: .39, drift: 0, density: 1.1, web: .52, zoom:.76, fray:.37 },
  signal: { ...defaults, pattern: 'ribbon', palette: 'copper', elevation: 32, roll: 0, drift: 0, aperture: .48, density: 1.2, web:.64, fray:.87, bloom:.55 },
  knot: { ...sculpture, pattern:'knot', palette:'pearl', elevation:69, roll:26, zoom:.63, speed:.71 },
  medusa: { ...sculpture, pattern:'medusa', palette:['#2e225d','#fe5785','#ffeab4'],
    elevation:21, roll:-14, target:.51, zoom:1.07, tension:.83, speed:.83 },
  twist: { ...sculpture, pattern:'twist', palette:'ice', elevation:38, roll:-23, zoom:1.09 },
  shell: { ...defaults, pattern:'shell', web:0, target:.35, density:1.34, speed:.62,
    palette:['#303284','#5177ff','#e2f9ff'], roll:-18, elevation:58, drift:.64,
    fray:.66, tension:.35, bloom:.84, glint:1.21, silk:1.39, aperture:.78, zoom:1.07 },
  crown: { ...sculpture, pattern:'crown', palette:['#422656','#fe6e3b','#fff5a0'],
    roll:-13, elevation:68, fray:.31, speed:.64, zoom:.77, glint:1.61 },
  aurora: { ...sculpture, pattern:'aurora', palette:['#6827be','#25d4bc','#beff8e'],
    elevation:8, roll:9, zoom:1.22, target:.53, speed:.56, fray:.86,
    tension:.66, silk:2.1, aperture:.84, glint:.96, bloom:.92 },
  undertow: { ...water, pattern:'undertow' },
  surge: { ...water, pattern:'surge', speed:.71, drift:.43, aperture:1.21, fray:.48, zoom:1.16 },
  breaker: { ...water, pattern:'breaker', speed:.86, zoom:1.21, target:.325, drift:.38,
    palette:['#5d556f','#ed839f','#ffe6c1'] },
  spring: { ...water, pattern:'spring', speed:.75, roll:19, elevation:23, zoom:1.03,
    target:.235, density:.735, fray:.247, glint:1.35, silk:1.26, beading:.89,
    turbulence:.47, aperture:1.11, coupling:0 },
  gyre: { ...water, pattern:'gyre', speed:.59, drift:.67, elevation:54, roll:12, zoom:.91,
    fray:.71, aperture:.77, beading:.64, palette:['#362d66','#7779fb','#fed0ff'] },
  rain: { ...water, pattern:'rain', speed:.69, zoom:.76, target:.14, aperture:.57, elevation:49,
    roll:-13, glint:1.22, silk:1.28, density:1.08, fray:.57, palette:['#344d58','#2acead','#d3ffbf'] },
} as const satisfies Record<string, Material>
export type Preset = keyof typeof presets

export type Parameters = Partial<Material> & { preset?: Preset }

const limits: Record<Exclude<keyof Material, 'pattern' | 'palette' | 'background'>, [number, number]> = {
  amplitude: [0, 2.5], speed: [0, 4], scale: [.25, 4], tension: [0, 1], sweep: [-2, 2],
  fray: [0, 2], turbulence: [0, 2], web: [0, 3], crest: [0, 3], silk: [0, 4], glint: [0, 4], beading:[0, 1], coupling:[0, 1], backlight:[0, 1], bloom: [0, 3],
  aperture: [0, 3], focus: [-3, 3], elevation: [5, 90], roll: [-360, 360],
  orbit: [-360, 360], zoom: [.5, 4], drift: [0, 2], target: [-1, 2], damping: [.1, 16],
  propagation: [.05, 4], density: [.4, 2], seed: [-2147483648, 2147483647], value: [0, 1],
}

export function rgb(hex: string): [number, number, number] {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) throw new TypeError('Expected a #rrggbb color')
  const v = parseInt(hex.slice(1), 16)
  return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]
}

export function colors(name: Material['palette']): Palette {
  const p = typeof name === 'string' ? palettes[name] : name
  if (!Array.isArray(p) || p.length !== 3) throw new TypeError('Expected a palette name or three colors')
  return p as Palette
}

export function resolveMaterial(options: Parameters = {}, base: Material = defaults): Material {
  const { preset, ...patch } = options
  if (preset !== undefined && (typeof preset !== 'string' || !Object.prototype.hasOwnProperty.call(presets, preset))) throw new TypeError('Unknown preset')
  const m = { ...(preset ? presets[preset] : base) }
  for (const k of Object.keys(limits) as (keyof typeof limits)[]) {
    const v = patch[k]
    if (v !== undefined) {
      if (!Number.isFinite(v)) throw new TypeError('Expected a finite number for ' + k)
      m[k] = clamp(v, ...limits[k])
    }
  }
  m.seed = Math.trunc(m.seed)
  if (patch.pattern !== undefined) {
    if (typeof patch.pattern !== 'string' || !Object.prototype.hasOwnProperty.call(pathCounts,patch.pattern)) throw new TypeError('Unknown pattern')
    m.pattern = patch.pattern
  }
  if (patch.palette !== undefined) {
    const p = colors(patch.palette)
    p.forEach(rgb)
    m.palette = patch.palette
  }
  if (typeof m.palette !== 'string') m.palette = [...m.palette]
  if (patch.background !== undefined) {
    if (patch.background !== null) rgb(patch.background)
    m.background = patch.background
  }
  return m
}
