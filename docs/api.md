# Fibril API · 0.1

The ES module, CommonJS build and classic `window.Fibril` object expose the same functions. Importing a module is safe in a server process. Creating a running effect or a video requires a browser. Types are included in the package.

## Create a scene

```js
import { createFibril } from 'fibril-motion'

const canvas = document.querySelector('#surface')
const fx = createFibril(canvas, {
  preset: 'tide',
  time: 1.48,
  interactive: true,
  background: null
})
```

Give the canvas explicit CSS width and height. A full-size canvas needs a parent with a defined height. Use one Fibril instance per canvas. Attach it after mount and call `fx.destroy()` before removing or reusing the element. A canvas keeps its original context type for its lifetime.

### Constructor options

Pass any material values from the next section alongside these lifecycle and geometry options. Change lifecycle and geometry by recreating the instance. A custom function can also read mutable inputs captured in its closure.

| Name | Default | Behavior |
| --- | --- | --- |
| `preset` | raw defaults | Pick a named configuration. Supplied material fields override it. |
| `renderer` | `'auto'` | Try WebGL 2, then Canvas 2D when no GL context is available. Explicit `'webgl2'` or `'canvas2d'` forces a backend. |
| `quality` | `'auto'` | Auto begins balanced on GL and draft on Canvas. It can drop from balanced to draft during slow GL frames. Force `'draft'`, `'balanced'`, `'high'` or `'ultra'` for a fixed budget. |
| `time` | 0 | Initial nonnegative pattern time in seconds. |
| `autoplay` | true | Set false for manual stepping. Hidden documents and out-of-view canvases suspend scheduled draws. |
| `reducedMotion` | `'system'` | Automatic playback follows the system preference. An explicit `play()` opts in. `'ignore'` is useful for controlled offline rendering. |
| `resize` | true | Measure the CSS size, watch resize events and update backing pixels. False keeps the existing canvas dimensions. |
| `pixelRatio` | device ratio capped at 1.75 | Automatic pixel density. A supplied positive value overrides the default cap. |
| `maxPixels` | 2,800,000 | Area budget for automatic sizing. Explicit width and height bypass it. |
| `interactive` | false | True listens on the canvas. An HTML element redirects normalized pointer events to its bounds. No scroll behavior is changed. |
| `field` | built-in | Modify each knot of the web before elastic motion. |
| `trace` | built-in | Replace the preset's raised filaments. For a trace alone use `web: 0`. |
| `paths` | 1 | Integer from 1 to 32 for a custom trace. |
| `ripples` | absent | A mutable `RippleTrack` replaces the Rain preset's timed events. With neither a preset nor a pattern specified, creating with a track defaults to Rain at speed 1. |

### Materials

`resolveMaterial(options, base = defaults)` returns a complete material. A named preset always replaces the base. `fx.set({ preset: 'orbit', background: null })` resets the material to Orbit and keeps transparency. Omit `preset` to patch only listed values. Numeric settings clamp to the ranges below. Invalid names, non-finite numbers and invalid color strings throw.

| Preset | Pattern | Useful starting point |
| --- | --- | --- |
| `undertow` | `undertow` | A 12-second loop. Crossed waves, a twisting fold, then an expanding ring. Pause at `time: 5.62`, `7.5` or `9.1`. |
| `surge` | `surge` | Choppy traveling fronts, pulled sideways by the flow. |
| `breaker` | `breaker` | A coral seam rolls over and collapses one shoulder at a time. |
| `spring` | `spring` | A soft, rounded crest rolls out from the center of the receding wave. Six seconds of pattern time play in eight seconds by default. Try `time: .465`. |
| `gyre` | `gyre` | Violet pressure waves with a rotating, uneven rim. |
| `rain` | `rain` | Small overlapping impacts. Supply `ripples` for your own sequence. |
| `tide` | `swell` | Breaking cyan waves. Try `time: 1.48`. |
| `corona` | `burst` | A bud growing into a radial flare. Try `time: .205`. |
| `spiral` | `vortex` | Three rotating arms gathering toward the center. |
| `satin` | `veil` | Peach folds with a trailing hem. |
| `orbit` | `halo` | Overlapping illuminated loops for waiting states. |
| `signal` | `ribbon` | Three ribbons receiving a level through `value`. |
| `knot` | `knot` | A silver curve crossing itself in depth. |
| `medusa` | `medusa` | A double-walled breathing bell. |
| `twist` | `twist` | Two offset helices. |
| `shell` | `shell` | A fluted indigo surface. `value` opens the rim. |
| `crown` | `crown` | A pleated orange rosette. `value` offsets the fold. |
| `aurora` | `aurora` | Three curtains of light. `value` changes their lift. |

For a tighter high-pressure wave, use `{ preset: 'spring', pattern: 'plume', coupling: 1, backlight: 1, aperture: 2.18, turbulence: .17 }`. Its six uneven pulses share Spring’s six-second pattern period. Wave layers offers this variation in the left view.

`pattern: 'still'` supplies a resting web with no built-in crest. It can still respond to disturbances. Set `speed: 0` to freeze procedural time. To freeze every part of the scene call `pause()`.

`palette` accepts `'ice'`, `'ultraviolet'`, `'nacre'`, `'copper'`, `'kelp'`, `'pearl'` or a three-element tuple of `#rrggbb` colors from thread to tint to peak. `background` accepts one six-digit hex color or `null` for premultiplied transparency. The default is black.

| Field | Range | Interpretation |
| --- | --- | --- |
| `amplitude` | 0–2.5 | Vertical scale of the procedural motion |
| `speed` | 0–4 | Pattern seconds per elapsed second |
| `scale` | 0.25–4 | Higher values compress paths and bring wave fronts closer |
| `tension` | 0–1 | Arch of filaments between the anchors |
| `sweep` | −2–2 | How far the tips reach from the neck toward the final control |
| `fray` | 0–2 | Separation of strands within a bundle |
| `turbulence` | 0–2 | Fine structure of the pattern and tip variation |
| `web`, `crest` | 0–3 each | Strength of the underlying mesh and the crest layer |
| `silk`, `glint` | 0–4 each | Thread and light-tip intensities |
| `beading` | 0–1 | Concentrate reflected light into droplets along the threads |
| `coupling` | 0–1 | In the six currents, vary how much a wave carries the web. Also groups fibers and shades the inside of folds in WebGL. |
| `backlight` | 0–1 | Increase directional light through the far side of a raised filament wall. WebGL only. Try it with the `plume` pattern. |
| `bloom`, `aperture` | 0–3 each | Light spread and depth-of-field strength |
| `focus` | −3–3 | Signed focal offset, positive away from camera |
| `elevation` | 5–90 | Camera angle in degrees. 90 looks straight down. |
| `roll`, `orbit` | −360–360 | Screen rotation and orbit in degrees |
| `zoom` | 0.5–4 | Camera magnification |
| `drift` | 0–2 | Automatic camera motion. Set zero for UI contours. |
| `target` | −1–2 | Height the camera points toward |
| `damping` | 0.1–16 | Loss of elastic motion per second |
| `propagation` | 0.05–4 | Wave travel in world units per second |
| `density` | 0.4–2 | Relative sampling density along each mesh axis |
| `seed` | signed 32-bit | Stable variation in the knots and bundles |
| `value` | 0–1 | External signal for selected presets, callbacks, path progress and morphs |

Changing `seed` or `density` rebuilds the mesh immediately and clears impulses. Avoid changing either every frame. Transparency changes between null and a solid background are discrete. Keep those fixed during a transition for continuity.

## Instance

Read `canvas`, `renderer`, `quality`, `material`, `time`, `playing`, `reducedMotion` and `transitioning` on the returned object. `material` is a snapshot. `playing` reports the requested motion state after the preference check. The instance can be logically playing while no frames are scheduled off screen.

| Method | Behavior |
| --- | --- |
| `set(patch)` | Set material fields and interrupt any active transition. |
| `transition(patch, seconds = .65)` | Ease material fields and built-in crest geometry over elapsed seconds. With reduced motion and no explicit play, apply instantly. A paused instance needs a manual step or `play()`. |
| `disturb(u=.5, v=.5, strength=1, radius=.19)` | Inject velocity at a location in the view. Origin is the top left. Coordinates clamp to 0–1. Radius is positive in world units. Strength clamps to ±4. Advance time to see the wave. |
| `play()`, `pause()` | Start or stop scheduling. Explicit play opts into motion. |
| `seek(seconds)` | Set absolute pattern time, finish pending transitions, clear impulses and draw. |
| `advance(seconds)` | Integrate 0 to 60 seconds of real time, including speed, transitions and elasticity, then draw once. Pause before using an external clock. |
| `render()` | Draw again at the current time. |
| `resize(width?, height?)` | Set both backing dimensions in pixels or omit both to remeasure CSS. |
| `snapshot(type='image/png', quality=.95)` | Redraw and return a promise of an image Blob using the canvas encoder. |
| `destroy()` | Cancel scheduling, remove observers and listeners, and release rendering resources. Safe to call twice. |

The interactive clock caps a frame interval at 65 ms to avoid a large jump after a stall. For reproducible sequences, use manual stepping and a fixed quality, size and seed. Renderers and GPUs can produce slightly different subpixel results.

## Program a sequence of ripples

`new RippleTrack(cues = [], period?)` stores up to 32 pressure waves. Give it to `createFibril` or `renderClip` as `ripples`. The track controls the `rain` pattern. If you also supply `preset: 'rain'`, its default speed is 0.69. Use `speed: 1` for one pattern second per real second.

```js
import { createFibril, RippleTrack, renderClip } from 'fibril-motion'

const score = new RippleTrack([
  { at: .25, x: -.38, y: .1, radius: .6, height: .54, spin: .38 },
  { at: 1.6, x: .34, y: -.12, radius: .8, height: .68, skew: -.16 },
  { at: 3.82, x: -.2, y: .2, rate: 1.23, teeth: 52, roughness: .27 }
], 4)
const options = { ripples: score, speed: 1, palette: 'ice' }
const fx = createFibril(canvas, options)
function addWave(event) {
  if (!fx.playing) return
  const box = canvas.getBoundingClientRect()
  const u = (event.clientX - box.left) / box.width
  const v = (event.clientY - box.top) / box.height
  score.tap(fx, u, v, { radius: .64, height: .46, skew: .13 })
}
canvas.addEventListener('pointerdown', addWave)

async function exportLoop() {
  const ripples = new RippleTrack(score.events, score.period)
  return renderClip({ ...options, ripples, time: 0 }, { seconds: 4, fps: 60 })
}
function dispose() {
  canvas.removeEventListener('pointerdown', addWave)
  fx.destroy()
}
```

`period` is positive and in pattern seconds. If present, events wrap, including waves emitted just before the join. The camera, web and strand detail also repeat. A wave lasts `1.81 / rate` pattern seconds, so each event must fit in a period. Without a period, each event plays once. On a paused instance, seek just after an event to see it develop.

| Method or property | Effect |
| --- | --- |
| `events` | Frozen array of validated copies in insertion order. Save both `events` and `period` to reconstruct a loop. |
| `add(cue)` | Append and return a frozen cue. Throws on the 33rd insertion. |
| `tap(fx, u, v, style?)` | Record at `fx.time`. Projects normalized screen coordinates onto the resting bed at Z = 0. At capacity, replaces the oldest insertion. Returns the cue. |
| `remove(index)` | Remove by zero-based insertion index. |
| `clear()` | Empty the track without changing the period. |

Every cue property is optional. `tap` takes the appearance fields and supplies `at`, `x` and `y`. Values outside the ranges below throw.

| Cue | Default | Range and meaning |
| --- | --- | --- |
| `at` | 0 | Nonnegative pattern seconds up to `Number.MAX_SAFE_INTEGER`. Reduced modulo the period when looping. |
| `x`, `y` | 0 | −8 to 8 in pattern space on the resting bed. Positive X is right and Y is away at zero orbit. Coordinates divide by `scale` before projection. |
| `height`, `radius` | 1 | 0–3 vertical scale, 0.04–4 lateral scale |
| `rate` | 1 | 0.125–8 local time multiplier |
| `spin` | 0 | −12 to 12 radians as the rim opens |
| `skew` | 0 | −0.3 to 0.3 local seconds of angular delay. Positive delays the right edge. |
| `roughness` | 0.073 | 0–2 irregularity of the rim, also affected by material turbulence |
| `teeth` | 76 | Integer from 8 through 144 for the number of clusters |

Use `fx.disturb` for a temporary elastic wave that can decay. Use a track for a repeatable, editable crest. A tap at an oblique angle uses the resting plane, so a moving peak can appear offset from the cursor. The surface is finite. A tap close to the horizon can place its origin beyond the visible web.

## Draw a contour

`outline(source, options)` returns a `Trace`. Supply one continuous SVG path's `d` string, an SVG geometry element, or an array of `[x, y]` points in screen coordinates. SVG sampling needs the DOM. Points work in Node. The contour is centered, normalized to its longer dimension and resampled by distance. Sample each disjoint contour separately. Apply any parent SVG transforms to the coordinates first.

| Outline field | Default | Behavior |
| --- | --- | --- |
| `size` | 1.32 | Positive length of the longer dimension in world units |
| `width` | .13 | Nonnegative normal offset |
| `curl` | .18 | Tangential sweep. Negative reverses the slant. |
| `flutter` | .62 | Tip motion. Zero keeps the silhouette fixed. |
| `closed` | false | Join the last point to the first. SVG paths also honor their own close command. |
| `progress` | false | Reveal the trace from the first point through the current `value`. |

For precise flat artwork, start with `pattern: 'still', web: 0, elevation: 90, drift: 0, roll: 0, target: .19, aperture: .16`. At `zoom: 1` a square canvas covers approximately 2.72 × 2.72 world units. A wide 16∶9 surface covers approximately 2.72 × 1.53.

`morph(a, b, amount?)` interpolates two traces' cubic control points and light properties before projection. Omit `amount` to follow `value`, or pass a fixed number or `(u, time, value, index) => fraction`. Match winding and start points unless you want a twist. `sculptures` holds the six named sculpture traces.

## Custom geometry

A `Trace` gets `(fiber, u, time, value, index)`. For each position `u` from 0 through 1 along a path, assign four three-dimensional controls on `fiber` using `point(fiber.tip, x, y, z)` or direct tuple writes. Positive Y points away from the viewer at zero orbit. Z is up. The cubic runs from `root` through `knee` and `neck` to `tip`. `opacity`, `intensity`, `spread` and `shaft` start at 1. Set `shaft` from 0 to 5 for thread reflectance independent of the tip intensity in WebGL. `index` is zero-based. The object and its vectors are reused. A single path samples about `384 * density` intervals per frame.

A `Field` gets `(knot, time, value)`. Read `x`, `y` and `random`. Move the anchor using `baseX`, `baseY` and `baseZ` offsets. Shape the arc relative to that anchor using `lift`, `bendX`, `bendY`, `energy` and `opacity`. The base offsets and lift respond to `amplitude`. Lateral offsets also respond to `sweep` and `scale`. The mesh adds user input afterward. With `web: 0` no field callback runs. Keep callbacks deterministic and free of DOM reads, since a transition can sample two patterns.

`new Membrane(density = 1, seed = 42)` exposes a triangular mesh independently of the renderer. Read `width`, `height`, `spacing`, `count`, `x`, `y`, `random`, `edges`, `faces`, `velocity`, `displacement` and `active`. Use `disturb(x, y, strength = 1, radius = .17)` in world coordinates, `advance(seconds, damping = 3, propagation = 1.7)` and `reset()`. The solver uses 120 fixed steps per second, an absorbing border and a small rest threshold.

`camera(material, aspect, time)` returns the lens for a resolved material. `project(view, x, y, z)` returns normalized screen `x`, `y` and signed `depth`. `unproject(view, u, v, z = 0)` intersects a screen ray with a horizontal plane. Intersections beyond the horizon are clamped.

## Render a clip

`renderClip(options, clip)` returns a promise of a silent H.264 MP4 Blob using a fresh detached canvas. Call it from an explicit export action in a browser with a WebCodecs AVC encoder. The runtime includes the MP4 container writer. No frames are uploaded. It starts with the supplied material and `time`. Existing pointer history is independent of this new instance.

```js
const file = await renderClip({ preset: 'knot', time: .2 }, {
  width: 1080, height: 1080, seconds: 4, fps: 60,
  update(fx, elapsed, frame) {
    if (frame === 45) fx.transition({ palette: 'nacre' }, .6)
  },
  onProgress: fraction => console.log(Math.round(fraction * 100))
})
```

Defaults are 1920 × 1080, four seconds, 60 fps and high quality. Supply even dimensions from 2 to 8192, an integer `fps` from 1 to 120, optional `bitrate` in bits per second and an optional `AbortSignal` as `signal`. Device encoding limits vary. Frames round to the nearest whole count, with an upper bound of 36,000 per call. Output is kept in memory. The optional `update` callback runs after stepping and before encoding each frame. Elapsed seconds and the frame index start at zero. The output has an opaque background. Use PNG snapshots for transparent work.

To fit a loop into a target duration, use `speed = period / seconds`. The period is 12 for Undertow, 6 for Spring or the specified period for a repeating Rain track. Use a fixed seed, size and quality. Pick a duration that yields an integer frame count. Export frames in the half-open interval `[0, seconds)` so the join contains no duplicate frame. A change to the material, a nonperiodic callback or a live impulse can interrupt the loop.

```js
const spring = await renderClip(
  { preset: 'spring', speed: 6 / 8, time: 0 },
  { width: 1920, height: 1080, seconds: 8, fps: 60 }
)
```

## Rendering limits

WebGL 2 renders instanced strips, depth-tested webs, lens blur, highlights and bloom. Half-float buffers are preferred when available. The Canvas 2D renderer approximates the same paths and physics with strokes and points. Depth, subtle breakup and brightness differ. Use a single visible, appropriately sized canvas where possible. A large gallery can exhaust the browser's WebGL context budget.
