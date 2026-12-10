import { snapRingProfile } from './common';
import type { M } from './kernel';
import { clamp, num, str, type GeoFn } from './types';

export const CRADLE_WALL = 3;
export const CRADLE_TAPER = 1.5; // the cup widens by this much (radius) from bottom to top

/**
 * 30. Shower head holder for a slide rail. Printed upright: rail axis and cradle axis both along Z,
 * so the rail clamp and the cup are plain extrusions / revolves - no overhangs.
 * Rail clamp at the origin, opening towards +Y. Cradle (open at the front, -Y) holds the handle.
 * Coupon: 6 mm slices of the clamp and the cup.
 */
export const showerHolder: GeoFn = ({ g, fit, p, mode }) => {
  const rail = num(p, 'railDia');
  const handle = num(p, 'handleDia');
  const H = mode === 'coupon' ? 6 : num(p, 'height');
  const screw = str(p, 'clamp') === 'screw';

  const ri = fit.bore(rail, screw ? 'sliding' : 'snug') / 2;
  const w = clamp(rail * 0.11, 2.2, 3.2);
  const ro = ri + w;

  let clampM: M;
  if (screw) {
    // closed ring with a slit and two ears; one M4 screw pulls it tight
    const ear = 9;
    const earW = 4;
    const ring = g.circle(ro).subtract(g.circle(ri));
    const ears = g.rect(-1 - earW, ro - 2, 1 + earW, ro + ear);
    const prof = ring.add(ears).subtract(g.circle(ri)).subtract(g.rect(-1, 0, 1, ro + ear + 1));
    clampM = g.extrude(prof, H);
    const hr = fit.hole(4) / 2;
    const zc = H / 2;
    if (H >= 2 * hr + 3) clampM = clampM.subtract(g.teardropX(hr, 2 * earW + 4, -earW - 2).translate([0, ro + ear / 2, zc]));
  } else {
    const gap = Math.max(2, rail * 0.72);
    clampM = g.extrude(snapRingProfile(g, 0, 0, ri, w, gap), H);
  }

  // cradle (cone cup) for the handle neck
  const rc0 = fit.bore(handle, 'loose') / 2;
  const rc1 = rc0 + CRADLE_TAPER;
  const rco = rc1 + CRADLE_WALL;
  const cy = -(ro + 4 + rco);
  const cupSolid = g.cyl(rco, H).translate([0, cy, 0]);
  // arm joining them
  const armW = Math.min(12, 2 * rco - 2);
  const arm = g.box([-armW / 2, cy, 0], [armW / 2, -ri - w / 2, H]);
  let m = g.union([clampM, cupSolid, arm]);
  m = m.subtract(g.cyl(ri, H + 2, -1)); // keep the rail bore clear
  // the cup: a cone that widens upward (no overhang), open at the front for the hose
  const cavity = g.cyl(rc0, H + 0.02, -0.01, rc1).translate([0, cy, 0]);
  const front = Math.min(handle * 0.72, 2 * rc0 - 2);
  const slot = g.box([-front / 2, cy - rco - 1, -1], [front / 2, cy, H + 1]);
  m = m.subtract(cavity).subtract(slot);
  return [{ name: mode === 'coupon' ? 'coupon' : 'holder', m }];
};
