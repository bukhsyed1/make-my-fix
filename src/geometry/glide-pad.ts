import { ribbedStem } from './common';
import { num, str, type GeoFn } from './types';

export const GLIDE_STEM_LEN = 12;

/** 23. Furniture / fridge glide pad. Floor side on the bed, optional ribbed push-in stem. Its own coupon. TPU. */
export const glidePad: GeoFn = ({ g, fit, p, mode }) => {
  const R = num(p, 'padDia') / 2;
  const t = num(p, 'thickness');
  let m = g.chamferCyl(R, t, Math.min(0.8, t * 0.25), Math.min(0.6, t * 0.2));
  if (str(p, 'mount') === 'stem') {
    const stem = ribbedStem(g, fit.peg(num(p, 'stemDia'), 'press'), GLIDE_STEM_LEN, 1.5);
    m = m.add(stem.translate([0, 0, t - 0.01]));
  }
  return [{ name: mode === 'coupon' ? 'coupon' : 'glide', m }];
};
