import type { PartDef } from '../core/types';
import { HOSE_THREADS } from '../geometry/hose-adapter';
import { choice, mm, n, num, profile } from './helpers';

export const hoseAdapterDef: PartDef = {
  id: 'hose-adapter',
  number: 32,
  name: 'Tap-to-Hose Adapter',
  group: 'Bath, Window & Garden',
  tier: 'pro',
  useWhen: 'You need to connect a hose to an outdoor tap or a kitchen spout',
  identify:
    'Screws onto a tap and gives you a barb to push a hose onto - garden taps (US garden hose thread or UK/EU BSP), and kitchen or bathroom spouts once the aerator is unscrewed. Fit a rubber washer inside, as you would with any hose fitting.',
  keywords: ['hose adapter', 'garden hose', 'tap adapter', 'faucet adapter', 'hose barb', 'outdoor tap', 'spigot', 'aerator thread', 'm22', 'm24', 'bsp', 'ght', 'hose connector'],
  params: [
    choice('thread', 'Tap thread', Object.entries(HOSE_THREADS).map(([k, t]) => [k, t.label] as [string, string]), 'ght-f'),
    n('barbDia', 'Hose inside diameter', 'A', 6, 24, 0.5, 13, 'The inside of the hose. 1/2" hose = 13 mm, 3/4" = 19 mm.'),
    n('barbLength', 'Barb length', 'B', 12, 40, 0.5, 25, 'How far the hose pushes on.'),
  ],
  presets: [
    { label: '1/2" hose', values: { barbDia: 13 } },
    { label: '5/8" hose', values: { barbDia: 16 } },
    { label: '3/4" hose', values: { barbDia: 19 } },
  ],
  fitClass: 'loose',
  coupon: 'Only the threaded part (6 mm). Screw it onto the tap by hand: it should go on smoothly for a full turn.',
  profile: profile('PETG', 'Thread down on the bed (as exported)', 5, '100%', { materialNote: 'PETG (ASA outdoors in full sun). 100% infill so it does not weep.' }),
  warnings: ['low-pressure'],
  noCalipers: 'No calipers? Outdoor taps in the US are 3/4" GHT; in the UK and Europe 3/4" BSP. Kitchen spouts: outside thread = M22, inside thread = M24.',
  notes: (p) => [
    'Fit a standard rubber hose washer in the thread before use, and a hose clip over the barb.',
    ...(String(p.thread).startsWith('bsp') ? ['BSP threads are 55-degree; this uses a 60-degree profile with extra clearance - the washer makes the seal.'] : []),
  ],
  fileKey: (p) => `${p.thread}-${mm(num(p, 'barbDia'))}`,
  related: ['vacuum-adapter', 'spacer'],
};
