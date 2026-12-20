import type { CurrentModel } from './currents.js'
import { bell, clamp, smooth, TAU } from './math.js'
import { Membrane } from './membrane.js'
import type { Material } from './settings.js'

/**
 * Modified in place once per knot by a custom field. Coordinates are on the
 * undeformed bed. Positive Y goes away from the camera at orbit zero.
 */
export interface Knot {
  readonly x: number
  readonly y: number
  readonly random: number
  /** Offset of the anchor itself, before the local bend and lift. */
  baseX: number
  baseY: number
  baseZ: number
  lift: number
  bendX: number
  bendY: number
  energy: number
  opacity: number
}
export type Field = (knot: Knot, time: number, value: number) => void

const { sin, cos, sqrt, abs, max, min } = Math

function shape(k: Knot, t: number, m: Material) {
  const x = k.x * m.scale, y = k.y * m.scale
  const r = sqrt(x*x + y*y + .0001)
  const noise = m.turbulence
  const n = (.52 * sin(6.4*x + 3.3*y - 2.1*t) * cos(5.7*y - x + 1.34*t)
    + .30 * sin(10.2*y - 8.7*x + 3.74*t) + .18 * sin(19.8*x + 15.4*y - 5.34*t))
  const rough = noise * (n + .55 * (k.random - .5))
  let h = 0, dx = 0, dy = 0, e = 0, mask = 1

  switch (m.pattern) {
    case 'swell': {
      // Two bent, travelling fronts exchange energy where they meet.
      const ax = x + .32 * sin(2.8*y - t * 1.55) + .22 * sin(3.7*x + y + t)
      const p = (y + .38 * sin(2.65*ax + t * 1.34) - .58 * t + .06 * rough) * 2.22
      const q = (x + .35 * sin(2.5*y - 1.8*t) + .46*t + .12 * n) * 1.82 + 1.3
      const a = 1 / (1 + 8.8 * sin(p) ** 2)
      const b = 1 / (1 + 13 * sin(q) ** 2)
      const w = .6 + .4 * cos(2.72 * x - t * 2.8 + y)
      const A = a * (.62 + .38 * w), B = b * (.94 - .64 * w)
      h = .68 * (A + B - .68 * A * B) * (1 + .40 * rough)
      dx = .24 * cos(2.65 * ax + t * 1.34) * A - .24 * B - .115 * sin(2*q) * sqrt(b)
      dy = .24 * A - .14 * sin(2*p) * sqrt(a) - .14 * B * cos(2.5*y - 1.8*t)
      e = (A + B * .85) ** 1.45
      break
    }
    case 'burst': {
      // A compact bud opens into a fast flaring rim. A negative radial
      // derivative gathers distant roots into a common tip before release.
      const d = r + noise * (.12 * n + .06 * sin(4*x + 2.2*y + 1.6*t))
      const phase = (t + .09 - d / 1.91) * TAU / 1.12
      const dist = Math.atan2(sin(phase), cos(phase)) * (1.91 * 1.12 / TAU)
      const a = 1 / (1 + (dist / .205) ** 6)
      const b = 1 / (1 + (dist / .38) ** 4)
      const flare = smooth(.035, .37, r + dist)
      const gather = dist * a + (-.055 + .325 * flare) * a
      h = (.42 * a + .20 * b) * (1 - .43 * smooth(.24, 1.85, r)) * (1 + .26 * rough)
      dx = gather * x / r
      dy = gather * y / r
      e = a * a * (.64 + flare * .45) + .035 * b
      break
    }
    case 'vortex': {
      const a = Math.atan2(y, x)
      const phi = a * 3 + r * 7.8 - 3.64 * t + noise * n * .8
      const u = .5 + .5 * cos(phi)
      const v = u ** 4 * bell((r - .78) / .75)
      const turn = (.13 + .4 * v) * sin(1.62 * r + .45 * sin(t * 1.4))
      h = (.46 * v + .09 * u) * (1 + .35 * rough)
      dx = (-turn * y - .19 * v * x) / r
      dy = ( turn * x - .19 * v * y) / r
      e = .97 * v + .08 * u
      mask = smooth(.04, .38, r) * smooth(2, 1.4, r)
      break
    }
    case 'veil': {
      const p = y * 4 + 1.53 * sin(2.35 * x - t * 1.5) + t * 2 + .12 * rough
      const a = .5 + .5 * cos(p)
      const b = .5 + .5 * cos(x * 3.5 - y + t)
      h = (.1 + .51 * a ** 2 + .07 * b) * (1 + .14 * rough)
      dx = .29 * a * cos(2.35 * x - t * 1.5)
      dy = .32 * sin(p)
      e = .76 * a ** 4 * (.45 + .55 * b)
      break
    }
    case 'halo': {
      const a = Math.atan2(y, x) + t * 2.83
      const arc = .5 + .5 * cos(a)
      const rim = .68 + .07 * sin(4 * a - 4.2*t) + .026 * rough
      const ring = bell((r - rim) / .16)
      h = .45 * ring * (.3 + .7 * arc) * (1 + .32 * rough)
      const twist = .185 * ring
      dx = -twist * y / r
      dy = twist * x / r
      e = ring * (.24 + arc ** 6 * 1.3)
      mask = smooth(.29, .55, r) * smooth(1.12, .82, r)
      break
    }
    case 'ribbon': {
      const u = x * 3.6 - t * 3
      const mid = sin(u) * .21 + .075 * sin(2.77 * u + t * 4)
      const env = bell((y - mid) / .35)
      const pulse = .5 + .5 * cos(2.2 * u + 3.45 * t)
      h = (.12 + (.15 + .53 * m.value) * pulse) * env * (1 + rough * .36)
      dx = .14 * env * sin(u)
      dy = .235 * env * cos(u)
      e = env * (.33 + pulse * .98)
      mask = smooth(.69, .23, abs(y - mid))
      break
    }
  }
  if (m.pattern === 'burst' || m.pattern === 'swell') {
    dx *= .31
    dy *= .31
    h *= .48
    mask *= (m.pattern === 'burst' ? .98 : .32) * (.32 + .68 * smooth(.45, .12, e))
    e *= .19
  }
  k.lift = h
  k.bendX = dx
  k.bendY = dy
  k.energy = e
  k.opacity = mask * m.web
}

// Each row is used both as a GPU texture and as a CPU render buffer.
// Three RGBA pixels per knot: foot + seed, offset + energy, optics.
export const stride = 12
export const textureWidth = 384

export function storage(mesh: Membrane) {
  const row = textureWidth * 4
  return new Float32Array(row * Math.ceil(mesh.count * stride / row))
}

export function evaluate(mesh: Membrane, data: Float32Array, m: Material, time: number, phase: number, current?: CurrentModel, field?: Field) {
  if (m.web === 0) { data.fill(0); return }
  const k = {x:0, y:0, random:0, baseX:0, baseY:0, baseZ:0, lift:0, bendX:0, bendY:0, energy:0, opacity:1}
  const s = mesh.spacing, w = mesh.width, z = mesh.displacement
  for (let i = 0; i < mesh.count; i++) {
    const j = i * stride
    const x = k.x = mesh.x[i], y = k.y = mesh.y[i]
    const rand = k.random = mesh.random[i]
    const border = smooth(3.32, 2.18, max(abs(x), abs(y)))
    const disp = z[i]
    const gx = mesh.active ? (z[i - 1] || 0) - (z[i + 1] || 0) : 0
    const gy = mesh.active ? (z[i - w] || 0) - (z[i + w] || 0) : 0
    k.baseX=k.baseY=k.baseZ=0
    if (current) {
      k.lift=k.bendX=k.bendY=k.energy=0
      k.opacity=m.web
      current.field(k)
    } else shape(k,time,m)
    if (field) field(k, time, m.value)
    const power = clamp(k.energy + abs(disp) * 2.6, 0, 4)
    const lift = clamp(k.lift * m.amplitude + disp, -.65, 2.6)
    const width = s * (.36 + .14 * rand)
    const flutter = m.turbulence * m.fray * (.016 + .036 * power)
    data[j] = x + k.baseX * m.amplitude * m.sweep / m.scale
    data[j+1] = y + k.baseY * m.amplitude * m.sweep / m.scale
    data[j+2] = k.baseZ * m.amplitude + .011 * Math.sin(7.5 * x + y + phase * 1.1) + .01 * Math.cos(5 * y - phase)
    data[j+3] = rand
    data[j+4] = (k.bendX * m.amplitude * m.sweep / m.scale + gx * .51) + flutter * sin(rand * 39 + phase * 4.5)
    data[j+5] = (k.bendY * m.amplitude * m.sweep / m.scale + gy * .51) + flutter * cos(rand * 58 + phase * 3.7)
    data[j+6] = width + lift
    data[j+7] = min(3.5, power * (1 + .18 * (rand - .5)))
    data[j+8] = clamp(k.opacity,0,3) * border
    data[j+9] = s
  }
}
