import type { PartDef } from '../core/types';
import { coarsePitch } from '../geometry/common';
import { choice, n, num, profile, toggle } from './helpers';

export const fridgeFootDef: PartDef = {
  id: 'fridge-foot',
  number: 13,
  name: 'Fridge Foot (levelling foot)',
  group: 'Appliance Parts',
  // Free on purpose: it is the headline promise (Section 1), a hero part published free on
  // MakerWorld (Section 13), and acceptance test 10 needs a fresh user to download it.
  tier: 'free',
  useWhen: 'A broken screw-in levelling foot on a fridge, washer or appliance (e.g. Samsung)',
  identify:
    'For screw-in levelling feet on fridges and appliances. Measure the stem that screws into the fridge, or the threaded hole it came out of.',
  keywords: ['fridge foot', 'fridge feet', 'samsung', 'levelling foot', 'leveling foot', 'leveling leg', 'appliance foot', 'washing machine foot', 'refrigerator', 'freezer foot', 'adjustable foot', 'screw foot'],
  params: [
    n('stemDia', 'Thread / stem diameter', 'A', 6, 12, 0.1, 8, 'Measure across the threads of the stem. If the foot is lost, measure the hole in the fridge frame instead - and use the fit-test coupon first.'),
    n('stemLength', 'Stem length', 'B', 10, 30, 0.5, 18, 'From the top of the pad to the tip of the stem.'),
    n('padDia', 'Foot pad diameter', 'C', 28, 55, 0.5, 38, 'Across the round pad that sits on the floor.'),
    n('padHeight', 'Pad height', 'D', 6, 18, 0.5, 10, 'Thickness of the pad.'),
    choice('stemStyle', 'Stem type', [['thread', 'Real screw thread (metric)'], ['ribbed', 'Ribbed stem - grips the thread']], 'thread'),
    choice('pitch', 'Thread pitch', [['auto', 'Standard for this size'], ['1', '1.0 mm'], ['1.25', '1.25 mm'], ['1.5', '1.5 mm'], ['1.75', '1.75 mm']], 'auto', { showIf: (p) => p.stemStyle !== 'ribbed', tip: 'Thread pitch is the distance between ridges. "Standard" uses metric coarse, which most appliance feet use.' }),
    toggle('tpuPad', 'Separate TPU grip pad', false, { tip: 'Adds a soft TPU cup for the foot to sit in - quieter, does not slide.' }),
  ],
  fitClass: 'sliding',
  coupon: 'Only the stem and a short thread boss on a flat disc (about 15 minutes or less). Screw it in: too tight or too loose? Move the fit slider and reprint the coupon only.',
  profile: profile('PETG', 'Sole down on the bed (as exported), no supports', 4, '25%', { materialNote: 'ASA if the fridge sits in a hot garage. The optional grip pad prints in TPU.' }),
  warnings: ['hot-garage'],
  noCalipers: 'No calipers? Most fridge feet are M8 (8 mm) or M10. Compare the stem with a known bolt, then print the coupon - it costs about a gram of filament.',
  validate: (p) => {
    const out = [];
    if (num(p, 'padDia') < num(p, 'stemDia') + 10)
      out.push({ level: 'warning' as const, message: 'The pad is barely wider than the stem - the foot may tip.', fix: { label: `Use ${num(p, 'stemDia') + 20} mm pad`, values: { padDia: Math.min(55, num(p, 'stemDia') + 20) } } });
    return out;
  },
  notes: (p) => {
    const d = num(p, 'stemDia');
    if (p.stemStyle === 'ribbed') return ['Ribbed stem - grips the thread. It is not a true screw thread: push and twist it in. Use this if you do not know the thread pitch.'];
    const pitch = p.pitch === 'auto' || !p.pitch ? coarsePitch(d) : Number(p.pitch);
    return [`Real screw thread: M${d} x ${pitch} (metric${p.pitch === 'auto' ? ' coarse' : ''}). Right-hand thread - screw it in clockwise.`];
  },
  fileKey: (p) => `${Math.round(num(p, 'stemDia') * 10) / 10}mm-stem`,
  related: ['glide-pad', 'furniture-foot'],
};
