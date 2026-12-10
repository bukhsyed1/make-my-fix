import type { PartDef } from '../core/types';
import { choice, mm, n, num, profile } from './helpers';

export const tubePlugDef: PartDef = {
  id: 'tube-plug',
  number: 27,
  name: 'Tube End Plug',
  group: 'Feet Caps & Spacers',
  tier: 'free',
  useWhen: 'A missing plug inside the open end of a tube leg or rail',
  identify:
    'A plug that pushes INTO the open end of a metal tube - chair and table legs, bed frames, gym equipment, railings, trolleys. Round, square or rectangular. Ribs grip the inside of the tube. (If the cap goes over the outside of the leg, use the Furniture Foot instead.)',
  keywords: ['tube plug', 'end cap', 'tube insert', 'chair leg plug', 'leg insert', 'square tube', 'pipe plug', 'rail end', 'blanking plug', 'gym', 'ferrule insert'],
  params: [
    choice('shape', 'Tube shape', [['round', 'Round'], ['square', 'Square'], ['rect', 'Rectangular']], 'round'),
    n('insideA', 'Inside width (or diameter)', 'A', 5, 60, 0.1, 22, 'Measure the INSIDE of the tube end.'),
    n('insideB', 'Inside height', 'B', 5, 60, 0.1, 12, 'The other inside side of a rectangular tube.', { showIf: (p) => p.shape === 'rect' }),
    n('wall', 'Tube wall thickness', 'C', 0.6, 5, 0.1, 1.5, 'The cap covers the tube wall, so it matches the outside.'),
    n('plugDepth', 'Plug depth', 'D', 6, 30, 0.5, 12, 'How far it goes into the tube.'),
    n('flange', 'Cap thickness', undefined, 1.5, 6, 0.5, 3, 'The visible end. Thicker for legs that stand on the floor.'),
  ],
  fitClass: 'snug',
  coupon: 'A 7 mm ribbed plug without the cap. Push it in: it should need a firm push and not fall out.',
  profile: profile('PETG', 'Cap down on the bed, plug up (as exported)', 3, '20%', { materialNote: 'PETG for rails and indoor legs; TPU for legs on hard floors (quiet, grips).' }),
  warnings: [],
  noCalipers: 'No calipers? Measure the outside with a ruler and take away twice the wall thickness (most furniture tube walls are 1-1.5 mm).',
  notes: () => ['The core is slightly loose; the ribs stand 0.45 mm proud and flex as it goes in. Too tight? choose Looser. Falls out? choose Tighter.'],
  fileKey: (p) => (p.shape === 'rect' ? `${mm(num(p, 'insideA'))}x${mm(num(p, 'insideB'))}` : `${p.shape}-${mm(num(p, 'insideA'))}`),
  related: ['furniture-foot', 'glide-pad', 'corner-protector'],
};
