import { MIN_WALL_BORE } from '../core/constants';
import { snapRingProfile } from './common';
import { num, str, type GeoFn } from './types';

export const SCREW_HOLE_M4 = 4.2;

/**
 * 5. Cable clip: snap ring standing on a base. Ring is snug on the cable, never crushing it.
 * Print base-down. The cable runs along Y.
 */
export const cableClip: GeoFn = ({ g, fit, p, mode }) => {
  const cable = num(p, 'cableDia');
  const ri = fit.bore(cable, 'snug') / 2;
  const w = Math.max(MIN_WALL_BORE + 0.2, cable * 0.12 + 1.2);
  const ro = ri + w;
  const tb = 2.4;
  const cy = tb + ri;
  const gap = Math.max(1.2, cable * 0.72);
  const ring = snapRingProfile(g, 0, cy, ri, w, gap).add(g.rect(-ro * 0.75, tb - 0.5, ro * 0.75, cy - ri * 0.6).subtract(g.circle(ri).translate([0, cy])));
  const depth = mode === 'coupon' ? 5 : 8;
  // Trim anything below the base so the clip sits flat on the bed.
  const ringM = g.sideProfile(ring, depth).translate([0, -depth / 2, 0]).intersect(g.box([-100, -100, 0], [100, 100, 100]));

  if (mode === 'coupon') {
    const base = g.box([-ro - 1, -depth / 2, 0], [ro + 1, depth / 2, tb]);
    return [{ name: 'coupon', m: g.onBed(ringM.add(base)) }];
  }
  const baseW = Math.max(num(p, 'baseWidth'), 2 * ro + 2);
  const screw = str(p, 'mount') === 'screw';
  let base;
  if (screw) {
    const tab = 10;
    base = g.box([-baseW / 2, -depth / 2, 0], [baseW / 2 + tab, depth / 2, tb]);
    const hx = baseW / 2 + tab / 2;
    const hr = fit.hole(SCREW_HOLE_M4) / 2;
    const hole = g.cyl(hr, tb + 2, -1).translate([hx, 0, 0]);
    const sink = g.cyl(hr, 0.8, tb - 0.79, hr + 0.8).translate([hx, 0, 0]);
    base = base.subtract(hole).subtract(sink);
  } else {
    base = g.extrude(g.rrect(baseW, Math.max(baseW, depth), 1.5), tb);
  }
  return [{ name: 'clip', m: g.onBed(base.add(ringM)) }];
};
