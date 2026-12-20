import type { Material } from './settings.js';
import type { Knot } from './field.js';
import type { Filament } from './traces.js';
/**
 * A pressure column pokes through the pool left by an older wave. Its base
 * pinches in, then relaxes as the lip spreads. The bed is sampled in material
 * coordinates so a row can sink, turn sideways, and climb the next swell.
 */
export declare const springPeriod = 6;
export declare const springSlots: 6;
export declare function springModel(m: Material, t: number, stable: boolean): {
    field: (k: Knot) => void;
    trace: (f: Filament, u: number, _t: number, _v: number, index: number) => void;
    paths: number;
};
