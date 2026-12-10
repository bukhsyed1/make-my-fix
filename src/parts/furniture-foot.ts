import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const furnitureFootDef: PartDef = {
  id: 'furniture-foot',
  number: 8,
  name: 'Furniture Foot / Leg Cap',
  group: 'Feet Caps & Spacers',
  tier: 'free',
  useWhen: 'A missing cap on the end of a chair, table or stool leg',
  identify: 'A cap that slips over the end of a leg - round or square tube legs on chairs, tables, stools and bed frames. Print it in TPU so it grips and protects the floor.',
  keywords: ['chair foot', 'leg cap', 'furniture foot', 'chair leg', 'table leg', 'stool', 'ferrule', 'leg tip', 'floor protector', 'end cap'],
  params: [
    n('legSize', 'Leg width or diameter', 'A', 15, 60, 0.5, 28, 'Measure across the end of the leg.'),
    n('height', 'Cap height', 'B', 10, 50, 0.5, 20, 'How far the cap goes up the leg (plus a 3 mm floor).'),
    choice('shape', 'Leg shape', [['round', 'Round'], ['square', 'Square']], 'round'),
  ],
  fitClass: 'snug',
  coupon: 'Just the top 5 mm rim of the socket - push it onto the leg to check the grip.',
  profile: profile('TPU', 'Open side up (floor on the bed)', 3, '20%', { materialNote: 'TPU grips the leg and protects floors. PETG works but slides more.' }),
  warnings: [],
  noCalipers: 'No calipers? Put the leg end on paper, draw round it, and measure the widest point with a ruler.',
  fileKey: (p) => mm(num(p, 'legSize')),
  related: ['glide-pad', 'corner-protector', 'fridge-foot'],
};
