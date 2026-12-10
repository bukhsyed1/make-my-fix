import { latch } from './battery-cover';
import type { M } from './kernel';
import { num, type GeoFn } from './types';

export const SHELL_T = 1.6;
export const SHELL_WALL = 1.6;
export const SHELL_LIP = 4;

/**
 * 21. Remote back: a lip-shell (back plate + perimeter lip) with snap clips at the ends.
 * Not a full remote body. Outside face down. Clips: count split between the two short ends.
 */
export const remoteBack: GeoFn = ({ g, fit, p, mode }) => {
  const L = num(p, 'length');
  const W = num(p, 'width');
  const cr = Math.min(num(p, 'cornerRadius'), W / 2 - 1);
  const n = Math.round(num(p, 'clipCount'));
  const t = SHELL_T;
  const outer = g.rrect(L, W, cr);
  const inner = g.rrect(L - 2 * SHELL_WALL, W - 2 * SHELL_WALL, Math.max(cr - SHELL_WALL, 0.5));
  const shell = g.extrude(outer, t).add(g.extrude(outer.subtract(inner), SHELL_LIP, t - 0.01));
  const clips: M[] = [];
  const perEnd = [Math.ceil(n / 2), Math.floor(n / 2)];
  const clipW = Math.min(8, W * 0.3);
  // latch() builds a clip on the +X edge; the clip sits just inside the lip (snug fit gap).
  const edge = L / 2 - SHELL_WALL - fit.perSide('snug');
  perEnd.forEach((k, end) => {
    for (let i = 0; i < k; i++) {
      const y = k === 1 ? 0 : (i - (k - 1) / 2) * (W * 0.45);
      let c = latch(g, edge, clipW, t, SHELL_LIP + 3).translate([0, y, 0]);
      if (end === 1) c = c.rotate([0, 0, 180]);
      clips.push(c);
    }
  });
  let m = g.union([shell, ...clips]);
  if (mode === 'coupon') {
    m = m.intersect(g.box([L / 2 - 12, -W, -1], [L, W, 50]));
    return [{ name: 'coupon', m: g.onBed(m) }];
  }
  return [{ name: 'back', m }];
};
