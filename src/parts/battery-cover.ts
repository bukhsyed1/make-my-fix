import type { PartDef } from '../core/types';
import { choice, n, num, profile } from './helpers';

export const batteryCoverDef: PartDef = {
  id: 'battery-cover',
  number: 12,
  name: 'Battery Cover',
  group: 'Appliance Parts',
  tier: 'free',
  useWhen: 'The battery door is lost from a remote, toy or gadget',
  identify:
    'A replacement battery door: a tongue on one end slides under the case edge, a flexible clip on the other end clicks in. Measure the opening the door covers. Remote controls are the most common use.',
  keywords: ['battery cover', 'battery door', 'remote control', 'remote back', 'battery lid', 'toy battery', 'tv remote', 'aa cover'],
  params: [
    n('length', 'Opening length', 'A', 30, 110, 0.5, 60, 'Measure the long side of the opening, edge to edge.'),
    n('width', 'Opening width', 'B', 18, 60, 0.5, 30, 'Measure the short side of the opening.'),
    n('lipHeight', 'Clip / lip depth', 'C', 2, 5, 0.1, 3, 'How deep the clip needs to reach inside the case.'),
    choice('clipSide', 'Where is the clip?', [['end', 'On a short end'], ['side', 'On a long side']], 'end'),
  ],
  fitClass: 'snug',
  coupon: 'The 10 mm clip end of the cover - clip it in to check the click and the width.',
  profile: profile('PETG', 'Outside face down on the bed', 3, '100%', { materialNote: 'PLA also works for remotes.' }),
  warnings: [],
  noCalipers: 'A ruler is okay for the length and width - print the clip-end coupon first and adjust the fit slider.',
  fileKey: (p) => `${Math.round(num(p, 'length'))}x${Math.round(num(p, 'width'))}mm`,
  related: ['remote-back'],
};
