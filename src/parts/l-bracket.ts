import type { PartDef } from '../core/types';
import { n, num, profile } from './helpers';

export const lBracketDef: PartDef = {
  id: 'l-bracket',
  number: 10,
  name: 'L-Bracket',
  group: 'Clips Pins & Brackets',
  tier: 'free',
  useWhen: 'Join two pieces at a right angle, or replace a corner brace',
  identify: 'A right-angle corner bracket with one screw hole in each leg - for light furniture repairs, frames and boxes. Thickness and a centre gusset are added for you.',
  keywords: ['bracket', 'l bracket', 'corner brace', 'angle bracket', 'right angle', 'corner bracket', 'shelf bracket'],
  params: [
    n('legA', 'Leg A length', 'A', 25, 80, 0.5, 40, 'Length of one leg, measured from the outside corner.'),
    n('legB', 'Leg B length', 'B', 25, 80, 0.5, 40, 'Length of the other leg.'),
    n('width', 'Width', 'C', 15, 40, 0.5, 20, 'How wide the bracket is.'),
    n('holeDia', 'Screw hole diameter', 'D', 4.2, 6.2, 0.1, 5.2, '4.2 for M4 / #8, 5.2 for M5 / #10, 6.2 for M6 screws.'),
  ],
  fitClass: 'loose',
  coupon: 'A 6 mm slice of the corner - check it sits square in your corner.',
  profile: profile('PETG', 'On its side, L flat on the bed (as exported) - strongest at the corner', 4, '40%'),
  warnings: ['light-loads'],
  fileKey: (p) => `${Math.round(num(p, 'legA'))}x${Math.round(num(p, 'legB'))}mm`,
  related: ['shelf-pin', 'hinge'],
};
