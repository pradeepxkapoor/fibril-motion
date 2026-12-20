# Fibril Motion

**[Open the studio](https://pradeepxkapoor.github.io/fibril-motion/) · [Watch the 56-second film](https://pradeepxkapoor.github.io/fibril-motion/watch/) · [Get the toolkit](https://github.com/pradeepxkapoor/fibril-motion/releases/latest/download/Fibril-Toolkit.zip) · [Read the API](docs/api.md)**

Fibril is a programmable material for the web. A bright edge moves faster than the threads underneath it. That difference turns a tap into a rolling wave, bends a logo into a loader and lets a progress ring follow real data.

<a href="https://pradeepxkapoor.github.io/fibril-motion/watch/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/opening.webp">
    <img src="docs/reel.webp" alt="A flame-orange filament wave opens into a ring and rolls into the Fibril wordmark. Play the showreel." width="960">
  </picture>
</a>

**MIT · TypeScript · WebGL 2 · Canvas 2D fallback · No runtime dependencies**

## Use it with a coding agent

Run the [Skills CLI](https://github.com/vercel-labs/skills) in your project and select your agent.

```sh
npx skills add pradeepxkapoor/fibril-motion --skill fibril-motion
```

For an agent with repository access, paste this request directly.

> Use https://github.com/pradeepxkapoor/fibril-motion. Read skills/fibril-motion/SKILL.md and use the bundled runtime. Turn my logo into an orange filament loader on a nearly black background. Make it open into a progress ring, use a real progress value and respect reduced motion. Run it and show me the result.

For a quick local sketch, clone the source and generate a self-contained page. No dependency installation is needed for this example.

```sh
git clone https://github.com/pradeepxkapoor/fibril-motion.git
cd fibril-motion
node skills/fibril-motion/scripts/seed.mjs wave.html spring copper
```

Open `wave.html`. Drag across the wave. Change the preset at the bottom of the file. The offline [skill ZIP](https://github.com/pradeepxkapoor/fibril-motion/releases/latest/download/fibril-motion-skill.zip) includes the runtime, types, recipes and starter.

## Try it live

| Make something | Start here |
| --- | --- |
| Tune 18 materials, 6 palettes and camera settings | [Studio](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Studio.html#ember) |
| Turn your own SVG into a moving outline | [Draw](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Studio.html#draw) |
| Build a button, switch, progress ring or sound control | [Components](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Studio.html#components) |
| Place and retime ripples on a looping timeline | [Ripple Score](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Ripple-Score.html) |
| Look underneath a wave, frame by frame | [Wave layers](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Wave-Layers.html) |
| Try the star loader, music player and print exports | [Tide](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Tide.html) · [Overtone](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Overtone.html) · [Posters](https://pradeepxkapoor.github.io/fibril-motion/Fibril-Posters.html) |

## Open it offline

Open [index.html](index.html) in a desktop browser. The compiled Studio is a single file and runs offline. In a toolkit download, open `Start-Here.html` to browse the finished examples. In a source checkout, run `pnpm run build` to generate the standalone pages in `release/`.

- In **Studio**, choose **Currents → Spring**. Pause and scrub to 0.08, 0.25, 0.42 and 0.8 seconds. Raise Coupling and watch how the root of each strand responds. Backlight reveals the far wall.
- In **Draw**, sketch a continuous stroke or paste an SVG path. Pick a second shape and morph between them. Use **Get code** to take the result as HTML, JavaScript or React.
- In **Components**, try a save action, switch, gain control, progress ring, motion type and activity indicator. Each has source you can copy.
- In **Ripple Score**, lay down drops, crowns, curls and swirls. Move an event across the end of the timeline. The event continues through the loop. Take the result as an editable recipe, an offline page or a silent MP4.
- In **Wave layers**, scrub through the presets or drag the divider to reveal the underlying web. Choose **High pressure** in Spring for a tighter fold.

![Studio with a live Undertow wave, controls and six current thumbnails](docs/studio.webp)

## Use the library

Download [fibril-motion-0.1.0.tgz](https://github.com/pradeepxkapoor/fibril-motion/releases/download/v0.1.0/fibril-motion-0.1.0.tgz) into your project folder, or copy it from the offline toolkit. From that folder run

```sh
npm install ./fibril-motion-0.1.0.tgz
```

Give the canvas a real size. A decorative layer can use `aria-hidden="true"`. Put actions and status text in the surrounding HTML.

```html
<canvas id="water" aria-hidden="true" style="display:block;width:100%;height:56vh"></canvas>
<button id="play">Play</button>
```

```js
import { createFibril } from 'fibril-motion'

const canvas = document.querySelector('#water')
const play = document.querySelector('#play')
const fx = createFibril(canvas, {
  preset: 'spring', time: .42, interactive: true, autoplay: false
})

play.onclick = () => {
  if (fx.playing) fx.pause()
  else fx.play()
  play.textContent = fx.playing ? 'Pause' : 'Play'
}

// When the view is removed, clear the handler and call fx.destroy().
```

For a plain page, copy `dist/fibril.global.js` next to the HTML. Replace the import with `<script src="./fibril.global.js"></script>` followed by a script that uses `Fibril.createFibril`. The ES module and CommonJS entry points also expose the engine, geometry utilities, simulation and encoder. Types are included.

## How the liquid moves

A raised thread follows four points in 3D. Its root belongs to a slower pressure wave and its lit tip can travel much farther. A shared field pulls the web toward the neck of the wave, sinks the surface just outside it and lets one shoulder fall before the other. A separate elastic membrane handles touch.

Turn the raised layer off with `crest: 0` to inspect the wave beneath it. Use `web: 0` to isolate the moving fibers. Vary `coupling`, `backlight` and `beading` independently. Read [Inside the material](docs/material.md) for the implementation, wave equations and lighting controls.

| Family | Starting points |
| --- | --- |
| Currents | `undertow`, `surge`, `breaker`, `spring`, `gyre`, `rain` |
| Controls and ribbons | `tide`, `corona`, `spiral`, `satin`, `orbit`, `signal` |
| Sculptures | `knot`, `medusa`, `twist`, `shell`, `crown`, `aurora` |

### Record an impact and export a loop

```js
import { createFibril, RippleTrack, renderClip } from 'fibril-motion'

const track = new RippleTrack([
  { at: .3, x: -.35, y: .16, height: .55, spin: .4, radius: .63 },
  { at: 2.1, x: .32, y: -.14, skew: .13, teeth: 64 },
  { at: 3.84, radius: .46, height: .42, rate: 1.23 }
], 4)

const fx = createFibril(canvas, { ripples: track, speed: 1, palette: 'kelp' })
track.tap(fx, .5, .61, { spin: -.62, radius: .54, height: .43 })

// Invoke from an export action. Clone the track to isolate later edits.
function movie() {
  const ripples = new RippleTrack(track.events, track.period)
  return renderClip({ ripples, speed: 1, palette: 'kelp' }, { seconds: 4, fps: 60 })
}
```

![Ripple Score showing two simultaneous impacts and a timeline of recorded taps](docs/score.webp)

### Turn a mark into a control

```js
import { createFibril, outline } from 'fibril-motion'

const ring = createFibril(canvas, {
  pattern: 'still', web: 0, drift: 0, background: null,
  elevation: 90, roll: 0, target: .19, value: .42,
  trace: outline('M50 0 A50 50 0 1 1 49.999 0 Z', {
    size: 1.8, width: .16, progress: true
  })
})

function setProgress(fraction) {
  ring.set({ value: fraction })
}
```

Use the same fraction to update a native `progress` element. A paused visual still needs to reflect the current state. For a transient impulse call `fx.disturb(.5, .5, 1.15)`. For a discrete material change use `fx.transition({ preset: 'gyre' }, .7)`. To bend one outline into another, combine two traces with `morph(a, b)` and drive `value`.

See the [full API](docs/api.md) and [recipes](skills/fibril-motion/references/recipes.md). The [examples](examples/) include the live audio player, a logo that becomes a progress control, printable motion posters and the editors.

## Install manually in Codex

Copy the entire [skills/fibril-motion](skills/fibril-motion/) folder, or extract the skill ZIP, into `~/.codex/skills/`. On Windows use `%USERPROFILE%\.codex\skills\`. Keep `fibril-motion/SKILL.md` exactly one folder below the skills directory. Restart Codex and try this request.

> Use $fibril-motion to build a save button. Let an ice-blue wave climb the outline on press. Keep the button keyboard-accessible and show a quiet saved state with reduced motion.

The skill includes an offline runtime, TypeScript declarations, a starter and recipes. Try the starter independently with `node skills/fibril-motion/scripts/seed.mjs wave.html spring`. The script only creates a new file.

![Undertow opening into a ring over the web](docs/undertow.webp)

## Films

[Landscape](https://pradeepxkapoor.github.io/fibril-motion/watch/#showreel) and [portrait](https://pradeepxkapoor.github.io/fibril-motion/watch/#portrait) have different edits and an original stereo score. [Spring](https://pradeepxkapoor.github.io/fibril-motion/watch/#spring) and [Undertow](https://pradeepxkapoor.github.io/fibril-motion/watch/#undertow) are silent, seamless loops. The [release](https://github.com/pradeepxkapoor/fibril-motion/releases/latest) includes downloadable movies.

## Build and verify

The checked build used Node 24 and pnpm 11. The browser tests and film tools additionally use Python 3.12 and a desktop Chrome installation with hardware-accelerated WebGL 2. Use the bundled static builds directly if you do not need these tools.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run dev
```

The local server prints the Studio URL. For the optional integration suite, install the Python packages into an isolated environment and run the following from this directory.

```sh
python -m pip install -r requirements.txt
pnpm run test:browser
pnpm run pack:library
python tools/release.py
python tests/release.py
```

To test the exported components as a consumer, run the browser and pack commands first. The integration fixture keeps React outside the library's dependencies.

```sh
python tests/consumer.py --prepare
pnpm --dir .lab/consumer install --ignore-scripts
python tests/consumer.py
```

The package build regenerates the runtime and skill assets. `pnpm run posters` refreshes the thumbnails from the library. The [film guide](reel/README.md) explains the original synth score, 4K landscape edit, portrait edit and both silent loops. The source release includes code and the small audio demo. Full-resolution videos are separate downloads.

## Production notes

Use one visible canvas per material. The runtime watches size, visibility, context restoration and the system motion preference. Give persistent animations an explicit pause control. Unmount instances with `destroy()`. For small UI elements, cap `maxPixels` or choose `quality: 'draft'`.

WebGL 2 provides depth, directional light and defocus. Canvas 2D approximates the same moving shapes with simpler strokes. Video export needs WebCodecs with AVC support in a secure browser context. Output is in memory. The library's MP4 writer creates silent video. The film pipeline mixes audio separately.

[MIT license](LICENSE) for Fibril code, original examples and score. Geist and IBM Plex Mono are distributed under their respective SIL Open Font Licenses, embedded with the fonts in the built pages. Keep the notices when redistributing. Use marks you have permission to share.
