import type { G, M } from './kernel';
import { num, str, type GeoFn } from './types';
import type { Fit } from '../core/fit';
import type { Params } from '../core/types';

export const JOIN_PEG_LEN = 10;

/** Longest piece that fits each bed (straight along X with a margin). */
export function maxPieceLength(bed: string): number {
  if (bed === '180') return 175;
  if (bed === '350') return 345;
  return 250;
}

export function wandPieces(p: Params): number {
  return Math.max(1, Math.ceil(num(p, 'length') / maxPieceLength(str(p, 'bed'))));
}

/** Hex rod along X lying on a flat, across-flats = grip diameter, from x0 to x1. */
function hexRod(g: G, af: number, x0: number, x1: number): M {
  const rc = af / Math.sqrt(3);
  const hex = g.CrossSection.circle(rc, 6);
  return g.Manifold.extrude(hex, x1 - x0).rotate([90, 0, 90]).translate([x0, 0, af / 2]);
}

/** The hook at the top end (x = xEnd), in the XY plane, same height as the rod. */
function hook(g: G, af: number, xEnd: number, type: string): M {
  const ri = 3.5;
  const ro = ri + 3;
  const cx = xEnd + ri + 1;
  let ring = g.circle(ro).subtract(g.circle(ri));
  if (type === 'S') {
    const a0 = (95 * Math.PI) / 180;
    const a1 = (165 * Math.PI) / 180;
    const R = ro + 2;
    ring = ring.subtract(g.cs([[0, 0], [R * Math.cos(a0), R * Math.sin(a0)], [R * Math.cos((a0 + a1) / 2), R * Math.sin((a0 + a1) / 2)], [R * Math.cos(a1), R * Math.sin(a1)]]));
  }
  return g.extrude(ring.translate([cx, 0]), af);
}

/**
 * 17. Blind wand: hex rod with an S hook or eye at the top. Printed lying flat.
 * If longer than the bed allows, it is split into pieces with a square peg joint (glue it).
 */
export const blindWand: GeoFn = ({ g, fit, p, mode }) => {
  const L = num(p, 'length');
  const af = num(p, 'gripDia');
  const type = str(p, 'hookType');
  const rodEnd = L - (3.5 + 3) * 2 + 1;
  const whole = hexRod(g, af, 0, rodEnd + 1).add(hook(g, af, rodEnd, type));
  if (mode === 'coupon') {
    return [{ name: 'coupon', m: g.onBed(whole.intersect(g.box([L - 30, -50, -1], [L + 50, 50, af + 1]))) }];
  }
  const n = wandPieces(p);
  if (n === 1) return [{ name: 'wand', m: g.onBed(whole) }];
  const bodies = [];
  const pieceLen = L / n;
  for (let i = 0; i < n; i++) {
    const x0 = i * pieceLen;
    const x1 = (i + 1) * pieceLen;
    let piece = whole.intersect(g.box([x0 - (i === 0 ? 1 : 0), -50, -1], [i === n - 1 ? L + 50 : x1, 50, af + 1]));
    if (i < n - 1) piece = piece.add(joinPeg(g, fit, af).translate([x1, 0, 0]));
    if (i > 0) piece = piece.subtract(joinSocket(g, fit, af).translate([x0, 0, 0]));
    bodies.push({ name: `part-${i + 1}`, m: piece.translate([-x0, i * (af + 6), 0]) });
  }
  return bodies;
};

function pegSide(af: number) {
  return Math.max(3, af * 0.45);
}
function joinPeg(g: G, fit: Fit, af: number): M {
  const s = fit.peg(pegSide(af), 'press');
  return g.box([-0.01, -s / 2, af / 2 - s / 2], [JOIN_PEG_LEN, s / 2, af / 2 + s / 2]);
}
function joinSocket(g: G, fit: Fit, af: number): M {
  const s = fit.bore(pegSide(af), 'press');
  return g.box([-1, -s / 2, af / 2 - s / 2], [JOIN_PEG_LEN + 0.5, s / 2, af / 2 + s / 2]);
}
