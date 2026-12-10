import { num, str, type GeoFn } from './types';

export const FOOT_WALL = 2.4;
export const FOOT_FLOOR = 3;

/** 8. Furniture foot / leg cap. Open side up, floor on the bed. TPU recommended. Coupon: top rim (socket only). */
export const furnitureFoot: GeoFn = ({ g, fit, p, mode }) => {
  const leg = num(p, 'legSize');
  const H = num(p, 'height');
  const inner = fit.bore(leg, 'snug');
  const outer = inner + 2 * FOOT_WALL;
  const square = str(p, 'shape') === 'square';
  const rim = 5;
  if (mode === 'coupon') {
    const m = square
      ? g.extrude(g.rrect(outer, outer, 1 + FOOT_WALL).subtract(g.rrect(inner, inner, 1)), rim)
      : g.tube(outer / 2, inner / 2, rim);
    return [{ name: 'coupon', m }];
  }
  const depth = Math.max(H - FOOT_FLOOR, 4);
  const total = FOOT_FLOOR + depth;
  let body = square ? g.extrude(g.rrect(outer, outer, 1 + FOOT_WALL), total) : g.chamferCyl(outer / 2, total, 1, 0.4);
  const socket = square ? g.extrude(g.rrect(inner, inner, 1), depth + 1, FOOT_FLOOR) : g.cyl(inner / 2, depth + 1, FOOT_FLOOR);
  const lead = square ? null : g.cyl(inner / 2, 0.8, total - 0.6, inner / 2 + 0.8);
  body = body.subtract(socket);
  if (lead) body = body.subtract(lead);
  return [{ name: 'foot', m: body }];
};
