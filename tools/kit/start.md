# Start with a wave

[Open Studio](Fibril-Studio.html) to preview all 18 materials. Choose Spring, pause and scrub through its first second. Try three controls in sequence. Increase **Coupling** to pull the web along with the crest. Increase **Beading** to break the smooth light into droplets. Change **Backlight** to see how much light passes through the fold.

![Studio showing Undertow and the material controls](studio.webp)

## Use the tools

- **[Wave layers](Fibril-Wave-Layers.html)** shows the web and raised strands side by side. Switch on Wipe and drag the divider. Try High pressure in Spring or turn off coupling in Breaker.
- **[Ripple Score](Fibril-Ripple-Score.html)** records waves on a 4, 8, 12 or 16 second loop. Tap the surface and drag the timeline marks to retime them. Use the arrow keys on a selected mark for fine adjustments. Delete removes it. Undo restores it.
- **[Draw](Fibril-Studio.html#draw)** turns a continuous stroke or SVG path into a material. Blend two contours, then take the result as HTML, ESM or a React component.
- **[Components](Fibril-Studio.html#components)** has six working controls with source. Keep controls accessible in HTML and treat the canvas as the visual layer.
- **[Overtone](Fibril-Overtone.html)** connects a playing track to the light. **[Posters](Fibril-Posters.html)** exports custom titles as PNGs. **[Tide](Fibril-Tide.html)** turns a waiting mark into a progress indicator.

## Install the library

Work from the extracted toolkit folder. A plain page can load the included classic script without a package manager.

```html
<canvas id="water" aria-hidden="true" style="display:block;width:100%;height:60vh"></canvas>
<button type="button" id="motion">Play</button>
<script src="./fibril.global.js"></script>
<script>
  const canvas = document.getElementById('water')
  const button = document.getElementById('motion')
  const fx = Fibril.createFibril(canvas, {
    preset: 'spring', time: .42, autoplay: false, interactive: true
  })
  button.onclick = () => {
    if (fx.playing) fx.pause()
    else fx.play()
    button.textContent = fx.playing ? 'Pause' : 'Play'
  }
</script>
```

For a bundled application, copy the included npm archive into your project and install it from there.

```sh
npm install ./fibril-motion-0.1.0.tgz
```

```js
import { createFibril } from 'fibril-motion'
const fx = createFibril(canvas, { preset: 'undertow', interactive: true })
```

Run this in a mounted view. Call `fx.destroy()` on unmount. The automatic clock respects the system motion preference and suspends while the canvas is outside the viewport.

## Install the skill

If your coding agent supports Agent Skills, choose it in the installer. Run the command from the project where you want to use Fibril.

```sh
npx skills add pradeepxkapoor/fibril-motion --skill fibril-motion
```

For an agent that reads files directly, point it to `skills/fibril-motion/SKILL.md` in the source and ask it to follow the local starter and recipes. No installation is required for that workflow.

For manual installation in Codex, extract `fibril-motion-skill.zip`. Place the entire `fibril-motion` directory inside `~/.codex/skills/`. On Windows, use `%USERPROFILE%\.codex\skills\`. The resulting file should be `.codex/skills/fibril-motion/SKILL.md`. Restart Codex to discover the skill.

> Use $fibril-motion to turn my SVG outline into a progress control. Keep my label in HTML. Let the rim roll into a small wave when the task completes, and give me an offline demo.

The skill contains both browser and module builds. You can run its offline starter directly from the extracted skill directory.

```sh
node scripts/seed.mjs new-example.html spring
```

## Take the code or a film

**Get code** saves a dependency-free HTML file or a snippet to use in your application. The library uses WebGL 2 with a simpler Canvas 2D fallback. PNG snapshots preserve a transparent background. Silent H.264 export requires a browser with a WebCodecs AVC encoder. Desktop Chrome was used for these renders.

Unzip `Fibril-Source.zip` for the TypeScript source, motion measurements, tests, example pages and the film renderer. Full-resolution films are separate downloads. The source, original examples and music are MIT licensed. Font licenses accompany the embedded fonts.
