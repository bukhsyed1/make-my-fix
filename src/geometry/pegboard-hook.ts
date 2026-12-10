import { PEGBOARD_SPACING } from '../core/constants';
import { num, str, type GeoFn } from './types';

/** Prong cross-section: 4.2 in the profile x 4.6 extrusion -> 6.2 mm diagonal, fits a 1/4 in (6.35 mm) hole. */
export const PRONG = 4.2;
export const PEG_EXTRUDE = 4.6;
export const ARM = 5; // derived "wire" thickness

/**
 * 19. Pegboard hook. Side profile printed flat. Top prong hooks behind the board, bottom prong
 * steadies it; standard 25.4 mm (1 in) hole spacing is fixed. Arm straight or angled up 15 degrees.
 * X = out from the board front (front face at x=0), Y = up.
 */
export const pegboardHook: GeoFn = ({ g, fit, p, mode }) => {
  const gap = fit.bore(num(p, 'boardThickness'), 'loose');
  const S = PEGBOARD_SPACING;
  const pt = PRONG;
  const plate = g.rect(0, -ARM - 1, 5, S + pt / 2 + 3);
  const topProng = g.rect(-(gap + pt), S - pt / 2, 0.01, S + pt / 2);
  const downLeg = g.rect(-(gap + pt), S - 9, -gap, S + pt / 2);
  const lowProng = g.rect(-gap * 0.9, -pt / 2, 0.01, pt / 2);
  if (mode === 'coupon') {
    const prof = g.fillet(g.csUnion([plate, topProng, downLeg, lowProng]), 0.5);
    return [{ name: 'coupon', m: g.onBed(g.extrude(prof, PEG_EXTRUDE)) }];
  }
  const L = num(p, 'hookLength');
  let arm = g.csUnion([g.rect(4, -ARM, L, 0), g.rect(L - ARM, -ARM, L, 10)]);
  if (str(p, 'angle') === 'up15') arm = arm.translate([-5, ARM / 2]).rotate(15).translate([5, -ARM / 2]);
  const prof = g.fillet(g.csUnion([plate, topProng, downLeg, lowProng, arm]), 0.5);
  return [{ name: 'hook', m: g.onBed(g.extrude(prof, PEG_EXTRUDE)) }];
};
