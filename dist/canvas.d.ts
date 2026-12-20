import type { Renderer } from './scene.js';
/** Reduced-cost 2D renderer. It consumes the same simulation and cubic curves. */
export declare function canvasRenderer(ctx: CanvasRenderingContext2D): Renderer;
