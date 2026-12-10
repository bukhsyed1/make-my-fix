import { num, type GeoFn } from './types';

export const CURTAIN_SCREW = 4.5; // pan-head wood screw clearance
export const CURTAIN_WIDTH = 18;

export function curtainScrewSpacing(p: Record<string, unknown>): number {
  const v = Number(p.screwSpacing);
  return Number.isFinite(v) && v > 0 ? v : 32;
}

/**
 * 18. Curtain rod bracket. Side profile printed flat. Wall plate with two screw holes above and
 * below a tapered arm; a U cradle at the wall offset holds the rod.
 * X = out from the wall, Y = up, Z = bracket width.
 */
export const curtainBracket: GeoFn = ({ g, fit, p, mode }) => {
  const off = num(p, 'wallOffset');
  const ri = fit.bore(num(p, 'rodDia'), 'loose') / 2;
  const ro = ri + 4;
  const ss = curtainScrewSpacing(p);
  const plateH = ss + 16;
  const armTop = 4.5;
  const cy = -armTop + ro;
  const cradle = g.circle(ro).subtract(g.circle(ri)).translate([off, cy]).subtract(g.rect(off - ro - 1, cy + ri * 0.3, off + ro + 1, cy + ro + 1));
  if (mode === 'coupon') {
    const prof = cradle.add(g.rect(off - ro, -armTop, off, -armTop + 4));
    return [{ name: 'coupon', m: g.onBed(g.extrude(prof, 5)) }];
  }
  const plate = g.rect(0, -plateH / 2, 6, plateH / 2);
  const arm = g.cs([[0, -7], [off, -armTop], [off, armTop], [0, 7]]);
  const prof = g.fillet(g.csUnion([plate, arm, cradle]), 0.8);
  let m = g.extrude(prof, CURTAIN_WIDTH);
  const hr = fit.hole(CURTAIN_SCREW) / 2;
  for (const y of [-ss / 2, ss / 2]) m = m.subtract(g.teardropX(hr, 8, -1).translate([0, y, CURTAIN_WIDTH / 2]));
  return [{ name: 'bracket', m: g.onBed(m) }];
};
