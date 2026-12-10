import { Fit } from '../core/fit';
import type { PartDef } from '../core/types';
import { mm, n, num, profile, round } from './helpers';

export const knobRoundGrubDef: PartDef = {
  id: 'knob-round-grub',
  number: 3,
  name: 'Round-Shaft Knob (M3 grub screw)',
  group: 'Knobs & Dials',
  tier: 'free',
  useWhen: 'A knob on a plain round shaft, held by a small side screw',
  identify:
    'For knobs on a plain round shaft (no flat, no teeth) that are held on by a tiny screw in the side. You need one M3 grub (set) screw and one M3 nut - the nut drops into a slot inside the knob.',
  keywords: ['knob', 'round shaft', 'grub screw', 'set screw', 'lathe knob', 'machine knob', 'stereo', 'smooth shaft'],
  params: [
    n('shaftDia', 'Shaft diameter', 'A', 3, 10, 0.05, 6, 'Measure the metal shaft.'),
    n('knobDia', 'Knob outside diameter', 'C', 14, 40, 0.5, 24, 'How wide you want the knob.'),
    n('knobHeight', 'Knob height', 'D', 10, 25, 0.5, 15, 'Front face to back.'),
  ],
  fitClass: 'rotating',
  coupon: 'A 6 mm ring with the round bore, to check the shaft fit before printing the knob.',
  profile: profile('PETG', 'Face down on the bed (bore opening up)'),
  warnings: ['not-for-stove'],
  noCalipers: 'No calipers? Many round shafts are 6 mm or 1/4 in (6.35 mm). Print the coupon first.',
  validate: (p, fit) => {
    const bore = new Fit(fit, 'rotating').bore(num(p, 'shaftDia'));
    const need = round(2 * (bore / 2 + 1.6 + 2.4 + 0.4 + 2.0), 0.5);
    if (num(p, 'knobDia') < need)
      return [{ level: 'warning', message: `The grub screw and nut need room: the knob will be made ${need} mm wide.`, fix: { label: `Use ${need} mm`, values: { knobDia: need } } }];
    return [];
  },
  notes: () => ['Hardware: 1 x M3 grub screw (4-6 mm long) and 1 x M3 hex nut. Drop the nut into the slot, then screw the grub in from the side.'],
  fileKey: (p) => mm(num(p, 'shaftDia')),
  related: ['knob-d-shaft', 'knob-splined', 'appliance-dial'],
};
