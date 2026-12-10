import type { Bore } from './common';
import { boreSlice, knobBody, minKnobRadius, roundBore } from './common';
import type { G, M } from './kernel';
import { num, type GeoFn } from './types';

/** M3 grub screw: 3.2 mm clearance hole, M3 nut trap (5.5 mm across flats, 2.4 mm thick). */
export const GRUB = { hole: 3.2, nutAF: 5.5, nutT: 2.4, slack: 0.4 };

export function grubRadiusNeeded(boreR: number) {
  return boreR + 1.6 + GRUB.nutT + GRUB.slack + 2.0;
}

/**
 * Adds a radial M3 grub-screw hole (teardrop, prints without support) and a nut trap slot
 * entering from the open side. `fromTop` = the slot opens at z=H (face-down knobs);
 * otherwise it opens at z=0 (back-down dials).
 */
export function addGrub(g: G, body: M, bore: Bore, R: number, zHole: number, H: number, fromTop: boolean): M {
  const hole = g.teardropX(GRUB.hole / 2, R + 2, 0).translate([0, 0, zHole]);
  const xc = bore.r + 1.6 + (GRUB.nutT + GRUB.slack) / 2;
  const half = (GRUB.nutAF + GRUB.slack) / 2;
  const t = (GRUB.nutT + GRUB.slack) / 2;
  const slot = fromTop
    ? g.box([xc - t, -half, zHole - half - 0.3], [xc + t, half, H + 1])
    : g.box([xc - t, -half, -1], [xc + t, half, zHole + half + 0.3]);
  return body.subtract(hole).subtract(slot);
}

/** 3. Round-shaft knob with an M3 grub screw. Face down. */
export const knobRoundGrub: GeoFn = ({ g, fit, p, mode }) => {
  const bore = roundBore(g, fit, num(p, 'shaftDia'));
  if (mode === 'coupon') return [{ name: 'coupon', m: boreSlice(g, bore) }];
  const H = num(p, 'knobHeight');
  const R = Math.max(num(p, 'knobDia') / 2, minKnobRadius(bore.r), grubRadiusNeeded(bore.r));
  const faceT = 2;
  let body = knobBody(g, { R, H, bore, faceT });
  const zHole = faceT + (H - faceT) * 0.45;
  body = addGrub(g, body, bore, R, zHole, H, true);
  return [{ name: 'knob', m: body }];
};
