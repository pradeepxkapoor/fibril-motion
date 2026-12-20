import { camera, unproject } from './camera.js'
import { clamp } from './math.js'
import type { Fibril } from './runtime.js'
import type { Pattern } from './settings.js'
import { detailTime } from './currents.js'

/** Parameters of one circular wave. Times and delays are in seconds. */
export interface Ripple {
  /** Position on the resting surface. By default both coordinates are zero. */
  x?: number
  y?: number
  /** Emission time. */
  at?: number
  /** Local playback rate, separate from the speed of the entire scene. */
  rate?: number
  /** Lateral size and vertical scale, independently adjustable. */
  radius?: number
  height?: number
  /** Break the circular symmetry of the rising crown. */
  roughness?: number
  /** Twist in radians, accumulated as the wave opens. */
  spin?: number
  /** Seconds of phase lag across the opening rim. Positive delays the right edge. */
  skew?: number
  /** Number of filament clusters around the rim. */
  teeth?: number
}

export type DropStyle = Omit<Ripple,'at'|'x'|'y'>

const limits = {
  x:[-8,8], y:[-8,8], at:[0,Number.MAX_SAFE_INTEGER], radius:[.04,4],
  height:[0,3], roughness:[0,2], spin:[-12,12], teeth:[8,144], rate:[.125,8], skew:[-.3,.3],
} as const

/** A timed, editable sequence of pressure waves on the Rain material.
 * Time is in pattern seconds. An optional period also closes the camera and
 * the small-scale fiber motion. The track stores no pixels or frame history.
 */
export class RippleTrack {
  private cues: readonly Readonly<Ripple>[] = Object.freeze([])
  readonly period?: number

  constructor(cues: readonly Ripple[] = [], period?: number) {
    if (period !== undefined && (!Number.isFinite(period) || period <= 0)) {
      throw new RangeError('Use a positive period in seconds')
    }
    this.period=period
    for (const cue of cues) this.add(cue)
  }

  get events() { return this.cues }

  private check(event: Ripple) {
    const cue:Ripple = {}
    for (const k of Object.keys(limits) as (keyof Ripple)[]) {
      const n=event[k]
      if (n===undefined) continue
      const [lo,hi]=limits[k]
      if (!Number.isFinite(n) || n<lo || n>hi || (k==='teeth' && !Number.isInteger(n))) {
        throw new RangeError('Ripple '+k+' must be between '+lo+' and '+hi)
      }
      cue[k]=n
    }
    if (this.period!==undefined) {
      if (this.period*(cue.rate??1)<1.81) throw new RangeError('A ripple needs 1.81 pattern seconds at rate 1 to clear before repeating')
      cue.at=(cue.at??0)%this.period
    }
    return Object.freeze(cue)
  }

  /** Insert a cue in surface coordinates. Up to 32 cues fit in one track. */
  add(event: Ripple) {
    if (this.cues.length>=32) throw new RangeError('Use up to 32 ripple cues')
    const cue=this.check(event)
    this.cues=Object.freeze([...this.cues,cue])
    return cue
  }

  /** Record a tap in normalized canvas coordinates, with the origin at top left.
   * At capacity, the oldest insertion makes way for the new one.
   */
  tap(fx: Pick<Fibril,'canvas'|'time'|'material'>, u: number, v: number, style: DropStyle = {}) {
    if (![u,v].every(Number.isFinite)) throw new TypeError('Expected finite tap coordinates')
    const {canvas,material:m,time}=fx
    const aspect=canvas.width/Math.max(1,canvas.height)
    const view=camera(m,aspect,viewTime(m.pattern,time,this))
    const p=unproject(view,clamp(u),clamp(v),0)
    const cue=this.check({...style,x:clamp(p.x*m.scale,-8,8),y:clamp(p.y*m.scale,-8,8),at:time})
    this.cues=Object.freeze([...this.cues.slice(-31),cue])
    return cue
  }

  remove(index: number) {
    if (!Number.isInteger(index) || index<0 || index>=this.cues.length) throw new RangeError('No ripple at this index')
    this.cues=Object.freeze(this.cues.filter((_,i)=>i!==index))
  }

  clear() { this.cues=Object.freeze([]) }
}

/** The lens for a repeating track must return to its initial pose as well. */
export function viewTime(pattern: Pattern, time: number, track?: RippleTrack) {
  return pattern==='rain' && track?.period
    ? detailTime('undertow',(time%track.period)*12/track.period)
    : time
}
