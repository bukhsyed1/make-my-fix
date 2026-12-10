import type { PartDef } from '../core/types';
import { mm, n, num, profile, wallCheck } from './helpers';

export const knobSplinedDef: PartDef = {
  id: 'knob-splined',
  number: 2,
  name: 'Splined Knob',
  group: 'Knobs & Dials',
  tier: 'free',
  useWhen: 'A knob on a shaft with fine teeth (ridges) all round',
  identify:
    'For knobs that push onto a shaft covered in fine ridges (a knurled or splined shaft) - common on guitar pedals, amplifiers and older radios. Count the ridges if you can; 18 is the most common.',
  keywords: ['knob', 'splined', 'knurled', 'guitar pedal', 'amp knob', 'radio', 'teeth shaft', 'ridged shaft', 'potentiometer'],
  params: [
    n('shaftDia', 'Shaft diameter', 'A', 4, 8, 0.05, 6, 'Measure across the tops of the ridges.'),
    { ...n('splines', 'Number of ridges (teeth)', 'B', 12, 24, 1, 18, 'Count the ridges with a magnifier, or keep 18 - the most common.'), unit: 'count' },
    n('knobDia', 'Knob outside diameter', 'C', 14, 40, 0.5, 24, 'How wide you want the knob.'),
    n('knobHeight', 'Knob height', 'D', 10, 25, 0.5, 15, 'Front face to back.'),
  ],
  fitClass: 'rotating',
  coupon: 'A 6 mm ring with the toothed bore. Push it onto the shaft: it should go on firmly and not spin.',
  profile: profile('PETG', 'Face down on the bed (bore opening up)'),
  warnings: ['not-for-stove'],
  noCalipers: 'No calipers? Splined shafts are almost always 6 mm with 18 teeth - keep the standard size and print the coupon.',
  validate: (p, fit) => wallCheck(fit, 'rotating', num(p, 'shaftDia'), num(p, 'knobDia'), 'knobDia', 'Knob diameter (C)'),
  notes: () => ['Fine teeth are at the edge of what FDM can print. If the coupon spins, choose Tighter; if it will not go on, choose Looser.'],
  fileKey: (p) => `${mm(num(p, 'shaftDia'))}-${num(p, 'splines')}t`,
  related: ['knob-d-shaft', 'knob-round-grub', 'appliance-dial'],
};
