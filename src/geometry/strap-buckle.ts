import type { CS, G, M } from './kernel';
import { clamp, num, type GeoFn } from './types';
import type { Fit } from '../core/fit';

export const BUCKLE_WALL = 2.0;
export const BUCKLE_PLATE = 1.6;

export interface BuckleDims {
  S: number; // strap width
  H: number; // female height
  Wf: number; // outer width
  Wc: number; // cavity width
  Hc: number; // cavity height
  Hm: number; // male thickness
  Dc: number; // cavity depth (from the mouth)
  slotW: number; // strap slot, across
  slotT: number; // strap slot, along
  barLen: number; // strap end length
}

export function buckleDims(fit: Fit, strap: number, thick: number): BuckleDims {
  const S = strap;
  const H = clamp(S * 0.3, 7, 11);
  const Wc = S + 2;
  const Wf = Wc + 2 * BUCKLE_WALL;
  const Hc = H - 2 * BUCKLE_PLATE;
  const Hm = Hc - 0.5;
  const Dc = S * 0.6 + 10;
  const slotW = fit.bore(S, 'loose');
  const slotT = fit.bore(thick, 'loose') + 0.6;
  const barLen = 2.6 + slotT + 2.0;
  return { S, H, Wf: Math.max(Wf, slotW + 4), Wc, Hc, Hm, Dc, slotW, slotT, barLen };
}

/** Strap end: a solid block with a slot the webbing loops through. Spans x in [-barLen, 0]. */
function strapEnd(g: G, d: BuckleDims, height: number): M {
  const block = g.extrude(g.rrect(d.barLen, d.Wf, 1.2).translate([-d.barLen / 2, 0]).add(g.rect(-1.3, -d.Wf / 2, 0.01, d.Wf / 2)), height);
  const slot = g.extrude(g.rrect(d.slotT, d.slotW, Math.min(0.8, d.slotT / 2 - 0.05)).translate([-2.0 - d.slotT / 2, 0]), height + 2, -1);
  return block.subtract(slot);
}

/** Male prongs in XY: two arms with outward barbs near the tips. Arms start at x=0. */
function prongs(g: G, d: BuckleDims): { cs: CS; barbFace: number; barbLen: number } {
  const Lp = d.Dc - 1;
  const a = 2.6;
  const yo = d.Wc / 2 - 0.25;
  const yi = yo - a;
  const bw = BUCKLE_WALL - 0.2;
  const barbLen = 1 + bw * 1.3;
  const xb = Lp - 2.4 - barbLen;
  const arm = (s: 1 | -1) => {
    const pts: [number, number][] = [
      [0, s * yi],
      [Lp - 0.8, s * yi],
      [Lp, s * (yi + 0.8)],
      [Lp, s * yo],
      [xb + barbLen, s * yo],
      [xb + 1, s * (yo + bw)],
      [xb, s * (yo + bw)],
      [xb, s * yo],
      [0, s * yo],
    ];
    return g.cs(pts);
  };
  return { cs: arm(1).add(arm(-1)), barbFace: xb, barbLen };
}

/**
 * 29. Side-release buckle: female housing + male with two flexing prongs. Both printed flat, side
 * by side. The housing roof bridges the cavity (Bambu printers bridge this cleanly; no supports).
 * Coupon: just the male strap end, to check the webbing slot.
 */
export const strapBuckle: GeoFn = ({ g, fit, p, mode }) => {
  const d = buckleDims(fit, num(p, 'strapWidth'), num(p, 'strapThickness'));
  if (mode === 'coupon') return [{ name: 'coupon', m: g.onBed(strapEnd(g, d, d.Hm)) }];

  const { cs, barbFace, barbLen } = prongs(g, d);
  const male = strapEnd(g, d, d.Hm).add(g.extrude(cs, d.Hm));

  // Female: mouth at x = Lf, back wall at x = 0, strap end behind it.
  const Lf = d.Dc + BUCKLE_WALL;
  let female: M = g.extrude(g.rrect(Lf, d.Wf, 1.5).translate([Lf / 2, 0]), d.H).add(strapEnd(g, d, d.H));
  female = female.subtract(g.box([BUCKLE_WALL, -d.Wc / 2, BUCKLE_PLATE], [Lf + 1, d.Wc / 2, d.H - BUCKLE_PLATE]));
  // side windows the barbs click into (the latching face sits at female x = Lf - barbFace)
  const x1 = Lf - barbFace + 0.3;
  const x0 = Lf - barbFace - barbLen - 0.6;
  female = female.subtract(g.box([x0, -d.Wf, BUCKLE_PLATE], [x1, d.Wf, d.H - BUCKLE_PLATE]));
  // lead-in at the mouth
  female = female.subtract(g.box([Lf - 0.8, -d.Wc / 2 - 0.6, BUCKLE_PLATE], [Lf + 1, d.Wc / 2 + 0.6, d.H - BUCKLE_PLATE]));

  const gap = 6;
  return [
    { name: 'female', m: female },
    { name: 'male', m: male.translate([0, d.Wf + gap, 0]) },
  ];
};
