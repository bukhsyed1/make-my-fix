import { segs } from './kernel';
import { num, type GeoFn } from './types';

/** M4 cabinet screws cut their own thread in a 3.3 mm hole. */
export const PULL_SCREW_PILOT = 3.3;

/**
 * 6. Drawer / cabinet pull (bar handle), printed lying on its side with a small flat,
 * so the screw bosses and bar are strong along the layers.
 * X = along the bar, Y = out from the drawer front (mounting face at y=0), Z = up on the bed.
 */
export const drawerPull: GeoFn = ({ g, fit, p, mode }) => {
  const S = num(p, 'holeSpacing');
  const P = num(p, 'projection');
  const r = num(p, 'barDia') / 2;
  const yBar = Math.max(P - r, r + 4);
  const n = segs(r);
  const legs = [-S / 2, S / 2].map((x) => g.cylY(r, yBar, 0, n).translate([x, 0, 0]));
  const bar = g.cylX(r, S, -S / 2, n).translate([0, yBar, 0]);
  const joints = [-S / 2, S / 2].map((x) => g.Manifold.sphere(r, n).translate([x, yBar, 0]));
  let pull = g.union([...legs, bar, ...joints]);
  const depth = Math.min(10, yBar - 1);
  const hr = fit.hole(PULL_SCREW_PILOT) / 2;
  for (const x of [-S / 2, S / 2]) pull = pull.subtract(g.teardropY(hr, depth + 1, -1).translate([x, 0, 0]));
  const cut = 0.15 * r * 2;
  pull = pull.intersect(g.box([-S, -1, -r + cut], [S, P + r, r + 1]));
  if (mode === 'coupon') {
    pull = pull.intersect(g.box([S / 2 - r - 1, -1, -r], [S / 2 + r + 1, Math.min(12, yBar), r + 1]));
    return [{ name: 'coupon', m: g.onBed(pull) }];
  }
  return [{ name: 'pull', m: g.onBed(pull) }];
};
