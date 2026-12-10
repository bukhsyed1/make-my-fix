import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile, toggle, wallCheck } from './helpers';

export const applianceDialDef: PartDef = {
  id: 'appliance-dial',
  number: 14,
  name: 'Appliance Knob / Dial',
  group: 'Knobs & Dials',
  tier: 'pro',
  useWhen: 'A big dial on a washing machine, dryer, fan or heater-free appliance',
  identify:
    'A large dial with a grip bar and pointer for washing machines, dryers, fans and timers. Choose the shaft type: D (one flat side), splined (fine teeth) or round (held with a grub screw). Never for stoves or ovens.',
  keywords: ['dial', 'appliance knob', 'washing machine knob', 'dryer knob', 'timer knob', 'fan dial', 'selector knob', 'program knob'],
  params: [
    choice('shaftType', 'Shaft type', [['D', 'D (one flat side)'], ['spline', 'Splined (fine teeth)'], ['round', 'Round + grub screw']], 'D'),
    n('shaftDia', 'Shaft diameter', 'A', 3, 10, 0.05, 6, 'Measure the metal or plastic shaft the dial pushes onto.'),
    n('dialDia', 'Dial diameter', 'B', 24, 60, 0.5, 38, 'Across the round body of the dial.'),
    toggle('pointer', 'Pointer mark', true),
  ],
  fitClass: 'rotating',
  coupon: 'A 6 mm ring with the shaft bore - push it on to check the fit before printing the dial.',
  profile: profile('PETG', 'Back down, grip bar up (as exported)', 4, '20%'),
  warnings: ['not-for-stove'],
  noCalipers: 'Most appliance dial shafts are 6 mm. D shafts usually have a 4.5 mm flat - the dial uses that standard.',
  validate: (p, fit) => wallCheck(fit, 'rotating', num(p, 'shaftDia'), num(p, 'dialDia'), 'dialDia', 'Dial diameter (B)', 2.8),
  notes: (p) => (p.shaftType === 'round' ? ['Hardware: 1 x M3 grub screw and 1 x M3 nut (the nut slides in from the back).'] : p.shaftType === 'D' ? ['D bore uses the standard flat: 1.5 mm off the round (6 mm shaft -> 4.5 mm across the flat).'] : ['Spline bore uses the common 18 teeth.']),
  fileKey: (p) => `${String(p.shaftType).toLowerCase()}-${mm(num(p, 'shaftDia'))}`,
  related: ['knob-d-shaft', 'knob-splined', 'knob-round-grub'],
};
