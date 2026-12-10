import { MIN_WALL_BORE } from '../core/constants';
import { Fit } from '../core/fit';
import type { PartDef } from '../core/types';
import { mm, n, num, profile, round } from './helpers';

export const spacerDef: PartDef = {
  id: 'spacer',
  number: 7,
  name: 'Spacer / Shim / Washer',
  group: 'Feet Caps & Spacers',
  tier: 'free',
  useWhen: 'Fill a gap, level something, or replace a lost washer',
  identify: 'A flat ring that slides over a screw or bolt - a spacer, shim or plastic washer. Measure the screw it goes on, the outside size you want, and the thickness.',
  keywords: ['spacer', 'shim', 'washer', 'plastic washer', 'standoff', 'gap filler', 'level', 'bushing'],
  params: [
    n('innerDia', 'Hole (screw) diameter', 'A', 2, 20, 0.1, 6, 'Measure the screw or bolt it slides onto.'),
    n('outerDia', 'Outside diameter', 'B', 4, 40, 0.5, 14, 'At least 2 mm bigger than the hole.'),
    n('thickness', 'Thickness', 'C', 0.5, 10, 0.1, 2, 'How thick the gap is.'),
  ],
  fitClass: 'sliding',
  coupon: 'The spacer is its own test piece - it is already tiny.',
  couponIsFullPart: true,
  profile: profile('PETG', 'Flat on the bed', 3, '100%'),
  warnings: [],
  validate: (p, fit) => {
    const id = num(p, 'innerDia');
    const od = num(p, 'outerDia');
    if (od < id + 2) return [{ level: 'error', message: 'The outside diameter must be at least 2 mm bigger than the hole.', fix: { label: `Use ${round(id + 2 + 2 * MIN_WALL_BORE, 0.5)} mm`, values: { outerDia: round(id + 2 + 2 * MIN_WALL_BORE, 0.5) } } }];
    const bore = new Fit(fit, 'sliding').bore(id);
    const need = round(bore + 2 * MIN_WALL_BORE, 0.5);
    if (od < need) return [{ level: 'warning', message: `A wall under ${MIN_WALL_BORE} mm is fragile. Nearest strong size: ${need} mm outside.`, fix: { label: `Use ${need} mm`, values: { outerDia: need } } }];
    return [];
  },
  notes: (p) => (num(p, 'thickness') < 1 ? ['Under 1 mm prints as only a few layers - fine for shims, but handle gently.'] : []),
  quantityNote: 'This exports one spacer. Need a set? Right-click it in Bambu Studio and choose Clone.',
  fileKey: (p) => `${mm(num(p, 'innerDia'))}-id`,
  related: ['glide-pad', 'furniture-foot'],
};
