import { type Geometry } from './scene.js';
import type { Material, Parameters, Quality } from './settings.js';
export { presets, palettes, defaults, resolveMaterial } from './settings.js';
export { sculptures } from './sculptures.js';
export { Membrane } from './membrane.js';
export { RippleTrack } from './ripples.js';
export type { Ripple, DropStyle } from './ripples.js';
export { outline } from './outline.js';
export { morph } from './morph.js';
export type { MorphAmount } from './morph.js';
export type { OutlineOptions, Point } from './outline.js';
export { point } from './traces.js';
export { project, unproject, camera } from './camera.js';
export type { Camera } from './camera.js';
export type { Trace, Filament, Vec3 } from './traces.js';
export type { Geometry } from './scene.js';
export type { Field, Knot } from './field.js';
export type { Material, Parameters, Pattern, Preset, Palette, PaletteName, Quality } from './settings.js';
export type Backend = 'webgl2' | 'canvas2d';
export type Options = Parameters & Geometry & {
    renderer?: Backend | 'auto';
    quality?: Quality | 'auto';
    /** Start the clock immediately when motion preferences permit. */
    autoplay?: boolean;
    /** Follow the CSS size of the canvas. Set false for manual or offline renders. */
    resize?: boolean;
    /** Pixel density for automatic resizing. Defaults to device density capped at 1.75. */
    pixelRatio?: number;
    /** Cap automatic drawing buffer area. */
    maxPixels?: number;
    /** Respect the system reduce-motion setting until an explicit play(). */
    reducedMotion?: 'system' | 'ignore';
    /** Listen on the canvas, or pass a separate host such as a native button. */
    interactive?: boolean | HTMLElement;
    /** Initial simulation time in seconds. */
    time?: number;
};
export interface Fibril {
    readonly canvas: HTMLCanvasElement;
    readonly renderer: Backend;
    readonly quality: Quality;
    readonly material: Readonly<Material>;
    readonly time: number;
    readonly playing: boolean;
    readonly reducedMotion: boolean;
    readonly transitioning: boolean;
    /** Patch the running material. Providing a preset resets unspecified material values. */
    set(patch: Parameters): void;
    /** Morph toward another configuration over a duration in real seconds. */
    transition(patch: Parameters, seconds?: number): void;
    /** Inject energy at a normalized location, with (0,0) in the upper-left corner. */
    disturb(u?: number, v?: number, strength?: number, radius?: number): void;
    play(): void;
    pause(): void;
    /** Go to an exact pattern time. Completes any transition and clears live impulses. */
    seek(seconds: number): void;
    /** Integrate the elastic state and draw once, useful with an external clock. */
    advance(seconds: number): void;
    /** Draw again without moving the clock. */
    render(): void;
    /** Set backing resolution, or measure CSS size when called without arguments. */
    resize(width?: number, height?: number): void;
    /** Capture a fresh frame, including when the animation is paused. */
    snapshot(type?: string, quality?: number): Promise<Blob>;
    destroy(): void;
}
/** Attach a single, self-contained filament scene to a canvas. */
export declare function createFibril(canvas: HTMLCanvasElement, options?: Options): Fibril;
