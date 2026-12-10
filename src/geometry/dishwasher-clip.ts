import { MIN_WALL_BORE } from '../core/constants';
import { snapRingProfile } from './common';
import { num, type GeoFn } from './types';

export const RACK_BAR_T = 3;

/**
 * 15. Dishwasher rack clip: a bar with two snap rings that click onto two parallel rack wires
 * (tine spacing apart). Profile across the wires, extruded along them by the clip length.
 * Printed bar-down. Coupon: one wire-grip slice.
 */
export const dishwasherClip: GeoFn = ({ g, fit, p, mode }) => {
  const wire = num(p, 'wireDia');
  const s = num(p, 'tineSpacing');
  const ri = fit.bore(wire, 'snug') / 2;
  const w = MIN_WALL_BORE + 0.4;
  const ro = ri + w;
  const tb = RACK_BAR_T;
  const cy = tb + ri;
  const gap = Math.max(1.4, wire * 0.72);
  const ring = (cx: number) =>
    snapRingProfile(g, cx, cy, ri, w, gap).add(g.rect(cx - ro * 0.75, tb - 0.5, cx + ro * 0.75, cy - ri * 0.6).subtract(g.circle(ri).translate([cx, cy])));
  if (mode === 'coupon') {
    const prof = g.csUnion([ring(0), g.rect(-ro - 1, 0, ro + 1, tb)]);
    return [{ name: 'coupon', m: g.onBed(g.sideProfile(prof, 5)) }];
  }
  const span = s + 2 * ro + 4;
  const prof = g.csUnion([ring(-s / 2), ring(s / 2), g.fillet(g.rect(-span / 2, 0, span / 2, tb), 0.8)]);
  return [{ name: 'clip', m: g.onBed(g.sideProfile(prof, num(p, 'clipLength'))) }];
};
