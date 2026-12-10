import { boreSlice, knobBody, splineBore } from './common';
import { num, type GeoFn } from './types';

/** 2. Splined knob. Coupon: bore slice with the spline ring. */
export const knobSplined: GeoFn = ({ g, fit, p, mode }) => {
  const bore = splineBore(g, fit, num(p, 'shaftDia'), num(p, 'splines'));
  if (mode === 'coupon') return [{ name: 'coupon', m: boreSlice(g, bore) }];
  return [{ name: 'knob', m: knobBody(g, { R: num(p, 'knobDia') / 2, H: num(p, 'knobHeight'), bore }) }];
};
