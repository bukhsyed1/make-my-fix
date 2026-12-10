import type { PartDef } from '../core/types';
import { n, num, profile } from './helpers';

export const remoteBackDef: PartDef = {
  id: 'remote-back',
  number: 21,
  name: 'Remote Back (lip-shell)',
  group: 'Appliance Parts',
  tier: 'pro',
  useWhen: 'The whole back of a remote is cracked or missing',
  identify:
    'A replacement back for a remote control: a thin back plate with a lip around the edge and snap clips at the ends. If the whole back is missing, this is a lip-shell, not a full remote body - the buttons and circuit board stay in the original front half.',
  keywords: ['remote back', 'remote control', 'back cover', 'remote shell', 'remote case', 'tv remote', 'controller back'],
  params: [
    n('length', 'Remote length', 'A', 80, 180, 0.5, 120, 'Measure the remote end to end.'),
    n('width', 'Remote width', 'B', 30, 65, 0.5, 45, 'Measure across the remote.'),
    n('cornerRadius', 'Corner roundness', 'C', 2, 10, 0.5, 6, 'Radius of the corners when you look from above.'),
    { ...n('clipCount', 'Number of clips', 'D', 2, 4, 1, 2, 'Clips are shared between the two ends.'), unit: 'count' },
  ],
  fitClass: 'snug',
  coupon: 'One end of the shell with its clip(s) - press it on to check the click.',
  profile: profile('PETG', 'Outside face down on the bed', 3, '100%'),
  warnings: [],
  notes: () => ['This is a lip-shell back, not a full remote body. It clips onto the remaining front half.'],
  fileKey: (p) => `${Math.round(num(p, 'length'))}x${Math.round(num(p, 'width'))}mm`,
  related: ['battery-cover'],
};
