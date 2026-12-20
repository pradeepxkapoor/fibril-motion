import { clamp, lerp, smooth, TAU } from './math.js'
import { point, type Trace } from './traces.js'

export type Point = readonly [number, number]
export interface OutlineOptions {
  /** Longest dimension in world units. */
  size?: number
  /** Amount of normal offset from the path. */
  width?: number
  /** Tangential sweep of the fibers. Negative values reverse the slant. */
  curl?: number
  /** Follow the material's value, starting at the first supplied point. */
  progress?: boolean
  /** Relative free motion. Set to zero for a fixed silhouette. */
  flutter?: number
  /** Close a polyline. SVG paths use their own geometry by default. */
  closed?: boolean
}

/** Sample native SVG geometry once. No SVG markup is injected into the DOM. */
function svgPoints(source: string | SVGGeometryElement): Point[] {
  let path: SVGGeometryElement
  if (typeof source === 'string') {
    if (typeof document === 'undefined') throw new Error('SVG sampling needs a DOM. Pass an array of points in Node.')
    path = document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d',source)
  } else {
    path = source
  }
  const length = path.getTotalLength()
  if (!(length > 0)) throw new RangeError('Expected a path with nonzero length')
  return Array.from({length:1025},(_,i) => {
    const p = path.getPointAtLength(length * i / 1024)
    return [p.x,p.y] as Point
  })
}

/**
 * Wrap light around a continuous SVG path or a hand-drawn polyline.
 * Input coordinates use the screen convention (Y down). Arc-length
 * resampling prevents bright clumps where the pen slowed down.
 */
export function outline(source: string | SVGGeometryElement | readonly Point[], options: OutlineOptions = {}): Trace {
  const {
    size=1.32, width=.13, curl=.18, progress=false, flutter=.62, closed=false,
  } = options
  if (![size,width,curl,flutter].every(Number.isFinite) || size <= 0 || width < 0) {
    throw new RangeError('Use a positive size, non-negative width and finite outline parameters')
  }
  const points: Point[] = Array.isArray(source) ? source.slice() : svgPoints(source as string | SVGGeometryElement)
  if (points.length < 2) throw new RangeError('An outline needs two or more distinct points')
  if (closed) points.push(points[0])
  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity, length=0
  const distances = new Float64Array(points.length)
  for (let i=0; i<points.length; i++) {
    const [x,y] = points[i]
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('Expected finite outline coordinates')
    minX = Math.min(minX,x)
    minY = Math.min(minY,y)
    maxX = Math.max(maxX,x)
    maxY = Math.max(maxY,y)
    if (i) length += Math.hypot(x-points[i-1][0],y-points[i-1][1])
    distances[i] = length
  }
  if (!Number.isFinite(length) || length === 0) throw new RangeError('Expected a path with nonzero length')

  const scale = size / Math.max(maxX-minX,maxY-minY)
  const n=1024
  const X = new Float32Array(n+1), Y = new Float32Array(n+1)
  for (let i=0,k=1; i<=n; i++) {
    const d = i / n * length
    while (k < points.length-1 && distances[k] < d) k++
    const u = (d-distances[k-1]) / (distances[k]-distances[k-1] || 1)
    X[i] = scale * (lerp(points[k-1][0],points[k][0],u) - (minX+maxX)*.5)
    Y[i] = scale * ((minY+maxY)*.5 - lerp(points[k-1][1],points[k][1],u))
  }
  const loop = closed || Math.hypot(X[n]-X[0],Y[n]-Y[0]) < size*.0001
  return (f,u,t,value) => {
    // Duplicate the first normal at the seam, even at a sharp polyline join.
    // Keep the original u for the progress cutoff at the end of a stroke.
    const sample = loop && u === 1 ? 0 : n*u
    const i = Math.min(n-1, Math.floor(sample))
    const x = lerp(X[i],X[i+1],sample-i), y = lerp(Y[i],Y[i+1],sample-i)
    const left = loop ? (i+n-3)%n : Math.max(0,i-3)
    const right = loop ? (i+4)%n : Math.min(n,i+4)
    let tx = X[right]-X[left], ty = Y[right]-Y[left]
    const l = Math.hypot(tx,ty) || 1
    tx /= l
    ty /= l
    const a = TAU*u
    const motion = Math.sin(5*a-3*t) + .46*Math.cos(11*a+1.7*t)
    const r = width * (.86 + flutter*.32*motion)
    const bend = curl * (1 + flutter*.46*Math.sin(3*a+t*2))
    const pulse = (.5+.5*Math.cos(a-2.9*t))**4
    const dx = -ty*r, dy = tx*r
    point(f.root,x-tx*bend-dx,y-ty*bend-dy,.032)
    point(f.knee,x-tx*bend*.82-dx*.6,y-ty*bend*.82-dy*.6,.12)
    point(f.neck,x-tx*bend*.34+dx*.88,y-ty*bend*.34+dy*.88,.22)
    point(f.tip,x+dx*.1*flutter*motion,y+dy*.1*flutter*motion,.19+.045*flutter*motion)
    const lead = progress ? Math.exp(-((value-u)**2)*1200) : pulse
    f.intensity = .42 + 1.35*lead
    f.opacity = progress ? clamp(value*120)*smooth(value+.005,value-.008,u) : .64 + .36*pulse
    f.spread = .36 + flutter * .29
  }
}
