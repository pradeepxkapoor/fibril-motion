import type { Camera } from './camera.js';
import type { Membrane } from './membrane.js';
import { type Material, type Quality } from './settings.js';
import { type Traces } from './traces.js';
type GL = WebGL2RenderingContext;
export declare function gpu(gl: GL): {
    draw: (mesh: Membrane, data: Float32Array, traces: Traces, c: Camera, m: Material, t: number, quality: Quality) => void;
    dispose: () => void;
};
export {};
