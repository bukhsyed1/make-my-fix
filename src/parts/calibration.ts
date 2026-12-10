import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

/** Not in the library grid: the one-time per-printer calibration plate (Section 9). */
export const calibrationDef: PartDef = {
  id: 'calibration',
  number: 0,
  name: 'Printer Calibration Coupon',
  group: 'Clips Pins & Brackets',
  tier: 'free',
  useWhen: 'Teach the app how your printer prints holes and pegs',
  identify: 'A small plate with six numbered holes and six numbered pegs at known sizes around a reference size you have (a 6 mm drill bit, a shaft, a bolt).',
  keywords: [],
  params: [n('refDia', 'Reference size', 'A', 3, 12, 0.05, 6, 'Something round you know the exact size of - a 6 mm drill bit shank is ideal.')],
  fitClass: 'snug',
  coupon: 'The calibration plate is the coupon.',
  couponIsFullPart: true,
  profile: profile('PETG', 'Flat on the bed', 3, '20%', { materialNote: 'Print it in the material you use most.' }),
  warnings: [],
  fileKey: (p) => mm(num(p, 'refDia')),
};
