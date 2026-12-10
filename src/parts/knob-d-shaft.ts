import { D_SHAFT_PRESETS } from '../core/constants';
import type { PartDef } from '../core/types';
import { mm, n, num, profile, wallCheck } from './helpers';

export const knobDShaftDef: PartDef = {
  id: 'knob-d-shaft',
  number: 1,
  name: 'D-Shaft Knob',
  group: 'Knobs & Dials',
  tier: 'free',
  useWhen: 'A knob on a round metal shaft with one flat side',
  identify:
    'For volume, fan, heater-control and gas-tap style knobs that push onto a metal shaft with one flat side (a "D" shape). Pull the old knob off and look at the shaft end: round with one flat = this part.',
  keywords: ['knob', 'volume knob', 'dial', 'potentiometer', 'pot', 'gas tap', 'radio knob', 'amp knob', 'fan knob', 'd shaft', 'flat shaft', 'control knob'],
  params: [
    n('shaftDia', 'Shaft diameter', 'A', 3, 10, 0.05, 6, 'Measure the metal shaft, not the plastic knob. Measure across the round part.'),
    n('flatDepth', 'Flat-side width', 'B', 2, 9.5, 0.01, 4.5, 'Measure from the flat face straight across to the round side opposite it.'),
    n('knobDia', 'Knob outside diameter', 'C', 14, 40, 0.5, 24, 'How wide you want the knob. Copy the old knob if you have it.'),
    n('knobHeight', 'Knob height', 'D', 10, 25, 0.5, 15, 'How tall the knob is, front face to back.'),
  ],
  presets: D_SHAFT_PRESETS.map((p) => ({ label: p.label, values: { shaftDia: p.shaftDia, flatDepth: p.flatDepth } })),
  fitClass: 'rotating',
  coupon: 'A 6 mm tall ring with the exact D-shaped bore. Push it onto the shaft to check the fit.',
  profile: profile('PETG', 'Face down on the bed (bore opening up)', 4, '20%'),
  warnings: ['not-for-stove'],
  noCalipers:
    'No calipers? Most volume knobs are on a 6 mm shaft with a 4.5 mm flat - use the first preset. A 1/4 in shaft is 6.35 mm. A ruler is not accurate enough for the flat, so print the coupon first.',
  validate: (p, fit) => {
    const A = num(p, 'shaftDia');
    const B = num(p, 'flatDepth');
    const out = [];
    if (B >= A - 0.1) out.push({ level: 'error' as const, message: `The flat-side width (B) must be smaller than the shaft diameter (A = ${A} mm). Measure B from the flat face across to the round side.`, fix: { label: `Use ${(A * 0.75).toFixed(2)} mm`, values: { flatDepth: Math.round(A * 75) / 100 } } });
    else if (B < A * 0.5) out.push({ level: 'warning' as const, message: 'That flat is unusually deep (B is less than half of A). Double-check B - it is measured across, not the depth of the cut.' });
    out.push(...wallCheck(fit, 'rotating', A, num(p, 'knobDia'), 'knobDia', 'Knob diameter (C)'));
    return out;
  },
  fileKey: (p) => mm(num(p, 'shaftDia')),
  related: ['knob-splined', 'knob-round-grub', 'appliance-dial'],
};
