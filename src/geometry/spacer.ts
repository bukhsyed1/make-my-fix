import { num, type GeoFn } from './types';

/** 7. Spacer / shim / washer. The full part is its own coupon - it is already tiny. */
export const spacer: GeoFn = ({ g, fit, p, mode }) => {
  const ri = fit.bore(num(p, 'innerDia')) / 2;
  const ro = Math.max(num(p, 'outerDia') / 2, ri + 0.8);
  const t = num(p, 'thickness');
  const c = t >= 2 ? 0.3 : 0;
  let m = g.chamferCyl(ro, t, c, c).subtract(g.cyl(ri, t + 2, -1));
  if (c > 0) {
    m = m.subtract(g.cyl(ri + c + 0.01, c + 0.01, -0.01, ri - 0.01)).subtract(g.cyl(ri - 0.01, c + 0.01, t - c, ri + c + 0.01));
  }
  return [{ name: mode === 'coupon' ? 'coupon' : 'spacer', m }];
};
