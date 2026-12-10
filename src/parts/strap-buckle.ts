import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const strapBuckleDef: PartDef = {
  id: 'strap-buckle',
  number: 29,
  name: 'Side-Release Buckle',
  group: 'Bags & Straps',
  tier: 'free',
  useWhen: 'A snapped clip on a backpack, bag or strap',
  identify:
    'The two-piece clip on backpack chest and hip straps, bags, camera straps and luggage straps: squeeze the sides to release. Prints as the female housing and the male clip. Measure the strap (webbing) width and thickness.',
  keywords: ['buckle', 'side release', 'strap clip', 'backpack clip', 'chest strap', 'hip belt', 'webbing', 'bag clip', 'luggage strap', 'clip buckle'],
  params: [
    n('strapWidth', 'Strap width', 'A', 10, 50, 0.5, 25, 'Measure across the webbing. 20, 25 and 38 mm are the common sizes.'),
    n('strapThickness', 'Strap thickness', 'B', 0.8, 4, 0.1, 1.6, 'How thick the webbing is.'),
  ],
  presets: [
    { label: '20 mm (3/4")', values: { strapWidth: 20 } },
    { label: '25 mm (1")', values: { strapWidth: 25 } },
    { label: '38 mm (1.5")', values: { strapWidth: 38 } },
  ],
  fitClass: 'loose',
  coupon: 'Just the strap end of the male clip. Thread your strap through the slot: it should go through flat without bunching.',
  profile: profile('PETG', 'Flat on the bed, both pieces (as exported)', 4, '100%', { materialNote: 'PETG, ASA or nylon. PLA prongs snap when cold.', supports: 'None (the housing roof is a short bridge)' }),
  warnings: ['not-life-safety'],
  noCalipers: 'No calipers? Measure the strap width with a ruler - webbing comes in standard sizes, so pick the nearest preset.',
  notes: () => ['Squeeze the two barbs that show through the side windows to release.', 'Sewn straps: unpick the old buckle\'s loop, or cut and re-sew. Most new strap ends just thread through.'],
  fileKey: (p) => `${mm(num(p, 'strapWidth'))}-strap`,
  related: ['zipper-pull', 'cable-clip'],
  quantityNote: 'Prints as two pieces: the female housing and the male clip.',
};
