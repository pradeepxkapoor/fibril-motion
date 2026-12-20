import type { CurrentModel } from './currents.js';
import { Membrane } from './membrane.js';
import type { Material } from './settings.js';
/**
 * Modified in place once per knot by a custom field. Coordinates are on the
 * undeformed bed. Positive Y goes away from the camera at orbit zero.
 */
export interface Knot {
    readonly x: number;
    readonly y: number;
    readonly random: number;
    /** Offset of the anchor itself, before the local bend and lift. */
    baseX: number;
    baseY: number;
    baseZ: number;
    lift: number;
    bendX: number;
    bendY: number;
    energy: number;
    opacity: number;
}
export type Field = (knot: Knot, time: number, value: number) => void;
export declare const stride = 12;
export declare const textureWidth = 384;
export declare function storage(mesh: Membrane): Float32Array<ArrayBuffer>;
export declare function evaluate(mesh: Membrane, data: Float32Array, m: Material, time: number, phase: number, current?: CurrentModel, field?: Field): void;
