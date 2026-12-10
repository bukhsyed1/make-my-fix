import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const bedSlatHolderDef: PartDef = {
  id: 'bed-slat-holder',
  number: 26,
  name: 'Bed Slat Holder',
  group: 'Home & Storage',
  tier: 'free',
  useWhen: 'A broken or missing plastic cap on the end of a bed slat',
  identify:
    'The plastic cap on each end of a sprung wooden bed slat. It holds the slat in place on the bed rail - with a peg that drops into a hole in the rail, or with a small screw. Measure the slat end, and the hole in the rail.',
  keywords: ['bed slat', 'slat holder', 'slat cap', 'slat end', 'bed frame', 'ikea bed', 'slatted base', 'lattoflex', 'bed slat clip', 'bed rail'],
  params: [
    n('slatWidth', 'Slat width', 'A', 25, 80, 0.5, 53, 'Across the flat face of the slat.'),
    n('slatThickness', 'Slat thickness', 'B', 5, 15, 0.1, 8, 'How thick the slat is at the end.'),
    n('pocketDepth', 'How far the slat goes in', 'C', 10, 40, 0.5, 20, 'Copy the old holder; 20 mm suits most beds.'),
    choice('mount', 'Held by', [['peg', 'Peg into a hole in the rail'], ['screw', 'A small screw']], 'peg'),
    n('pegDia', 'Rail hole diameter', 'D', 4, 12, 0.1, 8, 'Measure the hole in the bed rail the peg drops into.', { showIf: (p) => p.mount === 'peg' }),
    n('pegLength', 'Peg length', undefined, 5, 20, 0.5, 10, 'How deep the rail hole is.', { showIf: (p) => p.mount === 'peg' }),
    n('screwDia', 'Screw size', undefined, 3, 5, 0.1, 4, '4 mm wood screw is typical.', { showIf: (p) => p.mount === 'screw' }),
  ],
  presets: [
    { label: '53 × 8 mm', values: { slatWidth: 53, slatThickness: 8 } },
    { label: '63 × 8 mm', values: { slatWidth: 63, slatThickness: 8 } },
    { label: '68 × 10 mm', values: { slatWidth: 68, slatThickness: 10 } },
  ],
  fitClass: 'sliding',
  coupon: 'A 6 mm ring of the slat pocket (and a peg on a small disc, for the peg version). Slide the ring onto the slat end and try the peg in the rail hole.',
  profile: profile('PETG', 'Closed end down, pocket opening up (as exported)', 4, '40%'),
  warnings: [],
  noCalipers: 'No calipers? Lay the slat end on paper, draw round it and measure with a ruler. For the rail hole, try drill bits in it - the one that just fits is the size.',
  notes: () => ['The slat must rest on the bed rail; the holder only keeps it in place. If the rail ledge is broken, a printed holder will not carry the weight.'],
  fileKey: (p) => `${mm(num(p, 'slatWidth'))}x${mm(num(p, 'slatThickness'))}`,
  related: ['shelf-pin', 'furniture-foot', 'tube-plug'],
  quantityNote: 'Most beds need one holder at each end of every slat - print a set (Bambu Studio: right-click → Add instance).',
};
