# Rendering the films

All shots are drawn from the library, UI source, vector artwork and typography in this project. The audio comes from oscillators, impulses and seeded noise. The renderer uses the same material data as Studio.

## Prepare

Work from the source root. The tested setup used Node 24, pnpm 11, Python 3.12, a local Google Chrome installation with WebGL 2 and an H.264 encoder, and the Python requirements below. The film renderer briefly binds a loopback port. `FIBRIL_BROWSER` selects another installed Playwright Chromium channel if it has the required capabilities.

```sh
pnpm install --frozen-lockfile
pnpm run build
python -m pip install -r requirements.txt
python reel/score.py
```

[score.py](score.py) creates `.lab/film/score.wav`, `levels.json` and `grid.json`. It writes a 48 kHz stereo 24-bit master. The full edit uses 28 bars at 120 bpm. The waveform in the player follows level measurements of this mix. [short_score.py](short_score.py) recuts the music on bar boundaries for the portrait edit.

The audio demo already includes `examples/overtone.m4a`. To regenerate its audio from the new master, use an FFmpeg executable with AAC support, then rebuild the standalone examples.

```sh
ffmpeg -i .lab/film/score.wav -c:a aac -b:a 240k -movflags +faststart examples/overtone.m4a
node tools/examples.mjs
```

## Two silent loops

```sh
python reel/undertow.py --stills 0 2.5 5.62 7.5 9.04 9.5
python reel/undertow.py
python reel/undertow.py --spring
python reel/check_loop.py release/Fibril-Undertow.mp4
python reel/check_loop.py --seconds 8 release/Fibril-Spring.mp4
```

The script uses the public `renderClip` API and the preset clocks. Undertow is 720 frames, Spring is 480 frames. Both are 1920 × 1080 at 60 fps. Still times are pattern seconds. To get an exact still of Spring at playback time `t`, use `0.75 × t`. Keep the output width a positive multiple of 32. The join checker decodes every frame and compares the mean absolute change across the loop boundary with its immediate neighbors.

## Full cut and portrait cut

```sh
python reel/render.py --width 960 --quality balanced --stills 0.7 5 11.3 17 19.5 25 28 34 41 48 54
python reel/render.py --width 1280 --start 10 --end 14 --out .lab/film/touch.mp4
python reel/render.py --width 3840 --quality ultra --bitrate 144 --out release/Fibril-Showreel-4K.mp4
python reel/render.py --portrait --width 1920 --quality ultra --bitrate 30 --out release/Fibril-Portrait.mp4
```

The width argument is the long edge before portrait rotation. Bitrate is in Mb/s. Landscape has 3,360 frames over 56 seconds. Portrait has 1,800 frames over 30 seconds. The portrait layout, camera and pacing live in [vertical.js](vertical.js). Its [cut list](vertical.json) maps to the music. For a smaller landscape build, choose `--width 1920 --bitrate 30`. To reproduce the distributed 1080p encode from the 4K master, use FFmpeg.

```sh
ffmpeg -i release/Fibril-Showreel-4K.mp4 -vf "scale=1920:1080:flags=lanczos+accurate_rnd,format=yuv420p" -c:v libx264 -preset medium -crf 16.6 -g 120 -threads 10 -c:a copy -movflags +faststart release/Fibril-Showreel.mp4
```

The default film renderer uses WebCodecs and muxes the mixed soundtrack with the FFmpeg binary provided by `imageio-ffmpeg`. For systems that can render WebGL but lack a suitable WebCodecs encoder, use `--raw --crf 16` on `render.py`. This passes RGBA frames to libx264. A large frame buffer consumes significant memory. Start with a short clip before trying 4K. Font rasterization, GPU precision and codec choices can change pixels across platforms.

## Edit the sequence

[shots.json](shots.json) records half-open ranges in 60 fps frames. [film.js](film.js) dispatches shots to the drawing code. [workbench.py](workbench.py) captures actual Studio controls as transparent overlays on top of a live scene. Current Studio changes are reflected in future film renders.

| Time | What changes |
| --- | --- |
| 0–10 s | A pressure pulse becomes a front. Fray and focus separate the moving layers. |
| 10–18 s | Two impacts travel across a web. A stroke folds into an outline. |
| 18–26 s | A press confirms a save, a switch changes state and a ring reaches completion. |
| 26–38 s | The mix drives a player. A type mask, motion posters and a responsive album page follow. |
| 38–46 s | An edit in Studio becomes code and a reusable skill request. |
| 46–56 s | A fast series of material variations lands on the final mark. |

## Prepare the player

After rendering both edits and the two silent studies, run `python reel/web.py`. This writes a self-contained player, compact MP4 copies, chapter thumbnails, and covers in `release/watch/`. Open `index.html` in that folder. The masters remain unchanged.

## Decode and inspect

```sh
python reel/verify.py release/Fibril-Showreel-4K.mp4 --sheet
python reel/verify.py release/Fibril-Showreel.mp4 --sheet
python reel/verify.py release/Fibril-Portrait.mp4 --portrait --sheet
```

Reports and contact sheets go to `.lab/film/`. Check presentation timestamps, repeated or black frames, audio length, loudness and transitions. The last few frames of the full cut deliberately fade to black. Regenerate the score grids before using the verifier on a clean checkout.
