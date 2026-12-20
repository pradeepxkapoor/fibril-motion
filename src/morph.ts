import { clamp, lerp } from './math.js'
import type { Trace, Filament } from './traces.js'

/** An amount for each point along a trace. A spatial delay makes a traveling morph. */
export type MorphAmount = (u: number, time: number, value: number, index: number) => number

const controls = ['root','knee','neck','tip'] as const

/**
 * Interpolate two sets of cubic controls in 3D before projection and lighting.
 * With no amount, drive the shape directly with the material's value.
 * Match the start points and winding of closed paths to avoid unintended twists.
 */
export function morph(from: Trace, to: Trace, amount: number | MorphAmount = (_u,_t,value)=>value): Trace {
  if (typeof from !== 'function' || typeof to !== 'function') throw new TypeError('Expected two traces')
  if (typeof amount !== 'function' && !Number.isFinite(amount)) throw new TypeError('Expected a finite morph amount or function')
  const b: Filament = {
    root: [0,0,0], knee: [0,0,0], neck: [0,0,0], tip: [0,0,0],
    intensity: 1, opacity: 1, spread: 1,
  }
  return (a,u,time,value,index) => {
    const t = clamp(typeof amount === 'number' ? amount : amount(u,time,value,index))
    if (t <= 0) return from(a,u,time,value,index)
    if (t >= 1) return to(a,u,time,value,index)
    from(a,u,time,value,index)
    for (const key of controls) b[key].fill(0)
    b.intensity = b.opacity = b.spread = b.shaft = 1
    to(b,u,time,value,index)
    for (const key of controls) {
      for (let i=0; i<3; i++) a[key][i] = lerp(a[key][i],b[key][i],t)
    }
    a.intensity = lerp(a.intensity,b.intensity,t)
    a.opacity = lerp(a.opacity,b.opacity,t)
    a.spread = lerp(a.spread,b.spread,t)
    a.shaft = lerp(a.shaft ?? 1,b.shaft ?? 1,t)
  }
}
