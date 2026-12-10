import type { G, M } from './kernel';
import { num, str, type GeoFn } from './types';

export const COVER_T = 1.6;

/** Cantilever latch with a 45-degree catch on its outer face. Built for a latch on the +X edge at xEdge. */
export function latch(g: G, xEdge: number, width: number, z0: number, height: number): M {
  const x1 = xEdge - 0.6;
  const x0 = x1 - 1.2;
  const zt = z0 + height;
  const arm = g.box([x0, -width / 2, z0 - 0.01], [x1, width / 2, zt]);
  const catchProfile = g.cs([[x1 - 0.01, zt - 2.2], [x1 + 0.8, zt - 1.4], [x1 + 0.8, zt - 0.5], [x1 - 0.01, zt]]);
  const bump = g.sideProfile(catchProfile, width).translate([0, -width / 2, 0]);
  return arm.add(bump);
}

/**
 * 12. Battery cover (remote controls). Outside face down. Tongue on one edge slides under the
 * case; a flexible latch on the opposite edge clicks in. Fit: snug inside the measured opening.
 */
export const batteryCover: GeoFn = ({ g, fit, p, mode }) => {
  const Lp = fit.peg(num(p, 'length'), 'snug');
  const Wp = fit.peg(num(p, 'width'), 'snug');
  const lip = num(p, 'lipHeight');
  const onEnd = str(p, 'clipSide') !== 'side';
  // local frame: latch on +X. a = along latch axis, b = across.
  const a = onEnd ? Lp : Wp;
  const b = onEnd ? Wp : Lp;
  const t = COVER_T;
  const plate = g.extrude(g.rrect(a, b, 1.5), t);
  const tongueW = Math.min(b * 0.5, 20);
  const tongue = g.box([-a / 2 - 2, -tongueW / 2, 0], [-a / 2 + 1, tongueW / 2, 1.0]);
  const lw = Math.min(8, b * 0.4);
  const clip = latch(g, a / 2, lw, t, lip + 1);
  const rails: M[] = [];
  const railLen = a - 9;
  if (railLen > 6) {
    for (const s of [-1, 1]) {
      const y1 = s * (b / 2 - 0.6);
      const y0 = s * (b / 2 - 1.6);
      rails.push(g.box([-a / 2 + 3, Math.min(y0, y1), t - 0.01], [-a / 2 + 3 + railLen, Math.max(y0, y1), t + lip]));
    }
  }
  let m = g.union([plate, tongue, clip, ...rails]);
  if (mode === 'coupon') {
    m = m.intersect(g.box([a / 2 - 10, -b, -1], [a, b, 50]));
    return [{ name: 'coupon', m: g.onBed(m) }];
  }
  return [{ name: 'cover', m: g.onBed(m) }];
};
