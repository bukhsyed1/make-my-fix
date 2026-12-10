import type { CS, G } from './kernel';
import { num, type GeoFn } from './types';

export const CORNER_WALL = 2.4;

/** Square region [o, far] x [o, far] with the corner at (o, o) rounded by r. */
function roundedCorner(g: G, o: number, far: number, r: number): CS {
  const rr = Math.max(0.3, r);
  return g.csUnion([g.rect(o + rr, o, far, far), g.rect(o, o + rr, far, far), g.circle(rr).translate([o + rr, o + rr])]);
}

/**
 * 24. Corner protector / edge cap. Plan view: the panel corner is at the origin, panel in x,y >= 0.
 * The cap is printed standing on its diagonal face, so the slot is vertical and nothing needs support.
 */
export const cornerProtector: GeoFn = ({ g, fit, p, mode }) => {
  const w = CORNER_WALL;
  const gap = fit.bore(num(p, 'panelThickness'), 'snug');
  const L = num(p, 'legLength');
  const r = num(p, 'radius');
  const H = gap + 2 * w;
  const diag = mode === 'coupon' ? 12 : L * 1.25;
  const big = L + 50;
  const half = g.cs([[-big, -big], [diag + big, -big], [-big, diag + big]]); // x + y <= diag
  const outer = roundedCorner(g, -w, L, r + w).intersect(half);
  const slot = roundedCorner(g, 0, big, r);
  let m = g.extrude(outer, H).subtract(g.extrude(slot, gap, w));
  m = m.rotate([0, 0, -45]).rotate([0, 90, 0]);
  return [{ name: mode === 'coupon' ? 'coupon' : 'protector', m: g.onBed(m) }];
};
