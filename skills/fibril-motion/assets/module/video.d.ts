import { type Options, type Fibril } from './runtime.js';
export interface ClipOptions {
    /** Even output dimensions. Defaults to 1920 × 1080. */
    width?: number;
    height?: number;
    /** Duration in seconds, rounded to the nearest frame. */
    seconds?: number;
    /** Integer frames per second. */
    fps?: number;
    /** Target AVC bit rate in bits per second. */
    bitrate?: number;
    /** Optional per-frame input after stepping the clock. Time starts at zero. */
    update?: (fx: Fibril, elapsed: number, frame: number) => void;
    /** Completion from 0 to 1. */
    onProgress?: (fraction: number) => void;
    signal?: AbortSignal;
}
/**
 * Render a silent MP4 in a separate canvas, stepping one exact interval per frame.
 * Intended for explicit export, including in offline pages. Requires a browser
 * with a WebCodecs AVC encoder. The active preview and its clock are untouched.
 */
export declare function renderClip(options?: Options, clip?: ClipOptions): Promise<Blob>;
