import type { PartDef } from '../core/types';
import { mm, n, num, profile, toggle } from './helpers';

export const windowCrankDef: PartDef = {
  id: 'window-crank',
  number: 31,
  name: 'Window Crank Handle',
  group: 'Bath, Window & Garden',
  tier: 'pro',
  useWhen: 'The handle that winds a casement or awning window open has broken',
  identify:
    'The handle that pushes onto the toothed shaft of a casement, awning or skylight window opener. Measure the shaft and count its teeth. The spinner knob prints separately and presses into the arm.',
  keywords: ['window crank', 'crank handle', 'casement', 'awning window', 'window handle', 'window opener', 'operator handle', 'skylight', 'winder'],
  params: [
    n('shaftDia', 'Shaft diameter', 'A', 5, 10, 0.05, 7, 'Measure across the tops of the teeth.'),
    { ...n('teeth', 'Number of teeth', 'B', 12, 48, 1, 20, 'Count the teeth (mark one with a pen). Fine teeth are hard to print - the coupon tells you.'), unit: 'count' },
    n('armLength', 'Arm length', 'C', 35, 90, 0.5, 55, 'From the shaft to the knob.'),
    n('hubHeight', 'Hub height', 'D', 12, 30, 0.5, 18, 'How far the handle slides onto the shaft.'),
    toggle('setScrew', 'Set screw (M3)', false, { tip: 'Adds an M3 grub screw and nut trap, if your old handle had a screw.' }),
  ],
  fitClass: 'snug',
  coupon: 'A 6 mm ring with the toothed socket. Push it onto the shaft: firm, and no slipping when you turn it.',
  profile: profile('PETG', 'Arm flat on the bed, socket opening up (as exported)', 5, '40%', { materialNote: 'PETG, or ASA in strong sun.' }),
  warnings: [],
  noCalipers: 'No calipers? Hardware stores sell universal handles by spline size - but measuring the shaft is quicker with the coupon: print it, try it, adjust.',
  notes: (p) => (p.setScrew ? ['Hardware: 1 x M3 grub screw and 1 x M3 nut.'] : []),
  fileKey: (p) => `${mm(num(p, 'shaftDia'))}-${num(p, 'teeth')}t`,
  related: ['knob-splined', 'knob-round-grub'],
  quantityNote: 'Prints as two pieces: the crank and the spinner knob (press the knob\'s pin into the arm).',
};
