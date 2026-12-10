import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const pegboardHookDef: PartDef = {
  id: 'pegboard-hook',
  number: 19,
  name: 'Pegboard Hook',
  group: 'Home & Storage',
  tier: 'pro',
  useWhen: 'More hooks for a 1/4 in pegboard in the garage or workshop',
  identify: 'A hook for standard pegboard with holes 1 inch (25.4 mm) apart. The top prong hooks behind the board, the bottom prong keeps it steady. Measure your board thickness.',
  keywords: ['pegboard', 'peg board', 'hook', 'tool hook', 'garage', 'workshop', 'wall hook', 'pegboard hook'],
  params: [
    n('boardThickness', 'Board thickness', 'A', 4, 9, 0.1, 6, 'Measure the pegboard edge. Hole spacing is fixed at 25.4 mm (1 in).'),
    n('hookLength', 'Hook length', 'B', 30, 120, 1, 60, 'How far the hook sticks out.'),
    choice('angle', 'Hook angle', [['straight', 'Straight out'], ['up15', 'Angled up 15°']], 'straight'),
  ],
  fitClass: 'loose',
  coupon: 'The back plate with both prongs - test it in your board before printing the arm.',
  profile: profile('PETG', 'Flat on its side (as exported)', 4, '40%'),
  warnings: ['light-loads'],
  notes: () => ['Fits 1/4 in (6.35 mm) pegboard holes on 1 in (25.4 mm) spacing - the standard in most garages.'],
  fileKey: (p) => `${Math.round(num(p, 'hookLength'))}mm-${mm(num(p, 'boardThickness'))}-board`,
  related: ['desk-hook', 'cable-clip'],
};
