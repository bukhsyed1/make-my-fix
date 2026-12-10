import type { G, M } from './kernel';
import { num, type GeoFn } from './types';
import type { Fit } from '../core/fit';

export const LEAF_T = 3;
export const KNUCKLE_GAP = 0.5;
export const KNUCKLES = 5;
export const HINGE_SCREW = 3.5;

interface HingeDims {
  L: number;
  W: number;
  hole: number;
  Ro: number;
  zc: number;
  seg: number;
}

function dims(fit: Fit, L: number, W: number, pin: number): HingeDims {
  const hole = fit.bore(pin, 'rotating');
  const Ro = hole / 2 + 2.0;
  const zc = Ro - 0.4; // knuckle axis; a small flat on the bed
  const seg = (L - (KNUCKLES - 1) * KNUCKLE_GAP) / KNUCKLES;
  return { L, W, hole, Ro, zc, seg };
}

/** One leaf, knuckle axis along X at y=0, plate in +Y. `own` = which knuckle segments it carries. */
function leaf(g: G, fit: Fit, d: HingeDims, own: number[], onlySeg?: number): M {
  const { L, W, Ro, zc, seg } = d;
  let plate = g.box([0, 0, 0], [L, W, LEAF_T]);
  const knuckles: M[] = [];
  for (let i = 0; i < KNUCKLES; i++) {
    const x0 = i * (seg + KNUCKLE_GAP);
    if (own.includes(i)) knuckles.push(g.cylX(Ro, seg, x0).translate([0, 0, zc]));
    else plate = plate.subtract(g.cylX(Ro + KNUCKLE_GAP, seg + 2 * KNUCKLE_GAP, x0 - KNUCKLE_GAP).translate([0, 0, zc]));
  }
  let m = g.union([plate, ...knuckles]);
  m = m.intersect(g.box([-1, -Ro - 1, 0], [L + 1, W + 1, 2 * Ro + 1]));
  m = m.subtract(g.teardropX(d.hole / 2, L + 2, -1).translate([0, 0, zc]));
  const sr = fit.hole(HINGE_SCREW) / 2;
  for (const x of [L * 0.25, L * 0.75]) {
    const y = Math.max(Ro + sr + 1.5, W * 0.62);
    m = m.subtract(g.cyl(sr, LEAF_T + 2, -1).translate([x, y, 0]));
    m = m.subtract(g.cyl(sr, sr * 1.2, LEAF_T - sr * 1.2 + 0.01, sr * 2.2).translate([x, y, 0]));
  }
  if (onlySeg !== undefined) {
    const x0 = onlySeg * (seg + KNUCKLE_GAP);
    m = m.intersect(g.box([x0 - 0.01, -Ro - 1, -1], [x0 + seg + 0.01, Ro + 6, 2 * Ro + 1]));
  }
  return m;
}

/**
 * 20. Simple hinge: two leaves with alternating knuckles, printed flat. Use a metal pin, nail,
 * screw or a length of filament of the pin diameter. Light-duty boxes and lids only.
 */
export const hinge: GeoFn = ({ g, fit, p, mode }) => {
  const d = dims(fit, num(p, 'leafLength'), num(p, 'leafWidth'), num(p, 'pinDia'));
  if (mode === 'coupon') return [{ name: 'coupon', m: g.onBed(leaf(g, fit, d, [0, 2, 4], 0)) }];
  const a = leaf(g, fit, d, [0, 2, 4]);
  const b = leaf(g, fit, d, [1, 3]).rotate([0, 0, 180]).translate([d.L, -(2 * d.Ro + 5), 0]);
  return [
    { name: 'leaf-a', m: a },
    { name: 'leaf-b', m: b },
  ];
};
