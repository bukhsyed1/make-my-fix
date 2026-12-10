import type { PartDef } from '../core/types';
import { pullRingThickness } from '../geometry/zipper-pull';
import { mm, n, num, profile } from './helpers';

export const zipperPullDef: PartDef = {
  id: 'zipper-pull',
  number: 28,
  name: 'Zipper Pull Tab',
  group: 'Bags & Straps',
  tier: 'free',
  useWhen: 'The tab snapped off a zip but the slider still works',
  identify:
    'Replaces the tab you pull on a zip - on jackets, bags, tents and luggage - when the slider itself is fine. The ring has a narrow slit: press the slider\'s little bridge through it and it clicks closed. (If the slider is broken, a printed slider will not last - replace the slider instead.)',
  keywords: ['zipper', 'zip pull', 'zipper pull', 'zip tab', 'puller', 'jacket zip', 'bag zip', 'luggage zip', 'tent zip', 'slider tab'],
  params: [
    n('gapHeight', 'Gap under the bridge', 'A', 1.2, 6, 0.1, 2.5, 'The opening on the slider where the old tab went through.'),
    n('barThickness', 'Bridge thickness', 'B', 0.8, 4, 0.1, 1.5, 'The little bar on the slider the tab hangs from.'),
    n('tabLength', 'Tab length', 'C', 12, 45, 0.5, 25, 'How long you want the tab you hold.'),
  ],
  fitClass: 'loose',
  coupon: 'The ring and 5 mm of the tab. Push the bridge through the slit: it should click in and swing freely.',
  profile: profile('PETG', 'Flat on the bed (as exported)', 3, '100%', { materialNote: 'PETG or TPU (TPU will not snap). PLA is brittle here.' }),
  warnings: [],
  noCalipers: 'No calipers? Most clothing zips have a 2-3 mm gap and a 1.5 mm bridge - keep the standard size and print the coupon.',
  validate: (p) => {
    const gap = num(p, 'gapHeight');
    return gap - 0.35 < 1.0 ? [{ level: 'warning', message: `A ${gap} mm gap only leaves room for a 1 mm ring - print in TPU or PETG, and handle it gently.` }] : [];
  },
  notes: (p) => [`The ring is ${pullRingThickness(num(p, 'gapHeight')).toFixed(1)} mm thick so it passes under the bridge; the part you hold is 2.4 mm.`],
  fileKey: (p) => `${mm(num(p, 'gapHeight'))}-gap`,
  related: ['strap-buckle', 'cable-clip'],
};
