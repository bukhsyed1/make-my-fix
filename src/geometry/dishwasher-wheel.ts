import type { Vec2 } from './kernel';
import { num, str, type GeoFn } from './types';

export const WHEEL_HUB_WALL = 2.4;

/** Minimum wheel radius for a given axle bore radius. */
export const minWheelR = (boreR: number) => boreR + 3;

/**
 * 25. Dishwasher rack wheel. Printed flat (axis vertical). Optional snap lip: a 45-degree inward lip
 * near the top of the bore plus three slots so the hub flexes over an axle with a head or groove.
 * Coupon: the hub ring only.
 */
export const dishwasherWheel: GeoFn = ({ g, fit, p, mode }) => {
  const rb = fit.bore(num(p, 'axleDia'), 'rotating') / 2;
  const W = num(p, 'wheelWidth');
  const snap = str(p, 'hub') === 'snap';
  const R = mode === 'coupon' ? rb + WHEEL_HUB_WALL : Math.max(num(p, 'wheelDia') / 2, minWheelR(rb));

  // Profile (radius, z), drawn as a closed ring section. Outer edge has a small crown / chamfers.
  const c = Math.min(0.8, W * 0.12);
  const outer: Vec2[] = [
    [R - c, 0],
    [R, c],
    [R, W - c],
    [R - c, W],
  ];
  const lip = 0.35;
  const inner: Vec2[] = snap
    ? [
        [rb + 0.3, W], // lead-in at the top
        [rb - lip, W - 0.6],
        [rb - lip, W - 0.95],
        [rb, W - 0.95 - lip], // 45 degrees back out: no overhang
        [rb, 0.4],
        [rb + 0.4, 0], // small chamfer at the bed (no elephant's foot in the bore)
      ]
    : [
        [rb + 0.4, W],
        [rb, W - 0.4],
        [rb, 0.4],
        [rb + 0.4, 0],
      ];
  let m = g.cs([...outer, ...inner]).revolve(96);
  if (snap) {
    const cuts = [0, 120, 240].map((a) => g.box([0, -0.5, W * 0.4], [rb + 1.4, 0.5, W + 1]).rotate([0, 0, a]));
    m = m.subtract(g.union(cuts));
  }
  return [{ name: mode === 'coupon' ? 'coupon' : 'wheel', m }];
};
