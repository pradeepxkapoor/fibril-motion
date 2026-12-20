# Fibril recipes

These are patterns to adapt to the host project. In a classic browser script start with `const { createFibril, RippleTrack, outline, morph, point, renderClip } = Fibril`. For modules, import the names you need from the bundled module.

## Responsive decorative hero

Place a canvas behind live text inside a container that gives it dimensions. A dark gradient behind the copy keeps even the brightest tips clear. Add a pause button on pages with persistent motion.

```css
.hero { position: relative; isolation: isolate; overflow: hidden; background: #050708 }
.hero canvas, .hero::before { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none }
.hero canvas { z-index: -2 }
.hero::before { z-index: -1; content: ""; background: linear-gradient(90deg,#050708,transparent) }
```

```js
const host = document.querySelector('.hero')
const fx = createFibril(host.querySelector('canvas'), {
  preset: 'tide', time: 1.48, background: null, interactive: host,
  roll: -11, target: .31, fray: .84, speed: .69, aperture: 1.18
})
```

Keep the subject away from dense copy on narrow screens. For a tight bud use `preset: 'corona', time: .185, speed: .46`. For a slower silk fold use `preset: 'satin', speed: .28, fray: .17`.

## Make water feel heavy

For a low camera looking through an opening wave, start with `preset: 'spring', time: .42`. Pause briefly with `autoplay: false` while composing. Compare `fx.seek(.087)`, `fx.seek(.25)`, `fx.seek(.42)` and `fx.seek(.8)`. Look for a point that grows inside the receding ring, a narrow waist and a rim with room to open.

- Set `coupling` near 1 to carry the web into the trough. Reduce it toward .25 for a crest that slides across the surface.
- Lower `turbulence` to .12–.3 and `fray` to .2–.4 for a smoother sheet. Raise `beading` toward .9 to isolate the brightest tips. Vary `backlight` to bring the far side of the rim into view on WebGL.
- If the whole canvas glows, reduce `bloom` or `glint`. Keep the water dark enough to see a bright tip against it. Avoid using independent random motion per frame.
- For a tighter plume, set `pattern: 'plume', coupling: 1, backlight: 1, turbulence: .17` over the Spring preset. For the orange launch colors, use `palette: ['#70372c', '#ff580d', '#ffbf60'], background: '#060506'`.
- A loop of Spring takes eight seconds by default. For a 15-second loop set `speed: 6/15`. For Undertow use `speed: 12/15`. Exclude transient impulses while recording a seamless loop.

## Place a wave on a beat

For a sequence the user can edit and replay, store positions and times in a track. A cue near the end continues across the join. Keep the track reference while the canvas is mounted.

```js
const track = new RippleTrack([
  { at: .06, x: -.28, y: .13, height: .42, radius: .54, skew: .14 },
  { at: .72, x: .32, y: -.18, height: .6, spin: -.85, teeth: 64 },
  { at: 2.38, radius: .88, height: .48, roughness: .38 },
  { at: 3.63, x: .6, y: .36, height: .29, radius: .38, rate: 1.3 }
], 4)
const style = { ripples: track, speed: 1, palette: 'kelp', elevation: 52 }
const rain = createFibril(canvas, style)
function onTap(event) {
  if (!rain.playing) return
  const rect = canvas.getBoundingClientRect()
  track.tap(rain, (event.clientX-rect.left)/rect.width, (event.clientY-rect.top)/rect.height,
    { height: .52, radius: .66, spin: .42, skew: .1 })
}
canvas.addEventListener('pointerdown', onTap)
function dispose() {
  canvas.removeEventListener('pointerdown', onTap)
  rain.destroy()
}
```

Give a visible recording tool a keyboard alternative and an undo control. For a paused timeline, preview with `rain.seek(cue.at + .32)`. A track takes 32 cues. If the user should control what gets discarded, check `track.events.length` before `tap`. Use `rain.disturb(u,v)` instead for temporary pressure that should vanish on replay. To export, clone the cues with `new RippleTrack(track.events, track.period)` and pass it in a copy of `style` to `renderClip` with `time: 0` and `seconds: 4`.

## A real path and a real control

Use the original continuous SVG `d`, a geometry element or a stroke of points. Keep the source label in the DOM. A near-overhead camera gives a faithful silhouette. Match the canvas aspect to the path and leave room for the light around it.

```js
const path = 'M50 11 C56 39 61 44 90 50 C61 56 56 61 50 89 C44 61 39 56 10 50 C39 44 44 39 50 11 Z'
const flat = {
  pattern: 'still', web: 0, background: null,
  roll: 0, elevation: 90, target: .19, drift: 0, aperture: .22,
  fray: .61, density: .95, bloom: .69
}
const mark = createFibril(document.querySelector('#mark'), {
  ...flat, trace: outline(path, { size: 1.77, width: .17, curl: .26, flutter: .36 })
})
```

For a loader, use a decorative canvas inside a status region with visible status text. Clear the busy state when work completes. For a toggle or bookmark, pass the button as `interactive` when creating the material or send a deliberate impulse on activation.

```js
const button = document.querySelector('#save')
button.addEventListener('click', () => {
  const active = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed', String(active))
  button.querySelector('span').textContent = active ? 'Saved' : 'Save'
  mark.transition({ palette: active ? 'kelp' : 'ice' }, mark.playing ? .28 : 0)
  if (mark.playing) mark.disturb(.5, .68, 1.12, .24)
})
```

For a multi-stroke mark, use one trace per continuous path. `outline` centers each stroke separately. To preserve relative positioning across strokes, first normalize into one shared coordinate space, then offset their four controls in a custom trace.

## Drive an exact value

The ring starts at 12 o'clock and travels clockwise. Use a square canvas with a native `progress` element or labeled range. Keep progress linear in the supplied value. No polling timer is needed.

```js
const range = document.querySelector('input[type=range]')
const output = document.querySelector('output')
const ring = createFibril(document.querySelector('#ring'), {
  ...flat, palette: 'ultraviolet', value: range.valueAsNumber / 100,
  trace: outline('M50 0 A50 50 0 1 1 49.999 0 Z', {
    size: 1.86, width: .18, curl: .22, flutter: .37, progress: true
  })
})
function sync() {
  output.value = range.value + '%'
  ring.set({ value: range.valueAsNumber / 100 })
}
range.addEventListener('input', sync)
sync()
```

## Morph without crossfading

Give two outlines the same start direction and winding for a clean fold. Swap winding to produce a twist. With the default blend, `fx.set({ value: 0 })` shows the first trace and `fx.transition({ value: 1 }, .75)` moves to the second.

```js
const a = outline('M50 0 A50 50 0 1 1 49.999 0 Z', { size: 1.57 })
const b = outline('M50 0 Q50 50 100 50 Q50 50 50 100 Q50 50 0 50 Q50 50 50 0 Z', { size: 1.74 })
const fx = createFibril(canvas, { ...flat, value: 0, trace: morph(a, b) })
```

For a continuous traveling blend, pass `(u,t) => .5 - .5 * Math.cos(1.83*t - .48*Math.sin(2*Math.PI*u))` as the third argument to `morph`.

For a loader that becomes a progress ring, give the slider and the shape transition separate inputs. Keep `value` for the morph, and close over the slider value in the ring trace.

```js
let progress = .32
const circle = outline('M50 0 A50 50 0 1 1 49.999 0 Z', { size: 1.74, progress: true })
const trace = morph(outline(path, { size: 1.74 }), (f,u,t) => circle(f,u,t,progress,0))
const loader = createFibril(canvas, { ...flat, value: 0, trace })
loader.transition({ value: 1 }, .6)
// On slider input, update progress and call loader.render() if paused.
```

## Let audio drive a ribbon

Reuse an existing Web Audio analyser on a track the user starts. Use a moderate FFT size such as 1024 and create the typed arrays once. Sample while playing. Cancel the callback on pause, unmount and when the document hides. Never force audio playback.

```js
const fx = createFibril(canvas, { preset: 'signal', value: 0, background: null })
const buffer = new Float32Array(analyser.fftSize)
let envelope = 0
function drawLevel() {
  analyser.getFloatTimeDomainData(buffer)
  let energy = 0
  for (const x of buffer) energy += x * x
  const level = Math.min(1, 3.7 * Math.sqrt(energy / buffer.length))
  envelope = Math.max(level, envelope * .86)
  if (fx.playing) fx.set({ value: envelope, glint: .75 + envelope, amplitude: .59 + envelope * .56 })
}
```

## Invent a trace

Trace callbacks write into an object reused across samples. Write world coordinates directly and keep the math inexpensive. For a compact light sculpture, bring the dark roots toward the center and let the bright tips curl outward.

```js
function petals(f, u, t, value) {
  const a = u * Math.PI * 2
  const r = .61 + (.07 + .2*value) * Math.sin(5*a + 2*t)
  const put = (p, angle, radius, z) => point(p, radius*Math.cos(angle), radius*Math.sin(angle), z)
  put(f.root, a-.84, .095, .05)
  put(f.knee, a-.61, .34, .29)
  put(f.neck, a-.17, r+.09, .66)
  put(f.tip, a, r, .41+.11*Math.cos(3*a-t))
  f.intensity = .7 + .43*Math.sin(6*a+2.1*t)
}
const fx = createFibril(canvas, {
  pattern: 'still', trace: petals, elevation: 68, web: 0,
  zoom: .98, palette: 'nacre', interactive: true, speed: .58
})
```

For an elastic web, try a `field` callback instead. Keep `web: 1`, set `pattern: 'still'`, and write a smooth height and energy per knot. The damped impulse solver adds the user's touch after your changes.

## Export a clip

Call from an explicit export action. Video is silent. Transient pointer waves from a running canvas can be restaged in `update` with a frame number. Revoke the download URL once the browser has had time to take it.

```js
const blob = await renderClip({ preset: 'corona', time: .06, speed: .54 }, {
  width: 1920, height: 1080, fps: 60, seconds: 4,
  update(fx, elapsed, frame) { if (frame === 30) fx.disturb(.53, .46, 1.6) }
})
const link = document.createElement('a')
link.href = URL.createObjectURL(blob)
link.download = 'material.mp4'
link.click()
setTimeout(() => URL.revokeObjectURL(link.href), 30000)
```

With no AVC support, supply a runnable page or use a frame-by-frame capture tool already in the project. For an exact still call `await fx.snapshot()`. A paused static component should still communicate its current status without the animation.
