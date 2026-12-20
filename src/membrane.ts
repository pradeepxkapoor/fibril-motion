import { clamp, randomSource, smooth } from './math.js'

export const stepTime = 1 / 120

/**
 * A triangular elastic sheet. The public arrays are row-major, indexed by knot.
 * Read height at any frame or use the solver alone, without a DOM or GPU.
 */
export class Membrane {
  readonly width: number
  readonly height: number
  readonly spacing: number
  readonly count: number
  readonly x: Float32Array
  readonly y: Float32Array
  readonly random: Float32Array
  readonly displacement: Float32Array
  readonly velocity: Float32Array
  /** Pairs of knot indices, one per undirected connection. */
  readonly edges: Uint32Array
  /** Three indices per triangular face. */
  readonly faces: Uint32Array
  private readonly absorption: Float32Array
  private accumulator = 0
  private moving = false

  constructor(density = 1, seed = 42) {
    if (!Number.isFinite(density) || !Number.isFinite(seed)) throw new TypeError('Expected finite density and seed')
    const s = this.spacing = .115 / clamp(density, .4, 2)
    const columns = this.width = 2 * Math.ceil(3.35 / s) + 1
    const rows = this.height = 2 * Math.ceil(3.5 / (s * Math.sqrt(.75))) + 1
    const n = this.count = columns * rows
    this.x = new Float32Array(n)
    this.y = new Float32Array(n)
    this.displacement = new Float32Array(n)
    this.velocity = new Float32Array(n)
    this.random = new Float32Array(n)
    this.absorption = new Float32Array(n)
    const rand = randomSource(seed)
    const edges = [], faces = []
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const k = j * columns + i
        const a = s * (i - (columns - 1) / 2 + ((j & 1) ? .25 : -.25))
        const b = s * (j - (rows - 1) / 2) * Math.sqrt(.75)
        // The topology remains regular, the physical anchors are gently uneven.
        this.x[k] = a + .026 * Math.sin(3.9 * b + a) + .14 * s * (rand() - .5)
        this.y[k] = b + .022 * Math.sin(5.1 * a - b) + .14 * s * (rand() - .5)
        this.random[k] = rand()
        const border = Math.min(i, j, columns - i - 1, rows - j - 1)
        this.absorption[k] = 16 * smooth(6, 0, border)
        if (i + 1 < columns) edges.push(k, k + 1)
        if (j + 1 === rows) continue
        const below = k + columns
        edges.push(k, below)
        if (i + 1 === columns) continue
        if (j & 1) {
          edges.push(k, below + 1)
          faces.push(k, k + 1, below + 1, k, below + 1, below)
        } else {
          edges.push(k + 1, below)
          faces.push(k, k + 1, below, k + 1, below + 1, below)
        }
      }
    }
    this.edges = new Uint32Array(edges)
    this.faces = new Uint32Array(faces)
  }

  get active() { return this.moving }

  disturb(x: number, y: number, strength = 1, radius = .17) {
    if (![x, y, strength, radius].every(Number.isFinite) || radius <= 0) {
      throw new RangeError('Expected finite coordinates and a positive radius')
    }
    const r = Math.max(this.spacing * .55, radius)
    const force = clamp(strength, -4, 4) * 8
    for (let i = 0; i < this.count; i++) {
      const dx = this.x[i] - x, dy = this.y[i] - y
      const d = (dx * dx + dy * dy) / (r * r)
      if (d < 6) this.velocity[i] = clamp(this.velocity[i] + force * Math.exp(-d), -24, 24)
    }
    this.moving = true
  }

  reset() {
    this.velocity.fill(0)
    this.displacement.fill(0)
    this.accumulator = 0
    this.moving = false
  }

  /** Advance in seconds. Damping and propagation are measured per second. */
  advance(dt: number, damping = 3, propagation = 1.7) {
    if (!Number.isFinite(dt) || dt < 0 || dt > 60 || !Number.isFinite(damping) || !Number.isFinite(propagation)) {
      throw new RangeError('Use finite parameters and advance 0 to 60 seconds at a time')
    }
    if (!this.moving) return
    const gain = (2 / 3) * (clamp(propagation, .05, 4) / this.spacing) ** 2
    const drag = clamp(damping, .1, 16)
    const z = this.displacement, v = this.velocity, w = this.width, h = this.height
    this.accumulator += dt
    while (this.accumulator + 1e-10 >= stepTime) {
      this.accumulator -= stepTime
      // Six-neighbor Laplacian. Advance all velocities before writing positions.
      for (let j = 1; j < h - 1; j++) {
        const end = (j + 1) * w - 1
        const d = (j & 1) ? 1 : -1
        for (let k = j * w + 1; k < end; k++) {
          const lap = z[k-1] + z[k+1] + z[k-w] + z[k+w] + z[k-w+d] + z[k+w+d] - 6 * z[k]
          v[k] += stepTime * (gain * lap - 46 * z[k] - (drag + this.absorption[k]) * v[k])
        }
      }
      let peak = 0
      for (let i = w + 1; i < this.count - w - 1; i++) {
        if (i % w === 0 || i % w === w - 1) continue
        z[i] = clamp(z[i] + stepTime * v[i], -1.8, 1.8)
        peak = Math.max(peak, Math.abs(z[i]) + .05 * Math.abs(v[i]))
      }
      if (peak < .0001) {
        this.reset()
        break
      }
    }
  }
}
