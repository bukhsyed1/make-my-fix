import { MIN_WALL_BORE } from '../core/constants';
import type { Fit } from '../core/fit';
import { segs, type CS, type G, type M, type Vec2 } from './kernel';
import { clamp } from './types';

export interface Bore {
  cs: CS;
  /** Outer radius of the bore. */
  r: number;
  label: string;
}

/** Round bore for a shaft of diameter A. */
export function roundBore(g: G, fit: Fit, A: number): Bore {
  const d = fit.bore(A);
  return { cs: g.circle(d / 2), r: d / 2, label: `round bore ${d.toFixed(2)} mm` };
}

/**
 * D-shaped bore. B is the across-flat measurement of the shaft (e.g. 4.5 on a 6 mm shaft).
 * The flat grows by the same fit delta as the diameter. Flat faces +X.
 */
export function dBore(g: G, fit: Fit, A: number, B: number): Bore & { across: number } {
  const d = fit.bore(A);
  const r = d / 2;
  const delta = d - A;
  const across = clamp(B + delta, d * 0.5, d - 0.2);
  const cut = g.rect(-r - 1, -r - 1, -r + across, r + 1);
  return { cs: g.circle(r).intersect(cut), r, across, label: `D bore ${d.toFixed(2)} mm, flat ${across.toFixed(2)} mm` };
}

/** Splined (knurled) bore: grooves for the shaft's teeth. */
export function splineBore(g: G, fit: Fit, A: number, teeth: number): Bore {
  const ro = fit.bore(A) / 2;
  const depth = clamp(A * 0.07, 0.3, 0.6);
  const ri = ro - depth;
  const n = Math.round(clamp(teeth, 6, 48));
  const pts: Vec2[] = [];
  const per = (2 * Math.PI) / n;
  const at = (r: number, a: number): Vec2 => [r * Math.cos(a), r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a0 = i * per;
    pts.push(at(ro, a0), at(ro, a0 + 0.4 * per), at(ri, a0 + 0.5 * per), at(ri, a0 + 0.9 * per));
  }
  return { cs: g.cs(pts), r: ro, label: `${n}-tooth spline bore ${(ro * 2).toFixed(2)} mm` };
}

/** Minimum knob radius for a strong wall around a bore. */
export function minKnobRadius(boreR: number, extra = 0) {
  return boreR + MIN_WALL_BORE + 0.8 + extra;
}

export interface KnobOptions {
  R: number;
  H: number;
  bore: Bore;
  faceT?: number;
  pointer?: boolean;
  grip?: boolean;
}

/** Knob printed face-down: face on the bed (z=0), bore opening at the top. Pointer faces +X (the D flat side). */
export function knobBody(g: G, o: KnobOptions): M {
  const faceT = o.faceT ?? 2;
  const R = Math.max(o.R, minKnobRadius(o.bore.r));
  const H = o.H;
  let body = g.chamferCyl(R, H, 0.6, Math.min(1.2, H * 0.08));
  if (o.grip !== false) {
    const n = Math.max(12, Math.round((2 * Math.PI * R) / 3.4));
    const cuts: M[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      cuts.push(g.Manifold.cylinder(H, 0.75, 0.75, 16).translate([(R + 0.3) * Math.cos(a), (R + 0.3) * Math.sin(a), 1.2]));
    }
    body = body.subtract(g.union(cuts));
  }
  const boreCut = g.extrude(o.bore.cs, H - faceT + 1, faceT);
  const lead = g.cyl(o.bore.r - 0.05, 0.8, H - 0.6, o.bore.r + 0.75);
  body = body.subtract(boreCut).subtract(lead);
  if (o.pointer !== false) {
    const x0 = o.bore.r + 1.2;
    const x1 = R - 1.4;
    if (x1 > x0 + 2) body = body.subtract(g.box([x0, -0.6, -1], [x1, 0.6, 0.6]));
  }
  return body;
}

/** Fit-test coupon for any bore: a short tube with the exact bore, 6 mm tall. */
export function boreSlice(g: G, bore: Bore, h = 6): M {
  const Ro = Math.max(bore.r + 2.4, 5);
  return g.chamferCyl(Ro, h, 0.4, 0.4).subtract(g.extrude(bore.cs, h + 2, -1));
}

/** ISO metric coarse pitch for a diameter. */
export function coarsePitch(d: number): number {
  if (d < 7) return 1.0;
  if (d < 9) return 1.25;
  if (d < 11) return 1.5;
  return 1.75;
}

/**
 * Real external helical thread (right-hand). The cross-section at z=0 is r(theta) from the ISO
 * trapezoid profile; extruding it with a twist of 360 x height / pitch gives an exact helix.
 */
export function threadedStem(g: G, major: number, pitch: number, length: number): M {
  const rMaj = major / 2;
  const h = 0.6134 * pitch;
  const rMin = rMaj - h;
  const crest = 1 / 8;
  const root = 1 / 4;
  const flank = (1 - crest - root) / 2;
  const R = (u: number) => {
    u = ((u % 1) + 1) % 1;
    if (u < crest) return rMaj;
    if (u < crest + flank) return rMaj - (h * (u - crest)) / flank;
    if (u < crest + flank + root) return rMin;
    return rMin + (h * (u - crest - flank - root)) / flank;
  };
  const N = 96;
  const pts: Vec2[] = [];
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const a = u * Math.PI * 2;
    const r = R(u);
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  const turns = length / pitch;
  const thread = g.Manifold.extrude(g.cs(pts), length, Math.ceil(turns * 24), 360 * turns);
  // 45-degree lead-in chamfer at the tip so it starts cleanly in the hole.
  const tipR = rMin - 0.2;
  const cone = g.Manifold.cylinder(length, tipR + length, tipR, segs(rMaj + 1));
  return thread.intersect(cone);
}

/** Ribbed push-in stem: rings that grip a thread or a hole, printable vertically (45-degree undersides). */
export function ribbedStem(g: G, outer: number, length: number, pitch = 1.25): M {
  const ro = outer / 2;
  const rc = ro - 0.45;
  const pts: Vec2[] = [[0, 0], [rc, 0]];
  let z = 0.6;
  pts.push([rc, z]);
  while (z + pitch < length - 1.2) {
    pts.push([ro, z + 0.45], [ro, z + 0.65], [rc, z + pitch]);
    z += pitch;
  }
  pts.push([rc, length - 0.6], [rc - 0.6, length], [0, length]);
  return g.revolveProfile(pts, segs(ro));
}

/**
 * Snap ring profile (in a 2D plane, y up): ring of inner radius ri, wall w, centred at (cx, cy),
 * opening at the top of width gap with a flared lead-in.
 */
export function snapRingProfile(g: G, cx: number, cy: number, ri: number, w: number, gap: number): CS {
  const ro = ri + w;
  const ring = g.circle(ro).subtract(g.circle(ri)).translate([cx, cy]);
  const open = g.cs([
    [cx - gap / 2, cy + ri * 0.45],
    [cx + gap / 2, cy + ri * 0.45],
    [cx + gap / 2 + w * 0.9, cy + ro + 0.5],
    [cx - gap / 2 - w * 0.9, cy + ro + 0.5],
  ]);
  return ring.subtract(open);
}
