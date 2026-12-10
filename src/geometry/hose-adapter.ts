import { threadedStem } from './common';
import type { G, M, Vec2 } from './kernel';
import { num, str, type GeoFn } from './types';

export interface ThreadSpec {
  label: string;
  major: number;
  pitch: number;
  length: number;
  female: boolean;
}

/** Tap threads. All modelled with a 60-degree profile (BSP is 55 degrees: the rubber washer seals it). */
export const HOSE_THREADS: Record<string, ThreadSpec> = {
  'ght-f': { label: '3/4" garden hose (GHT), US outdoor tap', major: 26.67, pitch: 25.4 / 11.5, length: 12, female: true },
  'bsp34-f': { label: '3/4" BSP, UK / EU outdoor tap', major: 26.44, pitch: 25.4 / 14, length: 12, female: true },
  'bsp12-f': { label: '1/2" BSP tap', major: 20.96, pitch: 25.4 / 14, length: 11, female: true },
  'm22-f': { label: 'Kitchen / bathroom spout with an outside thread (M22 x 1)', major: 22, pitch: 1, length: 8, female: true },
  'm24-m': { label: 'Kitchen / bathroom spout with an inside thread (M24 x 1)', major: 24, pitch: 1, length: 11, female: false },
};

export const ADAPTER_WALL = 3.2;
export const BARB_WALL = 1.6;

/** Octagonal grip, flat on the bed: easier to hold wet hands, prints cleanly. */
function octagon(g: G, R: number, h: number, z0: number): M {
  const pts: Vec2[] = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    return [R * Math.cos(a), R * Math.sin(a)];
  });
  return g.extrude(g.cs(pts), h, z0);
}

/** Hose barb profile (radius, z) from z0, going up: long taper then a 45-degree step back out. */
function barb(g: G, rMax: number, length: number, z0: number): M {
  const rMin = rMax - Math.max(0.6, rMax * 0.12);
  const step = rMax - rMin;
  const pts: Vec2[] = [[0, z0], [rMax, z0]];
  const n = Math.max(2, Math.floor((length - 2) / 6));
  const seg = (length - 2) / n;
  let z = z0;
  for (let i = 0; i < n; i++) {
    pts.push([rMin, z + seg - step]);
    pts.push([rMax, z + seg]);
    z += seg;
  }
  pts.push([rMin, z0 + length - 0.6], [rMin - 0.6, z0 + length], [0, z0 + length]);
  return g.revolveProfile(pts);
}

/**
 * 32. Tap-to-hose adapter: tap thread at the bottom (on the bed), washer seat, then a hose barb on
 * top. Female threads are cut inside an octagonal body; the male M24 version stands on its thread.
 * Coupon: just the threaded section (6 mm), to try on the tap.
 */
export const hoseAdapter: GeoFn = ({ g, fit, p, mode }) => {
  const t = HOSE_THREADS[str(p, 'thread')] ?? HOSE_THREADS['ght-f'];
  const barbR = num(p, 'barbDia') / 2;
  const tl = mode === 'coupon' ? Math.min(6, t.length) : t.length;
  const path = Math.max(2, barbR - Math.max(0.6, barbR * 0.12) - BARB_WALL - 0.2); // inside the barb's smallest radius

  let body: M;
  let topZ: number;
  let topR: number;
  if (t.female) {
    const major = fit.bore(t.major, 'loose');
    const R = major / 2 + ADAPTER_WALL;
    const floor = mode === 'coupon' ? 0 : 2.4; // washer seat
    body = octagon(g, R / Math.cos(Math.PI / 8), tl + floor, 0);
    body = body.subtract(threadedStem(g, major, t.pitch, tl + 0.5).translate([0, 0, -0.5]));
    body = body.subtract(g.cyl(major / 2 + 0.5, 0.9, -0.4, major / 2 - 0.613 * t.pitch)); // mouth chamfer
    topZ = tl + floor;
    topR = R;
  } else {
    const major = fit.peg(t.major, 'loose');
    const minorR = major / 2 - 0.6134 * t.pitch;
    const R = major / 2 + 2.5;
    const Ro = R / Math.cos(Math.PI / 8);
    const stem = threadedStem(g, major, t.pitch, tl);
    // The stem stands on the bed with its lead-in chamfer at z=0 (that end goes into the spout).
    // Rotate (not mirror - a mirror would make it a left-hand thread).
    const flipped = stem.rotate([180, 0, 0]).translate([0, 0, tl]);
    // 45-degree skirt from the thread up to the octagon grip, so the grip never overhangs
    const rise = Ro - (major / 2 - 0.4);
    const z0 = tl - Math.min(rise, tl * 0.4);
    const skirt = g.cyl(major / 2 - 0.4, rise, z0, Ro).intersect(octagon(g, R / Math.cos(Math.PI / 8), rise + 1, z0 - 0.5));
    const gripZ = z0 + rise;
    body = g.union([flipped, skirt, octagon(g, Ro, 5, gripZ - 0.01)]);
    body = body.subtract(g.cyl(Math.min(path, minorR - BARB_WALL), gripZ + 10, -1));
    topZ = gripZ + 5;
    topR = R;
  }
  if (mode === 'coupon') return [{ name: 'coupon', m: g.onBed(body) }];

  // 45-degree roof from the body down to the barb, then the barb
  const rise = Math.max(1.5, topR - barbR);
  const roof = g.revolveProfile([
    [0, topZ - 0.01],
    [topR - 0.2, topZ - 0.01],
    [barbR, topZ + rise],
    [0, topZ + rise],
  ]);
  const barbM = barb(g, barbR, num(p, 'barbLength'), topZ + rise - 0.01);
  body = g.union([body, roof, barbM]);
  body = body.subtract(g.cyl(path, topZ + rise + num(p, 'barbLength') + 2, t.female ? 0.5 : -1));
  return [{ name: 'adapter', m: body }];
};
