# Inside the material

Try [Wave layers](../examples/waves.html) in a source checkout or open Fibril-Wave-Layers.html in the toolkit. Choose **Spring**. Drag the divider in **Wipe** to reveal the surface below the filaments. Move the timeline to see the thin, bright edge advance ahead of the web.

![Eight phases of the Spring preset as a ring rises, opens and settles](structure.webp)

## Shape the motion

| To get this effect | Try this |
| --- | --- |
| A soft, rolling wave | Start with Spring. Set the pattern time to 0.42 seconds and keep coupling low. |
| A higher, tighter rim | In Spring, choose High pressure in the left view. Raise backlight to emphasize the far wall. |
| A quieter surface behind text | Set crest to 0, use a darker palette and slow the clock. |
| Bright points on the fold | Use Crest only and raise Beading. Lower it to recover a continuous thread. |
| A traveling fold | Try Breaker and raise Coupling to move the web with the crest. |

![A draggable divider reveals the web and complete material at the same instant](layers.webp)

## Each front has a history

In [currents.ts](../src/currents.ts), a front has an age, a shape in the horizontal plane and a pressure envelope. The same front supplies the moving web and the four points of a cubic strand. For a traveling stream, evaluate the same position along its length at three moments.

| Sample | Role |
| --- | --- |
| `t − 0.360` | The trailing root still points into the last trough. |
| `t − 0.144` | A recent position tilts the neck toward the breaking edge. |
| `t` | The visible tip rolls over the neck and keeps going. |

The knee between the root and neck sets the depth of the curve. The tip can overhang the web. An angular delay across a ring changes the age of the right and left edges by different amounts. Delay fades at both ends so the rim appears and disappears continuously.

## The ring opens in two stages

A pressure wave starts small. For the ordinary ring train let `a` be its age after a short delay. Two useful radii, in pattern units, are

```text
neck = 0.016 + 1.31 a^1.32 / (1 + 0.15 a^4)
lip  = 0.015 + 2.97 a² / (a + 0.169)
```

The lip starts with almost zero outward speed. It accelerates as the neck slows. The gap between these radii stretches the near side of the sheet. In the softer Spring loop the denominator in the neck equation uses 0.28 in place of 0.15, keeping the neck closer to its source. The high-pressure variation in [spring.ts](../src/spring.ts) uses a different curve. A narrow column, six onset times, variable expansion, bank and lag make successive rims intersect the older pool at different angles.

The moving anchors are important. A wave changes `baseX`, `baseY` and `baseZ` on the web. The peak of an individual scallop uses a separate bend and lift. A small trailing ripple moves horizontally as a cosine and vertically as a sine. The quarter-cycle difference sends the anchor along a curved path. Vary `coupling` to see how this pressure transfers into the surrounding material.

## A touch has its own dynamics

The [membrane](../src/membrane.ts) is a triangular grid with six neighbors per interior vertex. A pointer hit deposits a Gaussian velocity impulse. The solver advances the velocities first and then the displacements, using fixed 1/120 s steps. For knot displacement `z`, velocity `v`, spacing `s` and propagation speed `c` the acceleration is

```text
(2/3) (c/s)² (sum of six neighbor heights − 6z)
  − 46z − (damping + border absorption) v
```

The procedural layer can seek directly to any time. The membrane stores physical state and a seek clears it. A [RippleTrack](../src/ripples.ts) stores timed waves for replay. This combination is a visual model with a damped wave solver. It does not solve the full fluid equations or conserve water volume.

## Light gives the folds a front and a back

The [renderer](../src/gl.ts) uploads knots and curve controls to textures. [WebGL shaders](../src/shaders.ts) expand them into instanced strips and small tip highlights. A shared depth image for the bed and the crest is sampled at several resolutions. This keeps a near wave from cutting a crisp hole in an out-of-focus strand. Beading concentrates light in patches tied to the length of the strand. Backlight uses the cross product of the two local surface directions to estimate which side of a fold faces the lens. On the high-pressure setting the far wall lights up as the nearer fibers stretch apart.

## Keep the loop seamless

Spring has a six-second pattern period. At its default speed of 0.75, one cycle takes eight seconds of playback. Undertow runs through a twelve-second cycle at speed 1. To export a loop, render frames at 0 through (N − 1) / fps. The sample at N / fps belongs at the start of the next cycle.

Use a fixed seed and camera, and keep transient pointer impulses out of recorded loops. For timed ripples that repeat, use a track with a period. An event near the end will continue across the join.
