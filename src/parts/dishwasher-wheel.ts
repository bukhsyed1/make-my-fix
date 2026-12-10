import { Fit } from '../core/fit';
import type { PartDef } from '../core/types';
import { minWheelR } from '../geometry/dishwasher-wheel';
import { choice, mm, n, num, profile, round } from './helpers';

export const dishwasherWheelDef: PartDef = {
  id: 'dishwasher-wheel',
  number: 25,
  name: 'Dishwasher Rack Wheel',
  group: 'Appliance Parts',
  tier: 'free',
  useWhen: 'A broken or missing wheel on a dishwasher basket',
  identify:
    'The small plastic roller on the side of a dishwasher basket that runs along the rail. Measure the metal or plastic axle it sits on, the old wheel, and how wide it is. If the axle has a head or a groove, choose the snap hub so the wheel clicks on.',
  keywords: ['dishwasher wheel', 'rack wheel', 'basket wheel', 'roller', 'dishwasher roller', 'lower rack', 'upper rack', 'bosch', 'samsung', 'whirlpool', 'wheel'],
  params: [
    n('axleDia', 'Axle diameter', 'A', 3, 9, 0.05, 6.5, 'Measure the pin the wheel turns on.'),
    n('wheelDia', 'Wheel diameter', 'B', 18, 45, 0.5, 30, 'Measure across the old wheel (or a wheel next to it).'),
    n('wheelWidth', 'Wheel width', 'C', 5, 16, 0.5, 9, 'How thick the wheel is.'),
    choice('hub', 'Hub', [['plain', 'Plain - slides on'], ['snap', 'Snap lip - clicks over a head or groove']], 'plain'),
  ],
  presets: [
    { label: '25 mm wheel', values: { wheelDia: 25, wheelWidth: 8 } },
    { label: '30 mm wheel', values: { wheelDia: 30, wheelWidth: 9 } },
    { label: '38 mm wheel', values: { axleDia: 6.6, wheelDia: 38, wheelWidth: 10 } },
  ],
  fitClass: 'rotating',
  coupon: 'Just the hub ring (2.4 mm wall). Push it on the axle: it should turn freely without wobbling.',
  profile: profile('PETG', 'Flat on the bed (as exported)', 4, '40%', { materialNote: 'PETG at minimum. PLA breaks within weeks in a dishwasher.' }),
  warnings: ['hot-wet'],
  noCalipers: 'No calipers? Most rack axles are 6-7 mm (about the width of a pencil). Print the coupon first - it costs a gram.',
  validate: (p, fit) => {
    const rb = new Fit(fit, 'rotating').bore(num(p, 'axleDia')) / 2;
    const need = round(2 * minWheelR(rb), 0.5);
    return num(p, 'wheelDia') < need
      ? [{ level: 'warning', message: `The wheel is too small to keep a strong wall round a ${(rb * 2).toFixed(2)} mm axle hole; it will be made ${need} mm.`, fix: { label: `Use ${need} mm`, values: { wheelDia: need } } }]
      : [];
  },
  notes: (p) => (p.hub === 'snap' ? ['Snap hub: three slots let the hub open over the axle head, and a 45-degree lip holds it on.'] : []),
  fileKey: (p) => `${mm(num(p, 'axleDia'))}-axle-${mm(num(p, 'wheelDia'))}`,
  related: ['dishwasher-clip', 'spacer'],
};
