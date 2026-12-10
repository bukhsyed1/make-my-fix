import { coarsePitch, ribbedStem, threadedStem } from './common';
import type { G, M } from './kernel';
import { bool, num, str, type GeoFn } from './types';
import type { Fit } from '../core/fit';
import type { Params } from '../core/types';

export const TPU_CUP_FLOOR = 2;
export const TPU_CUP_WALL = 1.6;

export function footPitch(p: Params): number {
  const choice = str(p, 'pitch');
  return choice === 'auto' || !choice ? coarsePitch(num(p, 'stemDia')) : Number(choice);
}

/** The stem: a real ISO-profile helical thread, or a ribbed push-in stem that grips the thread. */
export function footStem(g: G, fit: Fit, p: Params, length: number): M {
  const major = fit.peg(num(p, 'stemDia'), 'sliding');
  if (str(p, 'stemStyle') === 'ribbed') return ribbedStem(g, major, length, coarsePitch(num(p, 'stemDia')));
  return threadedStem(g, major, footPitch(p), length);
}

/**
 * 13. Fridge foot (screw-in levelling foot). Printed sole-down. Coupon: only the stem and a short
 * thread boss in a flat disc. Optional separate TPU pad (a cup the rigid foot sits in).
 */
export const fridgeFoot: GeoFn = ({ g, fit, p, mode }) => {
  const stemDia = num(p, 'stemDia');
  const stemLen = num(p, 'stemLength');
  const padR = num(p, 'padDia') / 2;
  const padH = num(p, 'padHeight');
  if (mode === 'coupon') {
    const disc = g.chamferCyl(stemDia / 2 + 5, 2, 0.4, 0.4);
    const stem = footStem(g, fit, p, Math.min(stemLen, 10)).translate([0, 0, 1.99]);
    return [{ name: 'coupon', m: disc.add(stem) }];
  }
  const tpu = bool(p, 'tpuPad');
  const bodies = [];
  let rigidR = padR;
  let rigidH = padH;
  if (tpu) {
    const radialDelta = fit.bore(0, 'snug') / 2; // snug fit growth of the cup, per side
    rigidR = padR - TPU_CUP_WALL - radialDelta;
    rigidH = Math.max(padH - TPU_CUP_FLOOR, 3);
    const rimH = Math.min(4, rigidH - 1);
    const inR = fit.bore(rigidR * 2, 'snug') / 2;
    const cup = g.chamferCyl(padR, TPU_CUP_FLOOR + rimH, 0.6, 0.4).subtract(g.cyl(inR, rimH + 1, TPU_CUP_FLOOR));
    bodies.push({ name: 'pad', m: cup.translate([padR * 2 + 6, 0, 0]) });
  }
  const pad = g.chamferCyl(rigidR, rigidH, 0.6, Math.min(1.2, rigidH * 0.2));
  // small fillet collar where the stem meets the pad
  const collar = g.cyl(stemDia / 2 + 1.5, 1.0, rigidH - 0.01, stemDia / 2 * 0.9);
  const stem = footStem(g, fit, p, stemLen).translate([0, 0, rigidH - 0.01]);
  bodies.unshift({ name: 'foot', m: g.union([pad, collar, stem]) });
  return bodies;
};
