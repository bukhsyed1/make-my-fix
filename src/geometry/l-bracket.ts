import { MIN_WALL_LOAD } from '../core/constants';
import { clamp, num, type GeoFn } from './types';

export function bracketThickness(a: number, b: number) {
  return Math.max(MIN_WALL_LOAD, clamp(3 + Math.max(a, b) / 40, 3.5, 6));
}

/**
 * 10. L-bracket, printed on its side (L profile flat on the bed) so the corner is strong.
 * Leg A runs along +X, leg B along +Y; width is the extrusion along Z. Central gusset rib.
 */
export const lBracket: GeoFn = ({ g, fit, p, mode }) => {
  const A = num(p, 'legA');
  const B = num(p, 'legB');
  const W = num(p, 'width');
  const t = bracketThickness(A, B);
  const fr = 3;
  const profile = g.csUnion([
    g.rect(0, 0, A, t),
    g.rect(0, 0, t, B),
    g.rect(t - 0.01, t - 0.01, t + fr, t + fr).subtract(g.circle(fr).translate([t + fr, t + fr])),
  ]);
  if (mode === 'coupon') {
    const c = profile.intersect(g.rect(-1, -1, 15, 15));
    return [{ name: 'coupon', m: g.extrude(c, 6) }];
  }
  let m = g.extrude(profile, W);
  const gs = 0.45 * Math.min(A, B);
  const rib = g.extrude(g.cs([[t - 0.01, t - 0.01], [t + gs, t - 0.01], [t - 0.01, t + gs]]), t, W / 2 - t / 2);
  m = m.add(rib);
  const hd = fit.hole(num(p, 'holeDia'));
  const hx = clamp(t + gs + (A - t - gs) / 2, t + gs + hd / 2 + 1, A - hd / 2 - 2);
  const hy = clamp(t + gs + (B - t - gs) / 2, t + gs + hd / 2 + 1, B - hd / 2 - 2);
  m = m.subtract(g.teardropY(hd / 2, t + 2, -1).translate([hx, 0, W / 2]));
  m = m.subtract(g.teardropX(hd / 2, t + 2, -1).translate([0, hy, W / 2]));
  return [{ name: 'bracket', m }];
};
