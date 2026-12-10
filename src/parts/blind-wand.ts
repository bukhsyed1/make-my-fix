import type { PartDef } from '../core/types';
import { maxPieceLength, wandPieces } from '../geometry/blind-wand';
import { choice, n, num, profile } from './helpers';

export const blindWandDef: PartDef = {
  id: 'blind-wand',
  number: 17,
  name: 'Blind Wand',
  group: 'Home & Storage',
  tier: 'pro',
  useWhen: 'A lost or snapped tilt wand on venetian or vertical blinds',
  identify: 'The stick that hooks onto blinds to twist the slats. Choose an S hook or an eye loop for the top. Long wands are split to fit your printer bed, with a peg joint to glue.',
  keywords: ['blind wand', 'tilt wand', 'blind stick', 'venetian blind', 'vertical blind', 'blinds', 'tilt rod', 'blind rod'],
  params: [
    n('length', 'Wand length', 'A', 150, 600, 5, 300, 'Top of the hook to the bottom end.'),
    n('gripDia', 'Grip thickness', 'B', 8, 14, 0.5, 10, 'Across the flats of the six-sided rod.'),
    choice('hookType', 'Top fitting', [['S', 'S hook'], ['eye', 'Eye loop']], 'S'),
    choice('bed', 'Your printer bed', [['256', 'X1 / P1 / A1 (256 mm)'], ['180', 'A1 mini (180 mm)'], ['350', 'H2D (350 mm)']], '256'),
  ],
  fitClass: 'press',
  coupon: 'Only the top 30 mm with the hook - check it catches on the blind mechanism.',
  profile: profile('PETG', 'Lying flat (as exported)', 4, '25%'),
  warnings: [],
  notes: (p) => {
    const k = wandPieces(p);
    if (k <= 1) return [];
    return [`Your wand is ${num(p, 'length')} mm - longer than the ${maxPieceLength(String(p.bed))} mm your bed can print straight - so it is split into ${k} pieces with a square peg joint. Push the joint together and glue it with superglue.`];
  },
  fileKey: (p) => `${Math.round(num(p, 'length'))}mm`,
  related: ['curtain-bracket'],
};
