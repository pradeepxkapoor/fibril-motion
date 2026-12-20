import type { Material } from './settings.js';
export interface Camera {
    cos: number;
    sin: number;
    rollX: number;
    rollY: number;
    orbitX: number;
    orbitY: number;
    width: number;
    height: number;
    distance: number;
    target: number;
    focus: number;
}
export declare function camera(m: Material, aspect: number, time: number): Camera;
export declare function project(c: Camera, x: number, y: number, z: number): {
    x: number;
    y: number;
    depth: number;
};
/** Intersect a CSS-normalized input ray with a horizontal plane. */
export declare function unproject(c: Camera, u: number, v: number, z?: number): {
    x: number;
    y: number;
};
