import type { Trace } from './traces.js';
/** An amount for each point along a trace. A spatial delay makes a traveling morph. */
export type MorphAmount = (u: number, time: number, value: number, index: number) => number;
/**
 * Interpolate two sets of cubic controls in 3D before projection and lighting.
 * With no amount, drive the shape directly with the material's value.
 * Match the start points and winding of closed paths to avoid unintended twists.
 */
export declare function morph(from: Trace, to: Trace, amount?: number | MorphAmount): Trace;
