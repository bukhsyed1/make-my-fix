import { clamp, num, type GeoFn } from './types';

export const HOOK_T = 4; // load faces >= 2.0 mm
export const HOOK_WIDTH = 15;

/**
 * 9. Wall / desk-edge hook. Side profile printed flat on the bed (strong along the layers).
 * Profile: X across the panel, Y up. The panel occupies x in [0, gap], y < 0.
 */
export const deskHook: GeoFn = ({ g, fit, p, mode }) => {
  const t = HOOK_T;
  const gap = fit.bore(num(p, 'panelThickness'), 'snug');
  const depth = num(p, 'hookDepth');
  const grip = clamp(depth * 0.6, 12, 25);
  const open = 14;
  const tip = 10;
  const parts = [
    g.rect(-t, 0, gap + t, t),
    g.rect(-t, -grip, 0, 0),
    g.rect(gap, -depth, gap + t, 0),
  ];
  // small catch ridge on the back leg so it grips the panel
  parts.push(g.cs([[0, -grip + 1], [0.6, -grip + 3], [0, -grip + 5]]));
  if (mode !== 'coupon') {
    parts.push(g.rect(gap, -depth - t, gap + 2 * t + open, -depth));
    parts.push(g.rect(gap + t + open, -depth - t, gap + 2 * t + open, -depth + tip));
  }
  let profile = g.fillet(g.csUnion(parts), 0.6);
  if (mode === 'coupon') {
    profile = profile.intersect(g.rect(-t - 1, -grip - 2, gap + t + 1, t + 1));
    return [{ name: 'coupon', m: g.onBed(g.extrude(profile, 5)) }];
  }
  return [{ name: 'hook', m: g.onBed(g.extrude(profile, HOOK_WIDTH)) }];
};
