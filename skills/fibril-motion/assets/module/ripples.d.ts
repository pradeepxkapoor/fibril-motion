import type { Fibril } from './runtime.js';
import type { Pattern } from './settings.js';
/** Parameters of one circular wave. Times and delays are in seconds. */
export interface Ripple {
    /** Position on the resting surface. By default both coordinates are zero. */
    x?: number;
    y?: number;
    /** Emission time. */
    at?: number;
    /** Local playback rate, separate from the speed of the entire scene. */
    rate?: number;
    /** Lateral size and vertical scale, independently adjustable. */
    radius?: number;
    height?: number;
    /** Break the circular symmetry of the rising crown. */
    roughness?: number;
    /** Twist in radians, accumulated as the wave opens. */
    spin?: number;
    /** Seconds of phase lag across the opening rim. Positive delays the right edge. */
    skew?: number;
    /** Number of filament clusters around the rim. */
    teeth?: number;
}
export type DropStyle = Omit<Ripple, 'at' | 'x' | 'y'>;
/** A timed, editable sequence of pressure waves on the Rain material.
 * Time is in pattern seconds. An optional period also closes the camera and
 * the small-scale fiber motion. The track stores no pixels or frame history.
 */
export declare class RippleTrack {
    private cues;
    readonly period?: number;
    constructor(cues?: readonly Ripple[], period?: number);
    get events(): readonly Readonly<Ripple>[];
    private check;
    /** Insert a cue in surface coordinates. Up to 32 cues fit in one track. */
    add(event: Ripple): Readonly<Ripple>;
    /** Record a tap in normalized canvas coordinates, with the origin at top left.
     * At capacity, the oldest insertion makes way for the new one.
     */
    tap(fx: Pick<Fibril, 'canvas' | 'time' | 'material'>, u: number, v: number, style?: DropStyle): Readonly<Ripple>;
    remove(index: number): void;
    clear(): void;
}
/** The lens for a repeating track must return to its initial pose as well. */
export declare function viewTime(pattern: Pattern, time: number, track?: RippleTrack): number;
