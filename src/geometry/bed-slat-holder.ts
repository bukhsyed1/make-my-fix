import type { M } from './kernel';
import { num, str, type GeoFn } from './types';

export const SLAT_WALL = 2.4;
export const SLAT_END = 2.4;

/**
 * 26. Bed slat holder: a sleeve over the slat end, with a peg underneath that drops into the hole in
 * the bed rail (or a screw hole). Printed with the closed end on the bed, slat pocket opening up.
 * Print coordinates: Z = slat axis, -Y = "down" in use (peg side). The peg lies flat on the bed like
 * the shelf pin (small flat underneath), so no supports are needed.
 */
export const bedSlatHolder: GeoFn = ({ g, fit, p, mode }) => {
  const w = fit.bore(num(p, 'slatWidth'), 'sliding');
  const t = fit.bore(num(p, 'slatThickness'), 'sliding');
  const W = w + 2 * SLAT_WALL;
  const T = t + 2 * SLAT_WALL;

  if (mode === 'coupon') {
    const ring = g.extrude(g.rrect(W, T, 1.2).subtract(g.rrect(w, t, 0.4)), 6);
    const bodies = [{ name: 'coupon', m: ring }];
    if (str(p, 'mount') === 'peg') {
      const dp = fit.peg(num(p, 'pegDia'), 'sliding');
      const disc = g.chamferCyl(dp / 2 + 3, 2, 0.4, 0.4);
      const peg = g.cyl(dp / 2, 6, 1.99, dp / 2 - 0.4).translate([0, 0, 0]);
      bodies.push({ name: 'peg-test', m: disc.add(peg).translate([W / 2 + dp / 2 + 6, 0, 0]) });
    }
    return bodies;
  }

  const depth = num(p, 'pocketDepth');
  const H = SLAT_END + depth;
  let body: M = g.extrude(g.rrect(W, T, 1.2), H);
  body = body.subtract(g.extrude(g.rrect(w, t, 0.4), depth + 1, SLAT_END));
  // lead-in chamfer at the pocket mouth
  body = body.subtract(g.Manifold.extrude(g.rrect(w, t, 0.4), 0.8, 0, 0, [(w + 1.6) / w, (t + 1.6) / t]).translate([0, 0, H - 0.79]));

  if (str(p, 'mount') === 'peg') {
    const dp = fit.peg(num(p, 'pegDia'), 'sliding');
    const rp = dp / 2;
    const cut = 0.12 * dp;
    const len = num(p, 'pegLength');
    const zc = rp - cut;
    const c = Math.min(0.5, rp * 0.3);
    const pin = g.cylY(rp, len - c, 0).add(g.Manifold.cylinder(c, rp, rp - c, 64).rotate([-90, 0, 0]).translate([0, len - c, 0]));
    const placed = pin.rotate([0, 0, 180]).translate([0, -T / 2 + 0.01, zc]);
    // a 45-degree gusset under nothing - the pin sits on the bed; clip anything below z=0
    body = body.add(placed).intersect(g.box([-500, -500, 0], [500, 500, H + 1]));
  } else {
    const hr = fit.hole(num(p, 'screwDia')) / 2;
    const zc = SLAT_END + depth / 2;
    body = body.subtract(g.teardropY(hr, SLAT_WALL + 2, -T / 2 - 1).translate([0, 0, zc]));
  }
  return [{ name: 'holder', m: body }];
};
