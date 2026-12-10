import { num, type GeoFn } from './types';

export const SHELF_JAW = 2.4;

/**
 * 16. Fridge shelf clip: a U-channel that grips the shelf edge, with small catch ridges and a
 * lead-in. Profile printed flat (extruded along the rail width). Fit: snug.
 */
export const fridgeShelfClip: GeoFn = ({ g, fit, p, mode }) => {
  const gap = fit.bore(num(p, 'shelfThickness'), 'snug');
  const D = num(p, 'clipDepth');
  const tLow = SHELF_JAW + 0.6;
  const t = SHELF_JAW;
  const back = 2.4;
  const yTop = tLow + gap;
  const parts = [
    g.rect(-back, 0, D, tLow),
    g.rect(-back, yTop, D, yTop + t),
    g.rect(-back, 0, 0, yTop + t),
    // catch ridges near the mouth
    g.cs([[D - 3.2, yTop + 0.01], [D - 1.8, yTop - 0.35], [D - 0.9, yTop + 0.01]]),
    g.cs([[D - 3.2, tLow - 0.01], [D - 0.9, tLow - 0.01], [D - 1.8, tLow + 0.35]]),
  ];
  let prof = g.csUnion(parts);
  // lead-in chamfers at the mouth
  prof = prof.subtract(g.cs([[D - 0.8, yTop - 0.01], [D + 0.1, yTop - 0.01], [D + 0.1, yTop + 0.9]]));
  prof = prof.subtract(g.cs([[D - 0.8, tLow + 0.01], [D + 0.1, tLow - 0.9], [D + 0.1, tLow + 0.01]]));
  const depth = mode === 'coupon' ? 5 : num(p, 'railWidth');
  return [{ name: mode === 'coupon' ? 'coupon' : 'clip', m: g.onBed(g.extrude(prof, depth)) }];
};
