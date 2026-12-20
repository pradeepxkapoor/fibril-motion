import { gpu } from './gl.js'
import { canvasRenderer } from './canvas.js'
import { Scene, type Geometry, type Renderer } from './scene.js'
import type { Material, Parameters, Quality } from './settings.js'

export { presets, palettes, defaults, resolveMaterial } from './settings.js'
export { sculptures } from './sculptures.js'
export { Membrane } from './membrane.js'
export { RippleTrack } from './ripples.js'
export type { Ripple, DropStyle } from './ripples.js'
export { outline } from './outline.js'
export { morph } from './morph.js'
export type { MorphAmount } from './morph.js'
export type { OutlineOptions, Point } from './outline.js'
export { point } from './traces.js'
export { project, unproject, camera } from './camera.js'
export type { Camera } from './camera.js'
export type { Trace, Filament, Vec3 } from './traces.js'
export type { Geometry } from './scene.js'
export type { Field, Knot } from './field.js'
export type { Material, Parameters, Pattern, Preset, Palette, PaletteName, Quality } from './settings.js'

export type Backend = 'webgl2' | 'canvas2d'
export type Options = Parameters & Geometry & {
  renderer?: Backend | 'auto'
  quality?: Quality | 'auto'
  /** Start the clock immediately when motion preferences permit. */
  autoplay?: boolean
  /** Follow the CSS size of the canvas. Set false for manual or offline renders. */
  resize?: boolean
  /** Pixel density for automatic resizing. Defaults to device density capped at 1.75. */
  pixelRatio?: number
  /** Cap automatic drawing buffer area. */
  maxPixels?: number
  /** Respect the system reduce-motion setting until an explicit play(). */
  reducedMotion?: 'system' | 'ignore'
  /** Listen on the canvas, or pass a separate host such as a native button. */
  interactive?: boolean | HTMLElement
  /** Initial simulation time in seconds. */
  time?: number
}

export interface Fibril {
  readonly canvas: HTMLCanvasElement
  readonly renderer: Backend
  readonly quality: Quality
  readonly material: Readonly<Material>
  readonly time: number
  readonly playing: boolean
  readonly reducedMotion: boolean
  readonly transitioning: boolean
  /** Patch the running material. Providing a preset resets unspecified material values. */
  set(patch: Parameters): void
  /** Morph toward another configuration over a duration in real seconds. */
  transition(patch: Parameters, seconds?: number): void
  /** Inject energy at a normalized location, with (0,0) in the upper-left corner. */
  disturb(u?: number, v?: number, strength?: number, radius?: number): void
  play(): void
  pause(): void
  /** Go to an exact pattern time. Completes any transition and clears live impulses. */
  seek(seconds: number): void
  /** Integrate the elastic state and draw once, useful with an external clock. */
  advance(seconds: number): void
  /** Draw again without moving the clock. */
  render(): void
  /** Set backing resolution, or measure CSS size when called without arguments. */
  resize(width?: number, height?: number): void
  /** Capture a fresh frame, including when the animation is paused. */
  snapshot(type?: string, quality?: number): Promise<Blob>
  destroy(): void
}

function positive(n: number, label: string) {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError('Expected a positive ' + label)
  return n
}

/** Attach a single, self-contained filament scene to a canvas. */
export function createFibril(canvas: HTMLCanvasElement, options: Options = {}): Fibril {
  if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('Pass an HTML canvas')
  const doc = canvas.ownerDocument
  const win = doc.defaultView
  if (!win) throw new Error('A browser window is required')
  const host = win
  const scene = new Scene(options)
  scene.seek(options.time ?? 0)
  const requested = options.renderer ?? 'auto'
  const budget = options.quality ?? 'auto'
  if (!['webgl2','canvas2d','auto'].includes(requested)) throw new TypeError('Unknown renderer')
  if (!['auto','draft','balanced','high','ultra'].includes(budget)) throw new TypeError('Unknown quality')
  if (options.pixelRatio !== undefined) positive(options.pixelRatio,'pixelRatio')
  const maxPixels = positive(options.maxPixels ?? 2800000, 'maxPixels')
  const gl = requested === 'canvas2d' ? null : canvas.getContext('webgl2', {
    alpha:true, premultipliedAlpha:true, depth:false, stencil:false, antialias:false,
    preserveDrawingBuffer:false, powerPreference:'default',
  })
  if (requested === 'webgl2' && !gl) throw new Error('WebGL 2 is unavailable on this canvas')
  const ctx = gl ? null : canvas.getContext('2d')
  if (!ctx && !gl) throw new Error('This canvas has no compatible rendering context')
  let renderer: Renderer = gl ? gpu(gl) : canvasRenderer(ctx!)
  const kind = gl ? 'webgl2' : 'canvas2d'
  const media = host.matchMedia('(prefers-reduced-motion: reduce)')
  const system = options.reducedMotion !== 'ignore'
  const input = options.interactive === true ? canvas : options.interactive || null
  const autoSize = options.resize !== false
  let reduced = system && media.matches
  let allowMotion = false
  let wanted = options.autoplay !== false
  let intersecting = true, lost = false, destroyed = false
  let frame: number | undefined, lastTime: number | undefined
  let active: Quality = budget === 'auto' ? (gl ? 'balanced' : 'draft') : budget
  let slow = 0, fast = 0

  function live() { return wanted && (!reduced || allowMotion) && !destroyed }
  function visible() { return live() && !lost && intersecting && !doc.hidden }
  function assertLive() { if (destroyed) throw new Error('Fibril has been destroyed') }
  function aspect() { return canvas.width / Math.max(1,canvas.height) }
  function paint() {
    if (!lost && !destroyed && canvas.width && canvas.height) scene.draw(renderer, aspect(), active)
  }

  function resize(width?: number, height?: number) {
    assertLive()
    if (width === undefined && height === undefined) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight
      if (!cw || !ch) return
      const ratio = Math.min(options.pixelRatio ?? Math.min(1.75,host.devicePixelRatio || 1),
        Math.sqrt(maxPixels / (cw*ch)))
      width = Math.max(1, Math.round(cw * ratio))
      height = Math.max(1, Math.round(ch * ratio))
      if (width !== canvas.width || height !== canvas.height) {
        canvas.width = width
        canvas.height = height
        // An unstyled canvas defaults to its backing dimensions. Keep a DPR
        // resize from feeding back into its next measured CSS dimensions.
        if (!canvas.style.width && canvas.clientWidth === width && cw !== width) canvas.style.width = cw + 'px'
        if (!canvas.style.height && canvas.clientHeight === height && ch !== height) canvas.style.height = ch + 'px'
      }
    } else {
      const w = Math.max(1,Math.round(positive(width!, 'width')))
      const h = Math.max(1,Math.round(positive(height!, 'height')))
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
    }
    paint()
  }

  function schedule() {
    if (frame === undefined && visible()) frame = host.requestAnimationFrame(tick)
  }
  function unschedule() {
    if (frame !== undefined) host.cancelAnimationFrame(frame)
    frame = lastTime = undefined
  }
  function sync() {
    if (visible()) schedule()
    else unschedule()
  }
  function tick(now: number) {
    frame = undefined
    if (!visible()) return
    const delta = lastTime === undefined ? 0 : Math.max(0,(now-lastTime)/1000)
    lastTime = now
    if (budget === 'auto' && gl && delta > 0) {
      slow = delta > .027 ? slow+1 : Math.max(0,slow-1)
      fast = delta < .020 ? fast+1 : Math.max(0,fast-4)
      if (slow > 12) { active = 'draft'; slow = fast = 0 }
      if (fast > 150 && active === 'draft') { active = 'balanced'; slow = fast = 0 }
    }
    scene.advance(Math.min(.065,delta))
    paint()
    if (scene.material.speed || scene.mesh.active || scene.transitioning) schedule()
    else lastTime = undefined
  }

  function motionChange() {
    reduced = system && media.matches
    allowMotion = false
    sync()
  }
  function onLoss(event: Event) {
    event.preventDefault()
    lost = true
    unschedule()
  }
  function onRestore() {
    if (gl && lost && !destroyed) {
      // A lost context already invalidated and released the old handles.
      // Deleting those handles against the restored context is a GL error.
      renderer = gpu(gl)
      lost = false
      paint()
      schedule()
    }
  }
  let lastX = 0, lastY = 0, lastPointer = -Infinity
  function interact(e: PointerEvent) {
    if (!live() || !input || !e.isPrimary) return
    const down = e.type === 'pointerdown'
    const dt = e.timeStamp-lastPointer
    if (!down && dt < 16) return
    const box = input.getBoundingClientRect()
    if (!box.width || !box.height) return
    const x = (e.clientX-box.left)/box.width, y = (e.clientY-box.top)/box.height
    const distance = Math.hypot(x-lastX,y-lastY)
    if (!down && distance < .003) return
    lastPointer = e.timeStamp
    lastX = x
    lastY = y
    const strength = down ? 1.15 : Math.min(.23,distance*4) * (e.buttons ? 1.45 : .75)
    scene.disturb(aspect(),x,y,strength,down ? .22 : .155)
    schedule()
  }

  const intersection = 'IntersectionObserver' in host ? new IntersectionObserver(entries => {
    intersecting = entries[entries.length-1].isIntersecting
    sync()
  }) : undefined
  const onResize = () => { if (!destroyed) resize() }
  const observer = autoSize && 'ResizeObserver' in host ? new ResizeObserver(onResize) : undefined
  if (autoSize) resize()
  else paint()
  doc.addEventListener('visibilitychange',sync)
  if (system) media.addEventListener('change',motionChange)
  if (autoSize) host.addEventListener('resize',onResize)
  canvas.addEventListener('webglcontextlost',onLoss)
  canvas.addEventListener('webglcontextrestored',onRestore)
  input?.addEventListener('pointerdown',interact, {passive:true})
  input?.addEventListener('pointermove',interact, {passive:true})
  observer?.observe(canvas)
  intersection?.observe(canvas)
  schedule()

  function change(patch: Parameters, seconds: number) {
    assertLive()
    scene.set(patch, reduced && !allowMotion ? 0 : seconds)
    if (!visible()) paint()
    schedule()
  }
  return {
    canvas, renderer: kind,
    get material() {
      const m = scene.material
      return {...m, palette:typeof m.palette === 'string' ? m.palette : [...m.palette] as [string,string,string]}
    },
    get time() { return scene.time },
    get playing() { return live() },
    get reducedMotion() { return reduced },
    get transitioning() { return scene.transitioning },
    get quality() { return active },
    set(patch) { change(patch,0) },
    transition(patch,seconds = .65) { change(patch,seconds) },
    disturb(u=.5,v=.5,strength=1,radius=.19) {
      assertLive()
      scene.disturb(aspect(),u,v,strength,radius)
      schedule()
    },
    play() { assertLive(); allowMotion = true; wanted = true; schedule() },
    pause() { wanted = false; unschedule() },
    seek(seconds) { assertLive(); scene.seek(seconds); paint() },
    advance(seconds) { assertLive(); scene.advance(seconds); paint() },
    render() { assertLive(); paint() },
    resize,
    snapshot(type = 'image/png', quality = .95) {
      return new Promise<Blob>((resolve,reject) => {
        assertLive()
        if (lost || !canvas.width || !canvas.height) throw new Error('No frame available')
        paint()
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), type, quality)
      })
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      unschedule()
      observer?.disconnect()
      intersection?.disconnect()
      doc.removeEventListener('visibilitychange',sync)
      media.removeEventListener('change',motionChange)
      host.removeEventListener('resize',onResize)
      canvas.removeEventListener('webglcontextlost',onLoss)
      canvas.removeEventListener('webglcontextrestored',onRestore)
      input?.removeEventListener('pointerdown',interact)
      input?.removeEventListener('pointermove',interact)
      if (!lost) renderer.dispose()
    },
  }
}
