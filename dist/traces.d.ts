import { type CurrentModel } from './currents.js';
import { type Material } from './settings.js';
import type { Membrane } from './membrane.js';
export type Vec3 = [number, number, number];
/** One cubic filament from its foot to its luminous tip. */
export interface Filament {
    root: Vec3;
    knee: Vec3;
    neck: Vec3;
    tip: Vec3;
    intensity: number;
    opacity: number;
    spread: number;
    /** Reflectance of the shaft, independent of the emissive tip. Defaults to 1. */
    shaft?: number;
}
/** Assign the four controls of a cubic curve for every position u along a crest. */
export type Trace = (fiber: Filament, u: number, time: number, value: number, index: number) => void;
export declare function point(p: Vec3, x: number, y: number, z: number): void;
export declare const traceWidth = 256;
export declare const traceFloats = 16;
export declare class Traces {
    data: Float32Array<ArrayBuffer>;
    paths: number;
    samples: number;
    private fiber;
    allocate(paths: number, samples: number): void;
    update(m: Material, mesh: Membrane, time: number, current?: CurrentModel, custom?: Trace, count?: number): void;
}
