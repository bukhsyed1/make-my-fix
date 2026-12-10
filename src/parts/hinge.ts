import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const hingeDef: PartDef = {
  id: 'hinge',
  number: 20,
  name: 'Hinge (simple)',
  group: 'Home & Storage',
  tier: 'pro',
  useWhen: 'A snapped hinge on a box lid, cabinet flap or small door',
  identify:
    'A simple two-leaf hinge for light boxes and lids. The leaves print flat; push a pin through the knuckles - a nail, a bolt, a piece of metal rod or a length of filament the same diameter.',
  keywords: ['hinge', 'box hinge', 'lid hinge', 'flap hinge', 'jewellery box', 'small door', 'butt hinge'],
  params: [
    n('leafLength', 'Hinge length (along the pin)', 'A', 25, 70, 0.5, 40, 'How long the hinge is.'),
    n('leafWidth', 'Leaf width', 'B', 18, 40, 0.5, 25, 'From the pin to the outer edge of one leaf.'),
    n('pinDia', 'Pin diameter', 'C', 3, 6, 0.1, 4, 'Measure the nail, rod or bolt you will use as the pin.'),
  ],
  fitClass: 'rotating',
  coupon: 'One knuckle segment with a bit of leaf - push your pin through to check it turns freely.',
  profile: profile('PETG', 'Leaves flat on the bed (as exported)', 4, '30%'),
  warnings: ['light-loads'],
  notes: () => ['Light-duty boxes and lids only. Leaves have countersunk holes for small wood screws (about 3.5 mm).'],
  fileKey: (p) => `${Math.round(num(p, 'leafLength'))}mm-${mm(num(p, 'pinDia'))}-pin`,
  related: ['l-bracket', 'drawer-pull'],
};
