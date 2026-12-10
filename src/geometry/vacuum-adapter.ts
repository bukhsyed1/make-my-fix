import { MIN_WALL_LOAD } from '../core/constants';
import type { Fit } from '../core/fit';
import type { Vec2 } from './kernel';
import { num, str, type GeoFn } from './types';

export const HOSE_WALL = 2.4;

interface End {
  outer: number; // outer radius at the body side
  inner: number;
  outerTip: number;
  innerTip: number;
}

/** 'inside' = this end slides inside the hose/port (measure its inside). 'over' = slides over a pipe (measure the pipe outside). */
export function endRadii(fit: Fit, d: number, style: string): End {
  const w = Math.max(HOSE_WALL, MIN_WALL_LOAD);
  if (style === 'over') {
    const inner = fit.bore(d, 'snug') / 2;
    return { inner, outer: inner + w, innerTip: inner + 0.3, outerTip: inner + 0.3 + w };
  }
  const outer = fit.peg(d, 'snug') / 2;
  return { outer, inner: outer - w, outerTip: outer - 0.3, innerTip: outer - 0.3 - w };
}

/** Transition length: a tapered step when the ends differ by more than 8 mm, otherwise a short step. Never steeper than ~40 degrees. */
export function transitionLength(a: End, b: End) {
  const dOut = Math.abs(a.outer - b.outer);
  const dIn = Math.abs(a.inner - b.inner);
  const big = Math.max(dOut, dIn);
  return big * 2 > 8 ? Math.max(10, big * 1.25) : Math.max(4, big * 1.25);
}

/** 11. Vacuum hose adapter, revolved; printed upright with the wider end down. */
export const vacuumAdapter: GeoFn = ({ g, fit, p, mode }) => {
  const a = endRadii(fit, num(p, 'endA'), str(p, 'styleA'));
  const b = endRadii(fit, num(p, 'endB'), str(p, 'styleB'));
  if (mode === 'coupon') {
    const which = str(p, 'couponEnd') === 'B' ? b : a;
    const h = 12;
    const pts: Vec2[] = [[which.innerTip, 0], [which.outerTip, 0], [which.outer, h], [which.inner, h]];
    return [{ name: 'coupon', m: g.revolveProfile(pts) }];
  }
  const L = num(p, 'length');
  const T = transitionLength(a, b);
  const e = Math.max(12, (L - T) / 2);
  const total = 2 * e + T;
  const pts: Vec2[] = [
    [a.outerTip, 0],
    [a.outer, e],
    [b.outer, e + T],
    [b.outerTip, total],
    [b.innerTip, total],
    [b.inner, e + T],
    [a.inner, e],
    [a.innerTip, 0],
  ];
  let m = g.revolveProfile(pts);
  if (b.outer > a.outer) m = g.onBed(m.rotate([180, 0, 0]));
  return [{ name: 'adapter', m }];
};
