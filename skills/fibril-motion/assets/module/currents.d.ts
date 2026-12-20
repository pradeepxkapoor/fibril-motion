import type { Ripple, RippleTrack } from './ripples.js';
import type { Knot } from './field.js';
import type { Filament } from './traces.js';
import type { Material, Pattern } from './settings.js';
export declare const currentCounts: {
    readonly undertow: 8;
    readonly surge: 7;
    readonly breaker: 4;
    readonly spring: 6;
    readonly plume: 6;
    readonly gyre: 4;
    readonly rain: 8;
};
export type Current = keyof typeof currentCounts;
export declare function isCurrent(p: Pattern): p is Current;
export declare function detailTime(p: Pattern, time: number): number;
type Stream = {
    kind: 'stream';
    age: number;
    id: number;
    mask: number;
    choppiness: number;
};
declare function breaker(age: number, id: number, weight: number, chop: number): {
    kind: "breaker";
    age: number;
    id: number;
    q: number;
    growth: number;
    width: number;
    depth: number;
    height: number;
    shear: number;
    twist: number;
    mask: number;
    baseX: number;
    baseY: number;
    bend: number;
    ratio: number;
    radius: number;
    chop: number;
    c: number;
    s: number;
};
type Breaker = ReturnType<typeof breaker>;
declare function jet(age: number, spec: Ripple, weight: number, chop: number, style?: 'bloom' | 'wave' | 'train' | 'spring'): {
    kind: "jet";
    age: number;
    skew: number;
    recoil: number;
    spec: Ripple;
    weight: number;
    chop: number;
    flare: number;
    lip: number;
    radius: number;
    height: number;
    mask: number;
    tilt: number;
    scale: number;
    rough: number;
    style: "spring" | "bloom" | "wave" | "train";
    cx: number;
    cy: number;
    spin: number;
    teeth: number;
};
type Jet = ReturnType<typeof jet>;
type Front = Stream | Breaker | Jet;
declare function gather(pattern: Current, time: number, chop: number, stable: boolean, track?: RippleTrack): {
    fronts: Front[];
    slots: (Front | undefined)[] | undefined;
    phase: number;
};
/** The same pressure profile controls the web, the neck and the moving tip. */
declare function model({ fronts, slots, phase }: ReturnType<typeof gather>, time: number, scale: number, chop: number, coupling: number): {
    field: (k: Knot) => void;
    trace: (f: Filament, u: number, _t: number, _v: number, index: number) => void;
    paths: number;
};
export type CurrentModel = ReturnType<typeof model>;
export declare function currentModel(m: Material, t: number, stable?: boolean, track?: RippleTrack): {
    field: (k: Knot) => void;
    trace: (f: Filament, u: number, _t: number, _v: number, index: number) => void;
    paths: number;
} | undefined;
export {};
