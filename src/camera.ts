import { rad, smooth, TAU } from './math.js'
import { springPeriod } from './spring.js'
import type { Material } from './settings.js'

export interface Camera {
  cos: number
  sin: number
  rollX: number
  rollY: number
  orbitX: number
  orbitY: number
  width: number
  height: number
  distance: number
  target: number
  focus: number
}

export function camera(m: Material, aspect: number, time: number): Camera {
  const d = m.drift
  if (m.pattern==='spring' || m.pattern==='plume') time=1.41*Math.sin(TAU*(time%springPeriod)/springPeriod)
  const study = m.pattern === 'undertow'
  const s = study ? time%12 : 0
  const orbital = s*TAU/12
  const surf = study ? Math.max(smooth(2.41,1.45,s),smooth(10.55,11.59,s)) : 0
  const bud = study ? smooth(1.85,2.44,s)*smooth(3.54,2.66,s) : 0
  const rings = study ? smooth(1.85,2.4,s)*smooth(3.74,3.07,s)+smooth(6.98,7.75,s)*smooth(11.08,10.34,s) : 0
  const curl = study ? smooth(3.06,3.92,s)*smooth(7.87,7.09,s) : 0
  const open = study ? smooth(8.46,8.96,s)*smooth(9.835,9.242,s)+smooth(9.845,10.145,s)*smooth(10.798,10.33,s) : 0
  const deep = study ? smooth(8.31,8.79,s)*smooth(10.821,10.43,s) : 0
  const push = study ? Math.min(1,d/.18) : 0
  if (study) time = 3.1*Math.sin(orbital)+.61*Math.sin(3*orbital)
  const elevation = (m.elevation + push*(2*rings-curl+3.6*(deep-open)-.92*open)) * rad + d * .067 * Math.sin(.77 * time)
  const roll = m.roll * rad + d * .13 * Math.sin(.43 * time)
  const orbit = m.orbit * rad + d * (.36 * Math.sin(.35 * time) + .12 * Math.sin(.86*time))
  const size = 1.78 / ((m.zoom*(1+push*(-.033*curl-.071*rings+m.coupling*(.096*open-.023*surf)))) * (1 + d * .082 * Math.sin(.91 * time)))
  const height = size / Math.min(1.18, Math.max(.59, aspect / 1.53))
  return {
    cos: Math.cos(elevation), sin: Math.sin(elevation),
    rollX: Math.cos(roll), rollY: Math.sin(roll),
    orbitX: Math.cos(orbit), orbitY: Math.sin(orbit),
    width: height * aspect, height, distance: 4.75,
    target: m.target+push*((.045+m.coupling*.093)*curl-.052*rings+(.178*bud+.091*surf+.115*deep-.112*open)*m.coupling), focus: m.focus + d * .19 * Math.sin(1.38 * time),
  }
}

export function project(c: Camera, x: number, y: number, z: number) {
  const a = c.orbitX * x - c.orbitY * y
  const b = c.orbitY * x + c.orbitX * y
  const h = z - c.target
  const top = b * c.sin + h * c.cos
  const depth = b * c.cos - h * c.sin
  const scale = c.distance / Math.max(.1, c.distance + depth)
  return {
    x: .5 + (a * c.rollX - top * c.rollY) * scale / c.width,
    y: .5 - (a * c.rollY + top * c.rollX) * scale / c.height,
    depth,
  }
}

/** Intersect a CSS-normalized input ray with a horizontal plane. */
export function unproject(c: Camera, u: number, v: number, z = 0) {
  const px = (u - .5) * c.width, py = (.5 - v) * c.height
  const a = px * c.rollX + py * c.rollY
  const top = -px * c.rollY + py * c.rollX
  const h = z - c.target
  const b = (top * (1 - h * c.sin / c.distance) - h * c.cos)
    / Math.max(.01, c.sin - top * c.cos / c.distance)
  const x = a * (1 + (b * c.cos - h * c.sin) / c.distance)
  return { x: x * c.orbitX + b * c.orbitY, y: b * c.orbitX - x * c.orbitY }
}
