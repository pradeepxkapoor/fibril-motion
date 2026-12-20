import { type RippleTrack } from './ripples.js';
import { camera } from './camera.js';
import { type Field } from './field.js';
import { Membrane } from './membrane.js';
import { type Material, type Parameters, type Quality } from './settings.js';
import { Traces, type Trace } from './traces.js';
export interface Geometry {
    /** Modify individual knots on the elastic web after the built-in field. */
    field?: Field;
    /** Replace the built-in crest generator with a custom family of curves. */
    trace?: Trace;
    /** Number of curves for a custom trace. */
    paths?: number;
    /** Supply a timed track in place of Rain's default sequence. */
    ripples?: RippleTrack;
}
export interface Renderer {
    draw(mesh: Membrane, data: Float32Array, traces: Traces, view: ReturnType<typeof camera>, material: Material, time: number, quality: Quality): void;
    dispose(): void;
}
/** Clock, mesh and projected traces are shared between both renderers. */
export declare class Scene {
    readonly geometry: Geometry;
    mesh: Membrane;
    data: Float32Array;
    traces: Traces;
    material: Material;
    private goal;
    private tween?;
    time: number;
    constructor(options?: Parameters & Geometry);
    set(options: Parameters, seconds?: number): void;
    get transitioning(): boolean;
    seek(seconds: number): void;
    advance(dt: number): void;
    disturb(aspect: number, u: number, v: number, strength: number, radius: number): void;
    draw(renderer: Renderer, aspect: number, quality: Quality): void;
}
