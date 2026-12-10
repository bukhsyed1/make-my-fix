import type { G, M, Vec2 } from './kernel';
import { num, str, type GeoFn } from './types';

/**
 * 4. Shelf pin, printed on its side so shelf load runs along the layers.
 * Print coordinates: X = pin axis (into the cabinet wall at x>0), Y = up in use, Z = across.
 */
export const shelfPin: GeoFn = ({ g, fit, p, mode }) => {
  const dp = fit.peg(num(p, 'pinDia'));
  const rp = dp / 2;
  const cut = 0.12 * dp; // small flat so the round pin lies on the bed
  const h = dp - cut;
  const pinLen = mode === 'coupon' ? Math.min(num(p, 'pinLength'), 8) : num(p, 'pinLength');
  const pin = pinX(g, rp, pinLen).translate([0, 0, rp - cut]);

  let restProfile;
  if (mode === 'coupon') {
    restProfile = g.rect(-3, -rp - 2, 0, rp);
  } else {
    const L = num(p, 'restLength');
    const spoon = str(p, 'restStyle') === 'spoon';
    const pts: Vec2[] = spoon
      ? [[0, -rp - 2], [0, rp], [-L + 2, rp], [-L + 2, rp + 1.2], [-L, rp + 1.2], [-L, rp - 2.2], [-L + 2, -rp + 0.2]]
      : [[0, -rp - 2], [0, rp], [-L, rp], [-L, rp - 2.6], [-L + 3, -rp - 2]];
    restProfile = g.cs(pts);
  }
  const rest = g.extrude(restProfile, h);
  return [{ name: mode === 'coupon' ? 'coupon' : 'pin', m: g.union([rest, pin]).intersect(g.box([-100, -100, 0], [100, 100, h])) }];
};

/** Round pin along +X with a 0.5 mm tip chamfer. */
function pinX(g: G, r: number, len: number): M {
  const c = Math.min(0.5, r * 0.3);
  const body = g.cylX(r, len - c, -0.01);
  const tip = g.Manifold.cylinder(c, r, r - c, 64).rotate([0, 90, 0]).translate([len - c - 0.01, 0, 0]);
  return body.add(tip);
}
