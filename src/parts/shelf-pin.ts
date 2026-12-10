import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const shelfPinDef: PartDef = {
  id: 'shelf-pin',
  number: 4,
  name: 'Shelf Pin',
  group: 'Clips Pins & Brackets',
  tier: 'free',
  useWhen: 'A lost peg that holds up a cupboard or bookcase shelf',
  identify:
    'For the small pegs that push into rows of holes inside cupboards and bookcases and hold the shelves up. Most furniture uses 5 mm holes (the "System 32" standard) - that is the default.',
  keywords: ['shelf pin', 'shelf peg', 'shelf support', 'cupboard', 'bookcase', 'cabinet', 'ikea', 'system 32', 'shelf holder', 'missing peg'],
  params: [
    n('pinDia', 'Hole diameter (pin size)', 'A', 3, 7, 0.05, 5, 'Measure the hole in the cupboard side. 5 mm is standard.'),
    n('pinLength', 'Pin length into the hole', 'B', 8, 20, 0.5, 12, 'How deep the hole is (push a toothpick in and mark it).'),
    n('restLength', 'Shelf rest length', 'C', 10, 22, 0.5, 14, 'How far the shelf sits on the pin. 14 mm suits most shelves.'),
    choice('restStyle', 'Rest style', [['flat', 'Flat'], ['spoon', 'Spoon (lip at the end)']], 'flat'),
  ],
  fitClass: 'sliding',
  coupon: 'A short pin and a tiny block - push it into the hole to check it slides in and stays put.',
  profile: profile('PETG', 'Lying on its side (as exported) - strongest for shelf loads'),
  warnings: ['light-loads'],
  noCalipers: 'No calipers? Try a 5 mm drill bit in the hole - if it fits, keep 5 mm. Older or imported furniture may use 1/4 in (6.35 mm) or 3 mm.',
  fileKey: (p) => mm(num(p, 'pinDia')),
  quantityNote: 'Need four? Print one, check it, then right-click the part in Bambu Studio and choose Clone.',
  related: ['l-bracket', 'fridge-shelf-clip'],
};
