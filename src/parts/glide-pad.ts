import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const glidePadDef: PartDef = {
  id: 'glide-pad',
  number: 23,
  name: 'Furniture / Fridge Glide Pad',
  group: 'Feet Caps & Spacers',
  tier: 'pro',
  useWhen: 'A missing glide under a chair, table, sofa or appliance',
  identify: 'A round glide pad that sits under a leg or foot. Stick it on with tape, or give it a ribbed stem that pushes into a hole in the leg. Print in TPU.',
  keywords: ['glide', 'furniture glide', 'floor glide', 'chair glide', 'slider', 'felt pad', 'fridge glide', 'sofa foot', 'nail glide'],
  params: [
    n('padDia', 'Pad diameter', 'A', 20, 50, 0.5, 30, 'Across the bottom of the old glide or the leg.'),
    n('thickness', 'Pad thickness', 'B', 2, 8, 0.1, 4, 'How thick the pad is.'),
    choice('mount', 'Fixing', [['stem', 'Push-in stem'], ['adhesive', 'Adhesive (no stem)']], 'stem'),
    n('stemDia', 'Stem hole diameter', 'C', 6, 10, 0.1, 8, 'Measure the hole in the leg the stem pushes into.', { showIf: (p) => p.mount === 'stem' }),
  ],
  fitClass: 'press',
  coupon: 'The glide is small - it is its own test piece.',
  couponIsFullPart: true,
  profile: profile('TPU', 'Floor side down on the bed (as exported)', 3, '25%'),
  warnings: [],
  fileKey: (p) => (p.mount === 'stem' ? `${mm(num(p, 'padDia'))}-${mm(num(p, 'stemDia'))}-stem` : `${mm(num(p, 'padDia'))}-adhesive`),
  related: ['furniture-foot', 'fridge-foot', 'spacer'],
};
