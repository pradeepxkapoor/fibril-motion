import { type Trace } from './traces.js';
export type Point = readonly [number, number];
export interface OutlineOptions {
    /** Longest dimension in world units. */
    size?: number;
    /** Amount of normal offset from the path. */
    width?: number;
    /** Tangential sweep of the fibers. Negative values reverse the slant. */
    curl?: number;
    /** Follow the material's value, starting at the first supplied point. */
    progress?: boolean;
    /** Relative free motion. Set to zero for a fixed silhouette. */
    flutter?: number;
    /** Close a polyline. SVG paths use their own geometry by default. */
    closed?: boolean;
}
/**
 * Wrap light around a continuous SVG path or a hand-drawn polyline.
 * Input coordinates use the screen convention (Y down). Arc-length
 * resampling prevents bright clumps where the pen slowed down.
 */
export declare function outline(source: string | SVGGeometryElement | readonly Point[], options?: OutlineOptions): Trace;
