# Fibril Motion for coding agents

If someone asks you to use Fibril in another app, start at [skills/fibril-motion/SKILL.md](skills/fibril-motion/SKILL.md). Its [recipes](skills/fibril-motion/references/recipes.md) and [API](docs/api.md) are local. The browser and module builds are committed. You can use them without a package manager.

## Build a first example

From this repository, create a new file with `node skills/fibril-motion/scripts/seed.mjs wave.html spring copper`. Open it in a browser. The script embeds the runtime and refuses to overwrite files. Adapt the script at the bottom of the page or integrate `dist/fibril.js` into the target project.

- Ask what a wave should express if the product state is unclear. For a working example, take an existing native control and attach a decorative canvas.
- Mount on the client, size the canvas in CSS, and call `destroy()` when removing the view. Check actual playback, interaction, resizing and reduced motion.
- For the dark orange launch look, use `palette: ['#70372c', '#ff580d', '#ffbf60'], background: '#060506'`. The opening of the film uses Corona and Tide. The star loader and progress morph live in `examples/tide.html`.
- For soft rolling rings use Spring. The tighter variation uses `preset: 'spring', pattern: 'plume', coupling: 1, backlight: 1`. Set `time: .465` for a useful first frame.

## Work on this repository

Edit `src/` for the renderer, `studio/` for the editor, `examples/` for the demos and `reel/` for the films. The package source replaces generated files in `dist/`, the root `index.html`, and the skill runtime during `pnpm run build`. Change `docs/api.md` before rebuilding the mirrored skill reference.

Install the locked dependencies with `pnpm install --frozen-lockfile`. Run `pnpm test` after engine edits. For UI work, install the optional requirements in an isolated Python environment and run `pnpm run test:browser`. Test the changed behavior with keyboard and pointer input. The film production and release steps are in [README.md](README.md).

Keep local work in ignored folders. Use the release builder’s explicit file list. Preserve MIT and font notices in distributed code and examples.
