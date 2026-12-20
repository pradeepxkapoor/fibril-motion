export const TAU = 2 * Math.PI
export const rad = Math.PI / 180

export function clamp(x: number, lo = 0, hi = 1) {
  return x < lo ? lo : x > hi ? hi : x
}

export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function bell(x: number) {
  return Math.exp(-x * x)
}

export function lerp(a: number, b: number, amount: number) {
  return a + (b - a) * amount
}

// Small, stable PRNG for layout only. No per-frame randomness.
export function randomSource(seed: number) {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let n = Math.imul(state ^ (state >>> 15), 1 | state)
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}
