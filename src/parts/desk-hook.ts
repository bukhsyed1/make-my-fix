import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const deskHookDef: PartDef = {
  id: 'desk-hook',
  number: 9,
  name: 'Wall / Desk-Edge Hook',
  group: 'Home & Storage',
  tier: 'free',
  useWhen: 'Hang headphones, a bag or keys from a desk, shelf or door edge',
  identify: 'A hook that clamps over the edge of a desk, shelf or door - no screws. Measure how thick the edge is.',
  keywords: ['hook', 'desk hook', 'headphone hook', 'bag hook', 'door hook', 'shelf hook', 'over the door', 'edge hook', 'hanger'],
  params: [
    n('panelThickness', 'Edge thickness', 'A', 10, 40, 0.5, 18, 'Measure the thickness of the desk top, shelf or door.'),
    n('hookDepth', 'Hook drop', 'B', 20, 50, 0.5, 30, 'How far below the edge the hook hangs.'),
  ],
  fitClass: 'snug',
  coupon: 'Just the clamp part, 5 mm wide - slide it on the edge to check it grips.',
  profile: profile('PETG', 'Lying flat on its side (as exported)', 4, '30%'),
  warnings: ['light-loads'],
  noCalipers: 'A ruler is fine: hold it against the edge and read the thickness to the nearest half millimetre.',
  fileKey: (p) => `${mm(num(p, 'panelThickness'))}-edge`,
  related: ['pegboard-hook', 'curtain-bracket'],
};
