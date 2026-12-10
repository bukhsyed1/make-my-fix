import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const dishwasherClipDef: PartDef = {
  id: 'dishwasher-clip',
  number: 15,
  name: 'Dishwasher Rack Clip',
  group: 'Appliance Parts',
  tier: 'pro',
  useWhen: 'A broken clip or tine holder on a dishwasher rack',
  identify:
    'A clip that snaps onto two parallel wires of a dishwasher rack - to replace a broken tine clip or hold a loose row of tines. Measure the wire thickness and the gap between the two wires.',
  keywords: ['dishwasher', 'rack clip', 'tine clip', 'dish rack', 'basket clip', 'bosch dishwasher', 'wire clip', 'rack repair'],
  params: [
    n('wireDia', 'Wire diameter', 'A', 3, 5.5, 0.1, 4, 'Measure the rack wire including its plastic coating.'),
    n('clipLength', 'Clip length (along the wires)', 'B', 20, 40, 0.5, 28, 'How long the clip is along the wire.'),
    n('tineSpacing', 'Wire spacing (centre to centre)', 'C', 16, 30, 0.5, 22, 'From the middle of one wire to the middle of the next.'),
  ],
  fitClass: 'snug',
  coupon: 'A 5 mm slice with one wire grip - snap it on the rack to check the click.',
  profile: profile('ASA', 'Bar down on the bed (as exported)', 4, '30%', { materialNote: 'Heat + water: PETG minimum, ASA preferred.' }),
  warnings: ['hot-wet'],
  fileKey: (p) => `${mm(num(p, 'wireDia'))}-wire`,
  related: ['cable-clip', 'fridge-shelf-clip'],
};
