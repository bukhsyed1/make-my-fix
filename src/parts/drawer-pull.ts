import type { PartDef } from '../core/types';
import { n, num, profile } from './helpers';

export const drawerPullDef: PartDef = {
  id: 'drawer-pull',
  number: 6,
  name: 'Drawer / Cabinet Pull',
  group: 'Home & Storage',
  tier: 'free',
  useWhen: 'A broken or missing bar handle on a drawer or cupboard door',
  identify:
    'A bar handle held by two screws from inside the drawer. Measure the distance between the two screw holes, centre to centre - handles come in standard sizes (64, 96, 128, 160 mm). Uses your existing M4 cabinet screws.',
  keywords: ['drawer handle', 'drawer pull', 'cabinet handle', 'cupboard handle', 'kitchen handle', 'door pull', 'bar handle', 'wardrobe handle'],
  params: [
    { ...n('holeSpacing', 'Screw hole spacing (centre to centre)', 'A', 32, 192, 1, 96, 'Measure from the middle of one screw hole to the middle of the other.') },
    n('projection', 'How far it sticks out', 'B', 20, 40, 0.5, 28, 'From the drawer front to the outside of the bar.'),
    n('barDia', 'Bar thickness', 'C', 8, 14, 0.5, 10, 'How thick the bar is to grip.'),
  ],
  presets: [64, 96, 128, 160].map((s) => ({ label: `${s} mm`, values: { holeSpacing: s } })),
  fitClass: 'sliding',
  coupon: 'One mounting foot of the handle with its screw hole - screw it on to check the screw bites.',
  profile: profile('PETG', 'Lying on its side (as exported) - strongest for pulling', 4, '25%'),
  warnings: [],
  noCalipers: 'A ruler is fine here: hole spacing is almost always one of 64, 96, 128 or 160 mm - tap the nearest preset.',
  notes: () => ['Screw holes are sized for standard M4 cabinet screws to cut their own thread. Do not over-tighten.'],
  fileKey: (p) => `${Math.round(num(p, 'holeSpacing'))}mm`,
  related: ['l-bracket', 'hinge'],
};
