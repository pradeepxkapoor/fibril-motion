import { type RippleTrack, viewTime } from './ripples.js'
import { currentModel, detailTime } from './currents.js'
import { camera, unproject } from './camera.js'
import { evaluate, storage, type Field } from './field.js'
import { clamp, lerp, smooth } from './math.js'
import { Membrane } from './membrane.js'
import { colors, resolveMaterial, rgb, type Material, type Parameters, type Quality } from './settings.js'
import { Traces, traceFloats, type Trace } from './traces.js'

export interface Geometry {
  /** Modify individual knots on the elastic web after the built-in field. */
  field?: Field
  /** Replace the built-in crest generator with a custom family of curves. */
  trace?: Trace
  /** Number of curves for a custom trace. */
  paths?: number
  /** Supply a timed track in place of Rain's default sequence. */
  ripples?: RippleTrack
}

export interface Renderer {
  draw(mesh: Membrane, data: Float32Array, traces: Traces, view: ReturnType<typeof camera>, material: Material, time: number, quality: Quality): void
  dispose(): void
}

function mixColor(a: string, b: string, t: number) {
  const x = rgb(a), y = rgb(b)
  return '#' + x.map((v,i) => Math.round(lerp(v,y[i],t)*255).toString(16).padStart(2,'0')).join('')
}

function mixMaterial(a: Material, b: Material, t: number): Material {
  const out = { ...b }
  const keys = Object.keys(b) as (keyof Material)[]
  for (const k of keys) {
    if (k === 'pattern' || k === 'palette' || k === 'background' || k === 'density' || k === 'seed') continue
    out[k] = lerp(a[k],b[k],t)
  }
  const p = colors(a.palette), q = colors(b.palette)
  out.palette = [mixColor(p[0],q[0],t),mixColor(p[1],q[1],t),mixColor(p[2],q[2],t)]
  if (a.background && b.background) out.background = mixColor(a.background,b.background,t)
  return out
}

interface Transition {
  from: Material
  duration: number
  age: number
  source: Traces
  target: Traces
  field: Float32Array
  start: number
}

// Keep the same wave paired across a phase wrap. Only the invisible outer
// curves wrap around. This prevents one-frame jumps in long transitions.
function slot(m: Material, n: number, start: number, now: number, index: number) {
  if (index < 0 || index >= n) return -1
  const phase = (time: number) => m.pattern === 'swell' ? (time*.77+.585)/1.17
    : m.pattern === 'burst' ? (time+.1)/1.12 : 0
  return (index + Math.floor(phase(now)) - Math.floor(phase(start))) % n
}

function mixTraces(out: Traces, tween: Transition, m: Material, now: number, amount: number) {
  const a = tween.source, b = tween.target
  const paths = Math.max(a.paths,b.paths)
  out.allocate(paths,b.samples)
  for (let path = 0; path < paths; path++) {
    const p = slot(tween.from, a.paths,tween.start,now,path-Math.floor((paths-a.paths)/2))
    const q = slot(m,b.paths,tween.start,now,path-Math.floor((paths-b.paths)/2))
    for (let i = 0; i <= out.samples; i++) {
      const r = (path*(out.samples+1)+i)*traceFloats
      const j = (p*(a.samples+1)+i)*traceFloats
      const k = (q*(b.samples+1)+i)*traceFloats
      const u = p < 0 ? 0 : a.data[j+3]*(1-amount)
      const v = q < 0 ? 0 : b.data[k+3]*amount
      const t = v / Math.max(1e-6,u+v)
      for (let c=0; c<traceFloats; c++) {
        out.data[r+c] = p < 0 ? b.data[k+c] : q < 0 ? a.data[j+c] : lerp(a.data[j+c],b.data[k+c],t)
      }
      out.data[r+3] = u+v
    }
  }
}

/** Clock, mesh and projected traces are shared between both renderers. */
export class Scene {
  readonly geometry: Geometry
  mesh: Membrane
  data: Float32Array
  traces = new Traces()
  material: Material
  private goal: Material
  private tween?: Transition
  time = 0

  constructor(options: Parameters & Geometry = {}) {
    const { field, trace, paths = 1, ripples } = options
    if (!Number.isInteger(paths) || paths < 1 || paths > 32) throw new RangeError('Use 1 to 32 paths')
    this.geometry = { field, trace, paths, ripples }
    this.goal = this.material = resolveMaterial(ripples && !options.preset && !options.pattern ?
      {...options,preset:'rain',speed:options.speed??1} : options)
    this.mesh = new Membrane(this.material.density,this.material.seed)
    this.data = storage(this.mesh)
  }

  set(options: Parameters, seconds = 0) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Use a non-negative duration in seconds')
    const from = this.material
    const to = this.goal = resolveMaterial(options,from)
    if (to.density !== from.density || to.seed !== from.seed) {
      this.mesh = new Membrane(to.density,to.seed)
      this.data = storage(this.mesh)
    }
    if (seconds > 0) {
      this.tween = {
        from, duration: seconds, age: 0, start: this.time,
        source: new Traces(), target: new Traces(), field: storage(this.mesh),
      }
      this.material = mixMaterial(from,to,0)
    } else {
      this.tween = undefined
      this.material = to
    }
  }

  get transitioning() { return !!this.tween }

  seek(seconds: number) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Use a non-negative time in seconds')
    this.mesh.reset()
    this.tween = undefined
    this.material = this.goal
    this.time = seconds
  }

  advance(dt: number) {
    this.mesh.advance(dt, this.material.damping, this.material.propagation)
    const tween = this.tween
    if (tween) {
      // Integrate smoothstep exactly, including any time after the transition.
      // Manual renderers get the same phase at 24 Hz, 60 Hz or a single step.
      const primitive = (t: number) => t*t*t*(1-.5*t)
      const span = Math.min(dt,tween.duration-tween.age)
      const start = tween.age/tween.duration
      const end = (tween.age+span)/tween.duration
      const weight = tween.duration*(primitive(end)-primitive(start))
      this.time += tween.from.speed*(span-weight)+this.goal.speed*(dt-span+weight)
      tween.age += dt
      if (tween.age >= tween.duration - 1e-9) {
        this.material = this.goal
        this.tween = undefined
      } else {
        this.material = mixMaterial(tween.from,this.goal,smooth(0,tween.duration,tween.age))
      }
    } else this.time += dt*this.material.speed
  }

  disturb(aspect: number, u: number, v: number, strength: number, radius: number) {
    const view = camera(this.material,aspect,viewTime(this.material.pattern,this.time,this.geometry.ripples))
    const p = unproject(view,clamp(u),clamp(v),this.material.target)
    this.mesh.disturb(clamp(p.x,-3,3),clamp(p.y,-3,3),strength,radius)
  }

  draw(renderer: Renderer, aspect: number, quality: Quality) {
    const m = this.material, tw = this.tween
    const {trace,paths,field,ripples} = this.geometry
    const clock=viewTime(m.pattern,this.time,ripples)
    const phase=detailTime(m.pattern,clock)
    const active=!!tw && tw.from.pattern!==m.pattern && !trace
    // Generate the pressure fronts only once. Every strand and every mesh
    // knot then samples the same front, even inside a material transition.
    const current=currentModel(m,this.time,active,ripples)
    evaluate(this.mesh,this.data,m,this.time,phase,current,field)
    if (tw && tw.from.pattern !== m.pattern) {
      const from = {...m,pattern:tw.from.pattern}
      const t = smooth(0,tw.duration,tw.age)
      const before=currentModel(from,this.time,active,ripples)
      const startPhase=detailTime(from.pattern,viewTime(from.pattern,this.time,ripples))
      evaluate(this.mesh,tw.field,from,this.time,startPhase,before,field)
      for (let i=0; i<this.data.length; i++) this.data[i] = lerp(tw.field[i],this.data[i],t)
      if (!trace) {
        tw.source.update(from,this.mesh,this.time,before)
        tw.target.update(m,this.mesh,this.time,current)
        mixTraces(this.traces,tw,m,this.time,t)
      }
    }
    if (!active) this.traces.update(m,this.mesh,this.time,current,trace,paths)
    renderer.draw(this.mesh,this.data,this.traces,camera(m,aspect,clock),m,phase,quality)
  }
}
