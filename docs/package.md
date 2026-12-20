# Fibril Motion

[Studio](https://pradeepxkapoor.github.io/fibril-motion/) · [Source and agent skill](https://github.com/pradeepxkapoor/fibril-motion)

A browser material for reactive filaments, liquid wave fronts, SVG marks and kinetic controls. Includes TypeScript declarations, an ES module, CommonJS, a classic browser script and source. No runtime dependencies.

```js
import { createFibril } from 'fibril-motion'

const canvas = document.querySelector('canvas')
const surface = createFibril(canvas, {
  preset: 'spring', interactive: true, time: .42
})
surface.disturb(.5, .58, 1.1)
// On unmount, call surface.destroy().
```

Give your canvas a width and height in CSS. Create the effect after mounting the element. Keep controls and text accessible in HTML and provide a pause control for persistent motion.

Use `undertow` for a 12-second liquid sequence, `spring` for a repeating crown, `rain` with a `RippleTrack` to arrange impacts, or `outline(path)` to follow a mark. Use `fx.set` for continuous values and `fx.transition` for changes between materials. WebGL 2 provides depth and soft focus, with a simplified Canvas 2D fallback.

[API, options, geometry and video export](docs/api.md) · [MIT license](LICENSE)
