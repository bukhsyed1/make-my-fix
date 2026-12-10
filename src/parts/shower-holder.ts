import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const showerHolderDef: PartDef = {
  id: 'shower-holder',
  number: 30,
  name: 'Shower Head Holder (rail)',
  group: 'Bath, Window & Garden',
  tier: 'free',
  useWhen: 'The holder that grips the shower rail has cracked',
  identify:
    'The holder on a shower slide rail that the hand shower sits in. One side grips the round rail, the other is a cup the shower handle drops into. Snap-on fits most rails; the screw clamp can be tightened and is the one to choose if your rail has the original holder\'s screw.',
  keywords: ['shower', 'shower head holder', 'shower rail', 'slide rail', 'shower bracket', 'hand shower', 'riser rail', 'bathroom', 'shower clip'],
  params: [
    n('railDia', 'Rail diameter', 'A', 16, 32, 0.1, 22, 'Measure the round rail. 18, 22 and 25 mm are common.'),
    n('handleDia', 'Handle diameter where it sits', 'B', 15, 35, 0.5, 22, 'Measure the shower handle just above where the hose joins.'),
    n('height', 'Holder height', 'C', 15, 50, 0.5, 30, 'Taller grips the rail better.'),
    choice('clamp', 'Rail grip', [['snap', 'Snap on'], ['screw', 'Screw clamp (M4)']], 'snap'),
  ],
  presets: [
    { label: '18 mm rail', values: { railDia: 18 } },
    { label: '22 mm rail', values: { railDia: 22 } },
    { label: '25 mm rail', values: { railDia: 25 } },
  ],
  fitClass: 'snug',
  coupon: 'A 6 mm slice of the rail grip and the cup. Snap it on the rail and drop the handle in.',
  profile: profile('PETG', 'Upright, as exported (rail and cup both vertical)', 4, '30%', { materialNote: 'PETG or ASA - steam and hot water soften PLA.' }),
  warnings: [],
  notes: (p) => (p.clamp === 'screw' ? ['Hardware: 1 x M4 x 20 mm screw and an M4 nut (stainless).'] : ['The snap grip is a firm push-fit. If it slides down, choose Tighter or use the screw clamp.']),
  fileKey: (p) => `${mm(num(p, 'railDia'))}-rail`,
  related: ['curtain-bracket', 'desk-hook'],
};
