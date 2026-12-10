import type { M } from './kernel';
import { num, type GeoFn } from './types';

/**
 * Per-printer calibration plate (Section 9). Holes and pegs are modelled at RAW sizes - no fit
 * system - so the user can find what their printer actually does.
 *  - Holes: reference + [-0.2, 0, +0.2, +0.4, +0.6, +0.8] mm. The smallest hole that slides onto the
 *    reference shaft without forcing sets boreOffset = hole - reference - 0.2.
 *  - Pegs: reference + [-0.6, -0.4, -0.2, 0, +0.2, +0.4] mm. The largest peg that goes into a
 *    reference hole without forcing sets pegOffset = peg - reference.
 * Each hole / peg is numbered 1-6 with raised dots.
 */
export const CAL_HOLE_STEPS = [-0.2, 0, 0.2, 0.4, 0.6, 0.8];
export const CAL_PEG_STEPS = [-0.6, -0.4, -0.2, 0, 0.2, 0.4];
export const CAL_PLATE_T = 4;
export const CAL_PEG_H = 8;

export function boreOffsetForHole(index: number): number {
  return Math.round((CAL_HOLE_STEPS[index] - 0.2) * 100) / 100;
}
export function pegOffsetForPeg(index: number): number {
  return CAL_PEG_STEPS[index];
}

export const calibration: GeoFn = ({ g, p }) => {
  const d = num(p, 'refDia');
  const pitch = d + 7;
  const n = CAL_HOLE_STEPS.length;
  const width = n * pitch + 4;
  const rowHole = d / 2 + 5;
  const rowPeg = -(d / 2 + 5);
  const depth = 2 * (d + 10);
  let plate: M = g.extrude(g.rrect(width, depth, 2), CAL_PLATE_T);
  const holes: M[] = [];
  const pegs: M[] = [];
  const marks: M[] = [];
  for (let i = 0; i < n; i++) {
    const x = -width / 2 + 2 + pitch * (i + 0.5);
    holes.push(g.cyl((d + CAL_HOLE_STEPS[i]) / 2, CAL_PLATE_T + 2, -1, undefined, 128).translate([x, rowHole, 0]));
    pegs.push(g.cyl((d + CAL_PEG_STEPS[i]) / 2, CAL_PEG_H, CAL_PLATE_T - 0.01, undefined, 128).translate([x, rowPeg, 0]));
    marks.push(g.dots(i + 1, x, rowHole + d / 2 + 2.4, CAL_PLATE_T - 0.01, 0.9, 0.5));
    marks.push(g.dots(i + 1, x, rowPeg - d / 2 - 2.4, CAL_PLATE_T - 0.01, 0.9, 0.5));
  }
  plate = plate.subtract(g.union(holes)).add(g.union([...pegs, ...marks]));
  return [{ name: 'calibration', m: plate }];
};
