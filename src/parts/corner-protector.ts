import type { PartDef } from '../core/types';
import { mm, n, num, profile } from './helpers';

export const cornerProtectorDef: PartDef = {
  id: 'corner-protector',
  number: 24,
  name: 'Corner Protector / Edge Cap',
  group: 'Feet Caps & Spacers',
  tier: 'pro',
  useWhen: 'Soften a sharp table or shelf corner, or replace a lost corner cap',
  identify: 'A cap that slides over the corner of a table top, shelf or panel. Print in TPU for bumps (child safety corners), PETG for a hard cap.',
  keywords: ['corner protector', 'corner guard', 'edge cap', 'table corner', 'baby proof', 'child safety corner', 'bumper', 'panel corner'],
  params: [
    n('panelThickness', 'Panel thickness', 'A', 8, 30, 0.5, 18, 'Measure the thickness of the table top or panel.'),
    n('legLength', 'Cap leg length', 'B', 18, 40, 0.5, 25, 'How far the cap covers along each edge.'),
    n('radius', 'Corner radius', 'C', 2, 8, 0.5, 4, 'How rounded the panel corner is (2 = nearly square).'),
  ],
  fitClass: 'snug',
  coupon: 'A short slice of the corner - slide it on to check the grip.',
  profile: profile('TPU', 'Standing on its diagonal face (as exported), no supports', 3, '20%'),
  warnings: [],
  fileKey: (p) => `${mm(num(p, 'panelThickness'))}-panel`,
  related: ['furniture-foot', 'glide-pad'],
};
