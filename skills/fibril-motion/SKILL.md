---
name: fibril-motion
description: Design, code, and tune reactive filament materials with Fibril for web interfaces, SVG marks, generative artwork, and motion clips. Use for Fibril projects or requests for luminous threads, liquid waves of particles, programmable ripples, a moving woven surface, or a crest of fibers responding to input. Skip general CSS animation work.
---

# Fibril Motion

Turn the requested behavior into a working material. Keep the interaction, typography and layout specific to its host application. Deliver the running example or integrated change and its editable source.

## Pick an integration

- Check the project's package manifest and existing UI conventions. Reuse `fibril-motion` if installed.
- For a quick offline sketch, run `node <skill>/scripts/seed.mjs <new-page.html> undertow`. Replace the two names to try another effect. Edit the generated document after the runtime script. The script creates one new file without overwriting an existing one.
- For a plain page, copy `assets/fibril.global.js` next to it. Include the script before accessing `window.Fibril`. The MIT license is embedded.
- For a bundled project, copy the whole `assets/module` directory into the project's source tree as `vendor/fibril` and import from `./vendor/fibril/fibril.js` using the appropriate relative path. Keep its types and license. The skill works offline and needs no registry or CDN.
- For a component framework, call `createFibril` after the canvas mounts on the client. Return `() => fx.destroy()` from the effect or its equivalent. Patch the running instance as props change.

```html
<canvas id="light" aria-hidden="true" style="display:block;width:100%;height:56vh"></canvas>
<script src="./fibril.global.js"></script>
<script>
  const fx = Fibril.createFibril(document.querySelector('#light'), {
    preset: 'undertow', interactive: true, time: 5.62
  })
</script>
```

## Shape the motion

1. Decide what the light communicates. Choose one main driver such as a pointer, progress, a pressed state, elapsed time or a measured audio level. Pair it with a visual change the user can read. Leave space around text and focus indicators.
2. For liquids, start with `undertow` for the full wave sequence, `surge` for crossed currents, `breaker` for a rolling seam, `spring` for a peak opening into a bright rim, `gyre` for a spiral or `rain` for a timed sequence. Give `rain` a `RippleTrack` to record, seek or loop impressions. Use `tide` for rolling fronts, `corona` for a radial flare, `spiral` for a vortex, `satin` for folds, `orbit` for a waiting ring and `signal` for a driven waveform. Use `knot`, `medusa`, `twist`, `shell`, `crown` or `aurora` for an isolated sculpture.
3. Frame the subject first with `elevation`, `roll`, `target` and `zoom`. Change `amplitude`, `speed`, `tension` and `sweep` to give it weight. Adjust `coupling` to pull the underlying web along with a wave. Try `beading` for droplets and `backlight` for thin, luminous folds. Finish with `fray`, `glint`, `aperture` and `focus`. Test at two different phases. Preserve thin dark gaps between bright tips.
4. Choose a palette such as `ice`, `kelp`, `nacre`, `ultraviolet`, `copper` or `pearl`. For a brand, supply three six-digit hex colors for shadow threads, light and peak highlights. Use `background: null` for a transparent canvas.
5. Use `fx.transition(patch, seconds)` for a discrete change and `fx.set(patch)` for a continuous control. Call `fx.disturb(u, v, strength, radius)` for a physical impulse. Use normalized screen coordinates with the origin at top left. Setting a preset resets other material fields, so include overrides in that patch.
6. For a shape, stateful control, sound input or custom trace, use [recipes](references/recipes.md). For exact option names, ranges, clocks and exports see [the API](references/api.md).

## Verify before delivery

- Run the actual result. Test the requested event, an initial and a settled frame, and a resize at the intended dimensions. Check that nothing unwanted covers text or the target of a press.
- Keep real buttons, sliders, progress indicators and status text in the DOM. For a decorative overlay use `pointer-events: none` and pass the host element to `interactive` if it should receive input. Give the canvas explicit CSS dimensions. Avoid input listeners on the entire document.
- Preserve the system motion preference. Automatic playback starts paused when requested. Keep reduced-motion UI useful with immediate state changes and no forced playback. Add an explicit pause control for persistent visible motion where appropriate.
- Check the console, teardown, and the simpler `renderer: 'canvas2d'` fallback. For many small effects, reduce pixel area or detail and mount only the visible ones.
- For a clip, use `renderClip` on an explicit export action. Fit a loop by dividing the pattern period by the desired duration for `speed`. Use 12 for Undertow, 6 for Spring and the supplied period for a repeating track. Check the decoded duration, edge framing and loop boundary. Name any missing verification or encoder limitation in the handoff.
