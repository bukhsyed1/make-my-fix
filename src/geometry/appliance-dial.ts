import { boreSlice, dBore, minKnobRadius, roundBore, splineBore, type Bore } from './common';
import type { G, M } from './kernel';
import { addGrub, grubRadiusNeeded } from './knob-round-grub';
import { bool, clamp, num, str, type GeoFn } from './types';
import type { Fit } from '../core/fit';
import type { Params } from '../core/types';

export const DIAL_SPLINES = 18;

export function dialBore(g: G, fit: Fit, p: Params): Bore {
  const A = num(p, 'shaftDia');
  const type = str(p, 'shaftType');
  if (type === 'spline') return splineBore(g, fit, A, DIAL_SPLINES);
  if (type === 'round') return roundBore(g, fit, A);
  return dBore(g, fit, A, A - 1.5); // standard flat: 1.5 mm off a round shaft (6 -> 4.5)
}

/**
 * 14. Appliance knob / dial. Reuses the knob bores (D / spline / round + grub) with a dial body and
 * a grip bar. Printed back-down, front up. Pointer mark on the grip bar points +X.
 */
export const applianceDial: GeoFn = ({ g, fit, p, mode }) => {
  const bore = dialBore(g, fit, p);
  if (mode === 'coupon') return [{ name: 'coupon', m: boreSlice(g, bore) }];
  const round = str(p, 'shaftType') === 'round';
  let R = Math.max(num(p, 'dialDia') / 2, minKnobRadius(bore.r, 2));
  if (round) R = Math.max(R, grubRadiusNeeded(bore.r));
  const Hb = clamp(R * 0.55, 10, 16); // body height
  const barH = clamp(R * 0.35, 6, 12);
  const H = Hb + barH;
  let body: M = g.chamferCyl(R, Hb, 0.6, 1.5);
  const barW = clamp(R * 0.45, 7, 14);
  const barL = R * 1.7;
  const bar = g.extrude(g.rrect(barL, barW, barW / 2 - 0.01), barH + 0.01, Hb - 0.01);
  body = body.add(bar);
  const depth = Math.min(Hb + barH - 3, 14);
  body = body.subtract(g.extrude(bore.cs, depth + 1, -1));
  body = body.subtract(g.cyl(bore.r + 0.7, 0.8, -0.01, bore.r - 0.1)); // lead-in
  if (round) body = addGrub(g, body, bore, R, Math.min(depth * 0.5, Hb - 4), H, false);
  if (bool(p, 'pointer')) {
    const x1 = barL / 2 - 1.5;
    const notch = g.extrude(g.cs([[x1 - 6, -1], [x1, 0], [x1 - 6, 1]]), 1.2, H - 0.8);
    const edgeMark = g.box([R - 1.2, -0.6, Hb - 1.6], [R + 1, 0.6, Hb + 0.5]);
    body = body.subtract(notch).subtract(edgeMark);
  }
  return [{ name: 'dial', m: body }];
};
