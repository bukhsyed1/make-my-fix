import { PI3 } from '../core/constants';
import type { G, M } from './kernel';
import { bool, num, str, type GeoFn } from './types';
import type { Params } from '../core/types';

export const CASE_WALL = 2;
export const CASE_FLOOR = 2;
export const STANDOFF_H = 3;
export const STANDOFF_D = 6;
export const PILOT_M25 = 2.2; // M2.5 self-tapping pilot
export const LID_T = 2;
export const LID_LIP = 3;

export interface Port {
  name: string;
  edge: 'x0' | 'xL' | 'y0';
  /** Centre along the edge, from the board origin. */
  at: number;
  w: number;
  h: number;
  round?: boolean;
  /** z of the port bottom relative to board top (negative = under the board). */
  z0?: number;
}

/** Raspberry Pi 3 Model B port layout (mm from the board corner by the micro-USB power port). */
export function piPorts(p: Params): Port[] {
  const custom = str(p, 'portMode') === 'custom';
  const s = (k: string) => (custom ? num(p, k) : 0);
  return [
    { name: 'Ethernet', edge: 'xL', at: 10.25 + s('usbShift'), w: 16, h: 13.5 },
    { name: 'USB 1', edge: 'xL', at: 29 + s('usbShift'), w: 13.5, h: 16 },
    { name: 'USB 2', edge: 'xL', at: 47 + s('usbShift'), w: 13.5, h: 16 },
    { name: 'Power (micro USB)', edge: 'y0', at: 10.6 + s('powerShift'), w: 8, h: 3.2 },
    { name: 'HDMI', edge: 'y0', at: 32 + s('hdmiShift'), w: 15.2, h: 6.2 },
    { name: 'Audio', edge: 'y0', at: 53.5 + s('audioShift'), w: 6.5, h: 6.5, round: true },
    { name: 'microSD', edge: 'x0', at: 28, w: 12, h: 2.8, z0: -(PI3.thickness + 2.6) },
  ];
}

/** Mounting holes: standard Pi pattern (3.5 mm in, 58 x 49 apart), clamped to the board size. */
export function piHoles(BL: number, BW: number): [number, number][] {
  const i = PI3.holeInset;
  const x2 = Math.min(i + PI3.holePitchX, BL - i);
  const y2 = Math.min(i + PI3.holePitchY, BW - i);
  return [
    [i, i],
    [x2, i],
    [i, y2],
    [x2, y2],
  ];
}

interface CaseDims {
  BL: number;
  BW: number;
  gap: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  boardZ: number;
  boardTop: number;
  H: number;
}

function caseDims(p: Params, gapPerSide: number): CaseDims {
  const BL = num(p, 'boardLength');
  const BW = num(p, 'boardWidth');
  const boardZ = CASE_FLOOR + STANDOFF_H;
  const boardTop = boardZ + PI3.thickness;
  return { BL, BW, gap: gapPerSide, x0: -gapPerSide - CASE_WALL, y0: -gapPerSide - CASE_WALL, x1: BL + gapPerSide + CASE_WALL, y1: BW + gapPerSide + CASE_WALL, boardZ, boardTop, H: boardTop + 20 };
}

function portCut(g: G, d: CaseDims, port: Port): M {
  const m = 0.6; // margin around each connector
  const zb = d.boardTop + (port.z0 ?? 0) - 0.3;
  const zt = zb + port.h + 2 * m;
  if (port.edge === 'y0') {
    if (port.round) {
      const r = port.w / 2 + m;
      return g.teardropY(r, CASE_WALL + d.gap + 2, d.y0 - 1).translate([port.at, 0, d.boardTop + port.w / 2]);
    }
    return g.box([port.at - port.w / 2 - m, d.y0 - 1, zb], [port.at + port.w / 2 + m, d.y0 + CASE_WALL + d.gap + 0.5, zt]);
  }
  if (port.edge === 'xL') return g.box([d.BL - 0.5, port.at - port.w / 2 - m, zb], [d.x1 + 1, port.at + port.w / 2 + m, zt]);
  return g.box([d.x0 - 1, port.at - port.w / 2 - m, zb], [0.5, port.at + port.w / 2 + m, zt]);
}

function base(g: G, p: Params, d: CaseDims): M {
  const outer = g.rrect(d.x1 - d.x0, d.y1 - d.y0, 3).translate([(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2]);
  const inner = g.rrect(d.BL + 2 * d.gap, d.BW + 2 * d.gap, 1).translate([d.BL / 2, d.BW / 2]);
  let m = g.extrude(outer, d.H).subtract(g.extrude(inner, d.H, CASE_FLOOR));
  const holes = bool(p, 'mountHoles');
  for (const [x, y] of piHoles(d.BL, d.BW)) {
    const s = g.cyl(STANDOFF_D / 2, STANDOFF_H + 0.01, CASE_FLOOR - 0.01).translate([x, y, 0]);
    m = m.add(s);
    if (holes) m = m.subtract(g.cyl(PILOT_M25 / 2 + 0.1, STANDOFF_H + 1.2, CASE_FLOOR - 1.2 + 0.01).translate([x, y, 0]));
  }
  for (const port of piPorts(p)) m = m.subtract(portCut(g, d, port));
  return m;
}

function lid(g: G, p: Params, d: CaseDims, lipOuterW: number, lipOuterH: number): M {
  const outer = g.rrect(d.x1 - d.x0, d.y1 - d.y0, 3).translate([(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2]);
  // Built as it sits on the base (plate at the top), then flipped face-down for printing.
  let m = g.extrude(outer, LID_T, d.H);
  const lipO = g.rrect(lipOuterW, lipOuterH, 1).translate([d.BL / 2, d.BW / 2]);
  const lipI = g.rrect(lipOuterW - 3.2, lipOuterH - 3.2, 0.5).translate([d.BL / 2, d.BW / 2]);
  m = m.add(g.extrude(lipO.subtract(lipI), LID_LIP + 0.01, d.H - LID_LIP));
  if (bool(p, 'vents')) {
    const slots: M[] = [];
    for (let x = 22; x <= 62; x += 5) slots.push(g.box([x, d.BW * 0.2, d.H - 1], [x + 2, d.BW * 0.72, d.H + LID_T + 1]));
    m = m.subtract(g.union(slots));
  }
  if (bool(p, 'gpioSlot')) {
    const gy = d.BW - PI3.holeInset;
    m = m.subtract(g.box([6.1, gy - 3.6, d.H - 1], [Math.min(58.9, d.BL - 2), gy + 3.6, d.H + LID_T + 1]));
  }
  return m.rotate([180, 0, 0]);
}

/**
 * 22. Raspberry Pi 3 enclosure: base (open side up) and lid (face down) side by side.
 * Ports are windows in the walls (USB / Ethernet board end goes in first, tilted).
 */
export const pi3Case: GeoFn = ({ g, fit, p, mode }) => {
  const gapPerSide = (fit.bore(num(p, 'boardLength'), 'loose') - num(p, 'boardLength')) / 2;
  const d = caseDims(p, gapPerSide);
  const b = base(g, p, d);
  if (mode === 'coupon') {
    const c = b.intersect(g.box([55, d.y0 - 1, -1], [d.x1 + 2, 38, d.boardTop + 17.5]));
    return [{ name: 'coupon', m: g.onBed(c) }];
  }
  const bodies = [{ name: 'base', m: b }];
  if (bool(p, 'lid')) {
    const lipW = fit.peg(d.BL + 2 * d.gap, 'snug');
    const lipH = fit.peg(d.BW + 2 * d.gap, 'snug');
    const l = g.onBed(lid(g, p, d, lipW, lipH), true);
    // after the flip the lid's Y is mirrored; move it to sit 8 mm beside the base
    const lb = l.boundingBox();
    bodies.push({ name: 'lid', m: l.translate([0, d.y1 + 8 - lb.min[1], 0]) });
  }
  return bodies;
};
