import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const cableClipDef: PartDef = {
  id: 'cable-clip',
  number: 5,
  name: 'Cable Clip',
  group: 'Clips Pins & Brackets',
  tier: 'free',
  useWhen: 'Hold a cable, hose or wire neatly along a wall or desk',
  identify: 'A snap-in clip that holds one cable against a wall, desk or skirting board. Screw it down (M4 screw) or stick it with double-sided tape.',
  keywords: ['cable clip', 'wire clip', 'cord holder', 'cable tidy', 'cable management', 'hose clip', 'cable holder', 'charger cable'],
  params: [
    n('cableDia', 'Cable diameter', 'A', 3, 14, 0.1, 6, 'Measure the cable itself. Squeeze lightly - do not crush it.'),
    n('baseWidth', 'Base width', 'B', 10, 26, 0.5, 16, 'How wide the foot is. Wider sticks better with tape.'),
    choice('mount', 'Fixing', [['screw', 'Screw (M4)'], ['adhesive', 'Adhesive tape']], 'screw'),
  ],
  fitClass: 'snug',
  coupon: 'A 5 mm slice of the clip ring - press your cable in. It should click in and hold without squashing.',
  profile: profile('PETG', 'Base down on the bed', 3, '20%'),
  warnings: [],
  noCalipers: 'No calipers? Wrap a strip of paper round the cable, mark the overlap, measure the length with a ruler and divide by 3.14.',
  fileKey: (p) => `${mm(num(p, 'cableDia'))}-cable`,
  quantityNote: 'Need several? Print one, check it, then Clone it in Bambu Studio.',
  related: ['dishwasher-clip', 'pegboard-hook'],
};
