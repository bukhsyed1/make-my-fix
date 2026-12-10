import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const fridgeShelfClipDef: PartDef = {
  id: 'fridge-shelf-clip',
  number: 16,
  name: 'Fridge Shelf Clip',
  group: 'Appliance Parts',
  tier: 'pro',
  useWhen: 'A cracked clip that holds the edge of a glass fridge shelf',
  identify: 'A U-shaped clip that grips the edge of a glass or plastic fridge shelf. Measure the shelf thickness at the edge.',
  keywords: ['fridge shelf', 'shelf clip', 'glass shelf', 'refrigerator shelf', 'shelf edge', 'fridge trim', 'shelf bracket'],
  params: [
    n('shelfThickness', 'Shelf thickness', 'A', 3, 6, 0.1, 4, 'Measure the glass at the edge.'),
    n('railWidth', 'Clip width (along the edge)', 'B', 14, 30, 0.5, 20, 'How long the clip is along the shelf edge.'),
    n('clipDepth', 'Clip depth (onto the shelf)', 'C', 12, 26, 0.5, 18, 'How far the clip reaches over the shelf.'),
  ],
  fitClass: 'snug',
  coupon: 'A 5 mm slice of the clip - slide it on the shelf edge to check the grip.',
  profile: profile('PETG', 'Flat on its side (as exported)', 4, '30%'),
  warnings: [],
  fileKey: (p) => `${mm(num(p, 'shelfThickness'))}-shelf`,
  related: ['dishwasher-clip', 'shelf-pin'],
};
