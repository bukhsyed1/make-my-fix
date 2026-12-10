import { clamp, num, type GeoFn } from './types';

/** Ring section that goes under the slider's bridge: thinner than the gap, never thinner than 1 mm. */
export const pullRingThickness = (gap: number) => clamp(gap - 0.35, 1.0, 2.4);
export const PULL_TAB_T = 2.4;

/**
 * 28. Zipper pull tab. Printed flat. A ring at the top hooks round the slider's bridge: it has a
 * narrow slit that the bridge is pushed through (the ring flexes and closes again).
 * Coupon: the ring and 5 mm of neck.
 */
export const zipperPull: GeoFn = ({ g, fit, p, mode }) => {
  const gap = num(p, 'gapHeight'); // the opening under the slider's bridge
  const bar = num(p, 'barThickness'); // the bridge itself
  const L = mode === 'coupon' ? 5 : num(p, 'tabLength');
  const tr = pullRingThickness(gap);
  const ri = fit.bore(bar, 'loose') / 2 + 0.2;
  const wr = 1.8;
  const ro = ri + wr;
  const tabW = Math.max(9, 2 * ro);
  const cy = L + ri; // ring centre: the tab's top edge touches the ring's inside

  // ring with a slanted slit (narrower than the bar, so it clicks closed)
  const slit = Math.max(0.5, Math.min(bar * 0.55, 1.2));
  const ring = g
    .circle(ro)
    .subtract(g.circle(ri))
    .translate([0, cy])
    // short enough to cross only the top of the ring wall, never the far side
    .subtract(g.rect(-slit / 2, -wr, slit / 2, wr).rotate(35).translate([0, cy + ri + wr / 2]));
  const neck = g.rect(-Math.min(3, tabW / 2), L - 2, Math.min(3, tabW / 2), cy - ri + 0.5);
  let m = g.extrude(ring.add(neck), tr);
  // the tab you hold: thicker, rounded, with a cord hole
  const tab = g.rrect(tabW, L, Math.min(4, tabW / 2 - 0.1)).translate([0, L / 2]);
  const hole = mode === 'coupon' || L < 18 ? null : g.circle(1.6).translate([0, L * 0.3]);
  m = m.add(g.extrude(hole ? tab.subtract(hole) : tab, PULL_TAB_T));
  return [{ name: mode === 'coupon' ? 'coupon' : 'pull', m }];
};
