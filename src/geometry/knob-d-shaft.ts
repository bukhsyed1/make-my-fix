import { boreSlice, dBore, knobBody } from './common';
import { num, type GeoFn } from './types';

/** 1. D-shaft knob. Face down on the bed, bore opening up. Coupon: bore slice. */
export const knobDShaft: GeoFn = ({ g, fit, p, mode }) => {
  const bore = dBore(g, fit, num(p, 'shaftDia'), num(p, 'flatDepth'));
  if (mode === 'coupon') return [{ name: 'coupon', m: boreSlice(g, bore) }];
  return [{ name: 'knob', m: knobBody(g, { R: num(p, 'knobDia') / 2, H: num(p, 'knobHeight'), bore }) }];
};
