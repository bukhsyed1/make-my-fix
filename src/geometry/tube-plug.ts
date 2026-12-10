import type { CS, G, M } from './kernel';
import { num, str, type GeoFn } from './types';

export const PLUG_RIB = 0.45; // rib stands proud of the core, per side
export const PLUG_SHELL = 2.0;

/** Outline of the tube's inside (or a size offset from it), centred on the origin. */
function outline(g: G, shape: string, a: number, b: number, grow = 0): CS {
  if (shape === 'round') return g.circle(a / 2 + grow);
  const w = a + 2 * grow;
  const h = (shape === 'rect' ? b : a) + 2 * grow;
  return g.rrect(w, h, Math.max(0.3, Math.min(w, h) * 0.08 + grow));
}

/**
 * Ribbed plug: a core slightly under the tube's inside size, with ribs that stand 0.45 mm proud and
 * flex as it goes in. Each rib is a hull of three thin slices, so both faces slope at 45 degrees and
 * nothing overhangs.
 */
function ribbedPlug(g: G, shape: string, a: number, b: number, coreGrow: number, length: number, z0: number): M {
  const slice = (grow: number, z: number) => g.extrude(outline(g, shape, a, b, grow), 0.01, z);
  const parts: M[] = [g.extrude(outline(g, shape, a, b, coreGrow), length, z0)];
  const pitch = 2.2;
  for (let z = z0 + 0.8; z + pitch < z0 + length - 0.8; z += pitch) {
    parts.push(g.Manifold.hull([slice(coreGrow, z), slice(coreGrow + PLUG_RIB, z + PLUG_RIB), slice(coreGrow + PLUG_RIB, z + PLUG_RIB + 0.3), slice(coreGrow, z + 2 * PLUG_RIB + 0.3)]));
  }
  // 45-degree lead-in at the tip
  const top = z0 + length;
  parts.push(g.Manifold.hull([slice(coreGrow, top - 0.8), slice(coreGrow - 0.8, top - 0.01)]));
  const all = g.union(parts);
  return all.subtract(g.box([-500, -500, top - 0.8], [500, 500, top + 5])).add(parts[parts.length - 1]);
}

/**
 * 27. Tube end plug (inside fit) for chair legs, rails and tubes - round, square or rectangular.
 * Flange on the bed, plug pointing up; hollowed to save plastic. Coupon: a short plug without the flange.
 */
export const tubePlug: GeoFn = ({ g, fit, p, mode }) => {
  const shape = str(p, 'shape');
  const a = num(p, 'insideA');
  const b = shape === 'rect' ? num(p, 'insideB') : a;
  // Core is a loose fit; the ribs make the grip (they end up about a press fit).
  const coreGrow = (fit.peg(a, 'loose') - a) / 2;
  const depth = mode === 'coupon' ? Math.min(num(p, 'plugDepth'), 7) : num(p, 'plugDepth');
  const flangeT = mode === 'coupon' ? 0 : num(p, 'flange');
  const wall = num(p, 'wall');

  let plug = ribbedPlug(g, shape, a, b, coreGrow, depth, flangeT);
  if (flangeT > 0) {
    const fl = g.extrude(outline(g, shape, a, b, wall), flangeT);
    // soft top edge on the visible face (which is on the bed - small chamfer only)
    plug = plug.add(fl);
  }
  // hollow: leave a shell; keep 1.6 mm of floor above the flange
  const minSize = Math.min(a, b) + 2 * coreGrow;
  if (minSize - 2 * PLUG_SHELL > 3) {
    const pocket = g.extrude(outline(g, shape, a, b, coreGrow - PLUG_SHELL), depth + 1, flangeT + 1.6);
    plug = plug.subtract(pocket);
  }
  return [{ name: mode === 'coupon' ? 'coupon' : 'plug', m: plug }];
};
