import { type CurrentModel, isCurrent } from './currents.js'
import { clamp, lerp, smooth, TAU } from './math.js'
import { pathCounts, type Material } from './settings.js'
import { sculptures } from './sculptures.js'
import type { Membrane } from './membrane.js'

export type Vec3 = [number, number, number]

/** One cubic filament from its foot to its luminous tip. */
export interface Filament {
  root: Vec3
  knee: Vec3
  neck: Vec3
  tip: Vec3
  intensity: number
  opacity: number
  spread: number
  /** Reflectance of the shaft, independent of the emissive tip. Defaults to 1. */
  shaft?: number
}

/** Assign the four controls of a cubic curve for every position u along a crest. */
export type Trace = (fiber: Filament, u: number, time: number, value: number, index: number) => void

export function point(p: Vec3, x: number, y: number, z: number) {
  p[0] = x
  p[1] = y
  p[2] = z
}

const { sin, cos, sqrt, max, abs } = Math

function corona(f: Filament, u: number, t: number, m: Material, index: number) {
  const a = u * TAU + .085 * sin(2.4*t)
  const x = cos(a), y = sin(a)
  const age = (t + .1) % 1.12 + (index - 1) * 1.12
  const r = max(.003, 1.91 * age)
  const flare = smooth(.04, .30, age)
  const rise = smooth(-.115, .047, age)
  const wave = .133 * sin(4*a + 3.34*t) + .068 * sin(8*a-5.53*t) + .033 * sin(13*a + 5.3*t)
  const wobble = m.turbulence * (wave + .013 * sin(25*a + t * 7.3))
  const R = max(.018, r + wobble)
  const h = (.645 - .29 * smooth(.17, .91, age)) * rise
  const tip = h * (1 + wobble * 1.2)
  const foot = max(.067,R + lerp(.61, -.56, smooth(.06, .41, age)))
  const neck = max(.01, R - .18 * flare)
  const lip = R + (-.044 + .32 * flare)
  const spin = sin(5*a + t*3.2) * m.turbulence * .05
  point(f.root, x * foot, y * foot, -.012)
  point(f.knee, x * neck - y*spin, y * neck + x*spin, .038)
  point(f.neck, x * neck - y * spin, y * neck + x * spin, tip * (.96 + wave * .2))
  point(f.tip, x * lip, y * lip, tip)
  f.intensity = .50 + .52 * flare + wobble
  f.opacity = rise * smooth(1.26, .73, age)
  f.spread = 1.
}

function swell(f: Filament, u: number, t: number, m: Material, index: number) {
  const i = index - 3
  const x = (u - .5) * 6.8
  const phase = t * .77
  const y0 = i * 1.17 + ((phase + .585) % 1.17 - .585)
  const a = 2.69 * x + t * 2.37 + 1.93 * y0 - t * 1.66
  const b = 4.23 * x - t * 1.74 - 2.55 * y0
  const n = sin(12*x + t*4.12 + y0) * cos(7*x + y0 - t*3.78)
  const y = y0 + .42 * sin(a) + .18 * cos(b) + .062 * m.turbulence * n
  const dx = -.56 * cos(a) + .19 * sin(b)
  const p = .5 + .5 * cos(3.45*x + .48*a + t*2.74 + 3.48*y0)
  const lip = .09 + .26 * sin(2.21 * x - 1.93 * t + y0)
  const drift = .31 * sin(3.71*x + 1.8*t - y0)
  const fold = .5 + .5 * cos(1.64 * x + t * 2.3 - 2.61 * y0)
  const h = .19 + .43 * p + .14 * sin(b) + .058 * fold + m.turbulence * (.14 * n + .042 * cos(32*x - 6*t + y0))
  point(f.root, x - .86 * dx + drift * .45, y - .67 - .7 * fold, .014)
  point(f.knee, x - .21 * dx + drift, y - .21 + fold*.28, .013)
  point(f.neck, x - .26 * dx + drift, y - .08 - fold*.25, h * (1.21 - .63 * fold))
  point(f.tip, x + dx * lip, y + lip, h)
  f.intensity = .50 + .97 * p + .24 * sin(b)
  f.opacity = (.26 + .74 * smooth(.08,.38,h)) * smooth(3.21, 2.38, abs(y0)) * smooth(3.37,2.68,abs(x))
  f.spread = 1.26 + .8 * n
}

function vortex(f: Filament, u: number, t: number, m: Material, j: number) {
  const a = t * 1.21 + j * TAU / 3 - u * 4.35
  const x = cos(a), y = sin(a)
  const n = m.turbulence * (.068 * sin(6.1*a + 2.7*t) + .029*sin(16*a - 5*t))
  const r = .10 + 1.38 * u + n
  const pulse = .5 + .5 * sin(3 * a - t * 6.57)
  const h = .31 + pulse * .34 + n
  const bend = .13 + .27 * pulse
  point(f.root,(r-.18)*x + .47*y,(r-.18)*y - .47*x,.018)
  point(f.knee,(r-.3)*x + .23*y,(r-.3)*y - .23*x,.09)
  point(f.neck,(r-.06)*x - bend*y,(r-.06)*y + bend*x,h*.59)
  point(f.tip,r*x - .15*y,r*y + .15*x,h)
  f.intensity = .63 + .69 * pulse
  f.opacity = smooth(0,.21,u) * smooth(1,.65,u)
  f.spread = 1.1
}

function veil(f: Filament, u: number, t: number, m: Material, j: number) {
  const x = (u-.5)*6.6
  const i = j - 2
  const p = 2.7 * x - t * 1.53 + 1.31 * i
  const y = i * .82 + .53*sin(p) + .43*sin(2.1*x + 1.71*t)
  const h = .25 + .18*sin(4.5*x+2.65*t-i) + .21*cos(p) + .18*m.turbulence*sin(9.7*x-t*4)
  const w = .36 * cos(p)
  point(f.root,x - 1,y - .45,h*.04)
  point(f.knee,x-.84+w,y + .35,h-.43)
  point(f.neck,x-.16,y-.51,h+.48)
  point(f.tip,x+w,y+.21,h+.11)
  f.intensity = .35 + .83*(.5+.5*sin(p + 2*t))
  f.opacity = smooth(3.22,2.21,abs(x))
  f.spread = .73
}

function halo(f: Filament, u: number, t: number, m: Material, j: number) {
  const a = TAU * u
  const p = a + t*2.83
  const pulse = (.5 + .5*cos(p)) ** 4
  const wave = sin(p*4-4.2*t+1.42*j)
  const roll = (.5 + .5*sin(3*a - t*1.38+j*1.8))
  const r = .65 + .056 * wave + .114 * (j-1) * roll + m.turbulence * .021 * sin(a*11 - t*3)
  const x = cos(a), y = sin(a)
  const twist = .32 + .13 * cos(3*p + j)
  const h = .09 + .08 * wave + pulse * .28
  point(f.root,x*.47+y*twist,y*.47-x*twist,.04)
  point(f.knee,x*(r-.09)+y*.4,y*(r-.09)-x*.4,h)
  point(f.neck,x*(r+.14*pulse)+y*.15,y*(r+.14*pulse)-x*.15,h+.22*roll)
  point(f.tip,x*r,y*r,h+.12)
  f.intensity = .22 + 1.21 * pulse + .18*roll
  f.opacity = (.38 + pulse*.62) * (j===1 ? 1 : .52)
  f.spread = .35 + .73 * pulse
}

function signal(f: Filament, u: number, t: number, m: Material, j: number) {
  const x = (u-.5)*6
  const k = j-1
  const p = x * 3.6 - t * 3
  const mid = sin(p) * .21 + .075 * sin(2.77 * p + t * 4)
  const pulse = .5 + .5 * cos(2.2 * p + 3.45 * t + k * .92)
  const noise = m.turbulence * (.048 * sin(35*x + 1.3*t) + .034 * sin(67*x + t*4.7))
  const h = (.11 + (.14+.63*m.value) * pulse + noise) * (1-.37*abs(k))
  const y = mid + .15*k
  point(f.root,x-.3,y-.32,-.11)
  point(f.knee,x+.12,y-.36,h*.16)
  point(f.neck,x-.16,y+.08,h*.7)
  point(f.tip,x+.03*sin(p),y+.11*cos(p),h)
  f.intensity = .32 + 1.4 * pulse
  f.opacity = (j === 1 ? .89 : .42) * smooth(2.89,2.1,abs(x))
  f.spread = 1.25
}

function defaultTrace(f: Filament, u: number, t: number, m: Material, j: number) {
  switch(m.pattern) {
    case 'burst': corona(f,u,t,m,j); break
    case 'swell': swell(f,u,t,m,j); break
    case 'vortex': vortex(f,u,t,m,j); break
    case 'halo': halo(f,u,t,m,j); break
    case 'veil': veil(f,u,t,m,j); break
    case 'ribbon': signal(f,u,t,m,j); break
    case 'still': break
    default: if(!isCurrent(m.pattern)) sculptures[m.pattern](f,u,t,m.value,j)
  }
}

export const traceWidth = 256
export const traceFloats = 16

function response(mesh: Membrane, x: number, y: number) {
  if (!mesh.active) return 0
  const s = mesh.spacing, w = mesh.width, h = mesh.height
  const px = x/s + (w-1)/2, py = y/(s*sqrt(.75)) + (h-1)/2
  const i = Math.floor(px), j = Math.floor(py)
  if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0
  const z = mesh.displacement, k = j*w + i
  return lerp(lerp(z[k],z[k+1],px-i),lerp(z[k+w],z[k+w+1],px-i),py-j)
}

export class Traces {
  data = new Float32Array(0)
  paths = 0
  samples = 0
  private fiber: Filament = {
    root: [0,0,0], knee: [0,0,0], neck: [0,0,0], tip: [0,0,0],
    intensity: 1, opacity: 1, spread: 1,
  }

  allocate(paths: number, samples: number) {
    this.paths = paths
    this.samples = samples
    const row = traceWidth * 4
    const size = Math.ceil((samples+1) * paths * traceFloats / row) * row
    if (this.data.length !== size) this.data = new Float32Array(size)
  }

  update(m: Material, mesh: Membrane, time: number, current?: CurrentModel, custom?: Trace, count = 1) {
    const paths = m.crest === 0 ? 0 : custom ? count : current?.paths ?? pathCounts[m.pattern]
    const trace = custom ?? current?.trace
    this.fiber.shaft=1
    const n = Math.max(64, Math.round(384 * m.density))
    this.allocate(paths,n)
    if (!paths) return
    const f = this.fiber, data = this.data
    const scale = 1 / m.scale
    for (let j=0; j<this.paths; j++) {
      for (let i=0; i<=n; i++) {
        const u = i / n, k = (j * (n+1) + i) * traceFloats
        if (trace) {
          f.opacity = f.intensity = f.spread = f.shaft = 1
          point(f.root,0,0,0)
          point(f.knee,0,0,0)
          point(f.neck,0,0,0)
          point(f.tip,0,0,0)
          trace(f,u,time,m.value,j)
        } else {
          defaultTrace(f,u,time,m,j)
        }
        const push = response(mesh, lerp(f.neck[0],f.tip[0],m.sweep)*scale, lerp(f.neck[1],f.tip[1],m.sweep)*scale)
        data[k] = f.root[0] * scale
        data[k+1] = f.root[1] * scale
        data[k+2] = f.root[2]
        data[k+3] = clamp(f.opacity) * m.crest
        data[k+4] = f.knee[0] * scale
        data[k+5] = f.knee[1] * scale
        data[k+6] = f.knee[2] * m.amplitude + push * .26
        data[k+7] = clamp(f.intensity + abs(push) * 1.3, 0, 5)
        data[k+8] = f.neck[0] * scale
        data[k+9] = f.neck[1] * scale
        data[k+10] = f.neck[2] * m.amplitude + push * .86
        data[k+11] = f.spread
        data[k+12] = lerp(f.neck[0],f.tip[0],m.sweep) * scale
        data[k+13] = lerp(f.neck[1],f.tip[1],m.sweep) * scale
        data[k+14] = f.tip[2] * m.amplitude + push
        data[k+15] = clamp(f.shaft ?? 1,0,5)
      }
    }
  }
}
