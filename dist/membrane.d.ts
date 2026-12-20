export declare const stepTime: number;
/**
 * A triangular elastic sheet. The public arrays are row-major, indexed by knot.
 * Read height at any frame or use the solver alone, without a DOM or GPU.
 */
export declare class Membrane {
    readonly width: number;
    readonly height: number;
    readonly spacing: number;
    readonly count: number;
    readonly x: Float32Array;
    readonly y: Float32Array;
    readonly random: Float32Array;
    readonly displacement: Float32Array;
    readonly velocity: Float32Array;
    /** Pairs of knot indices, one per undirected connection. */
    readonly edges: Uint32Array;
    /** Three indices per triangular face. */
    readonly faces: Uint32Array;
    private readonly absorption;
    private accumulator;
    private moving;
    constructor(density?: number, seed?: number);
    get active(): boolean;
    disturb(x: number, y: number, strength?: number, radius?: number): void;
    reset(): void;
    /** Advance in seconds. Damping and propagation are measured per second. */
    advance(dt: number, damping?: number, propagation?: number): void;
}
