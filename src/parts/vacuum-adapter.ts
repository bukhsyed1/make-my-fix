import type { PartDef } from '../core/types';
import { choice, n, num, profile } from './helpers';

const STYLE: [string, string][] = [
  ['over', 'Slides OVER a pipe (measure the pipe outside)'],
  ['inside', 'Slides INSIDE a hose or port (measure its inside)'],
];

export const vacuumAdapterDef: PartDef = {
  id: 'vacuum-adapter',
  number: 11,
  name: 'Vacuum Hose Adapter',
  group: 'Home & Storage',
  tier: 'free',
  useWhen: 'Connect a vacuum hose to a tool or a different-size pipe',
  identify:
    'A tube that joins two round ends of different sizes - vacuum hoses, dust extraction, shop vacs. For each end, say whether the adapter slides over a pipe or inside a hose. Ends that differ by more than 8 mm get a gentle taper.',
  keywords: ['vacuum', 'hoover', 'hose adapter', 'shop vac', 'dust extractor', 'pipe adapter', 'reducer', 'dyson', 'nozzle', 'hose connector'],
  params: [
    n('endA', 'End A diameter', 'A', 25, 60, 0.5, 32, 'Measure across the round end it connects to (see the style below).'),
    choice('styleA', 'End A connects by', STYLE, 'over'),
    n('endB', 'End B diameter', 'B', 25, 60, 0.5, 35, 'Measure the other round end.'),
    choice('styleB', 'End B connects by', STYLE, 'inside'),
    n('length', 'Total length', 'C', 40, 100, 1, 60, 'Longer ends hold more firmly.'),
  ],
  couponParams: [choice('couponEnd', 'Which end to test', [['A', 'End A'], ['B', 'End B']], 'A')],
  fitClass: 'snug',
  coupon: 'A 12 mm ring of one end (choose which) - push it on to check the friction fit.',
  profile: profile('PETG', 'Upright, wider end down (as exported)', 4, '15%'),
  warnings: [],
  noCalipers: 'No calipers? Wrap paper round the pipe, mark the overlap, measure and divide by 3.14. Most vacuum fittings are 32 or 35 mm.',
  fileKey: (p) => `${Math.round(num(p, 'endA'))}-to-${Math.round(num(p, 'endB'))}mm`,
  related: ['spacer'],
};
