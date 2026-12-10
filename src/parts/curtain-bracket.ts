import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const curtainBracketDef: PartDef = {
  id: 'curtain-bracket',
  number: 18,
  name: 'Curtain Rod Bracket',
  group: 'Home & Storage',
  tier: 'pro',
  useWhen: 'A broken bracket that holds a curtain rod off the wall',
  identify: 'A wall bracket with a cradle for a round curtain rod. Two screw holes, above and below the arm. Print two - one for each end.',
  keywords: ['curtain bracket', 'curtain rod', 'rod holder', 'curtain pole', 'drape bracket', 'pole bracket'],
  params: [
    n('rodDia', 'Rod diameter', 'A', 12, 28, 0.5, 19, 'Measure across the curtain rod.'),
    n('wallOffset', 'Distance from wall', 'B', 50, 110, 1, 70, 'From the wall to the middle of the rod.'),
    choice('screwSpacing', 'Screw spacing', [['32', '32 mm (standard)'], ['40', '40 mm'], ['50', '50 mm']], '32', { tip: 'Match the old screw holes in the wall if there are any.' }),
  ],
  fitClass: 'loose',
  coupon: 'A 5 mm slice of the rod cradle - drop the rod in to check the fit.',
  profile: profile('PETG', 'Flat on its side (as exported)', 4, '40%'),
  warnings: ['light-curtains'],
  notes: () => ['Use pan-head wood screws (about 4 mm) and wall plugs. Print two brackets.'],
  fileKey: (p) => `${mm(num(p, 'rodDia'))}-rod`,
  related: ['blind-wand', 'desk-hook'],
};
