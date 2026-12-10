import { PI3 } from '../core/constants';
import type { PartDef, Params } from '../core/types';
import { choice, n, profile, toggle } from './helpers';

const custom = (p: Params) => p.portMode === 'custom';

export const pi3CaseDef: PartDef = {
  id: 'pi3-case',
  number: 22,
  name: 'Raspberry Pi 3 Enclosure',
  group: 'Enclosures',
  tier: 'pro',
  useWhen: 'A two-part case for a Raspberry Pi 3 (or a clone board)',
  identify: "Two-part case for a Raspberry Pi 3. Start from the Pi 3 preset, or enter your board's size.",
  keywords: ['raspberry pi', 'pi 3', 'pi case', 'enclosure', 'case', 'project box', 'sbc case', 'electronics case'],
  params: [
    n('boardLength', 'Board length', 'A', 65, 100, 0.5, PI3.length, 'Pi 3 is 85 mm. Edit only for clone boards.'),
    n('boardWidth', 'Board width', 'B', 45, 70, 0.5, PI3.width, 'Pi 3 is 56 mm.'),
    choice('portMode', 'Port layout', [['preset', 'Pi 3 preset (fixed)'], ['custom', 'Custom offsets (Pro)']], 'preset'),
    n('usbShift', 'Move USB / Ethernet', undefined, -5, 5, 0.1, 0, 'Slide all short-edge ports along the edge.', { showIf: custom, pro: true }),
    n('powerShift', 'Move power port', undefined, -5, 5, 0.1, 0, undefined, { showIf: custom, pro: true }),
    n('hdmiShift', 'Move HDMI', undefined, -5, 5, 0.1, 0, undefined, { showIf: custom, pro: true }),
    n('audioShift', 'Move audio jack', undefined, -5, 5, 0.1, 0, undefined, { showIf: custom, pro: true }),
    toggle('lid', 'Include lid', true),
    toggle('vents', 'Top vents', true),
    toggle('gpioSlot', 'GPIO slot in lid', true),
    toggle('mountHoles', '4 mounting holes (M2.5)', true),
  ],
  presets: [{ label: 'Raspberry Pi 3 (85 x 56)', values: { boardLength: 85, boardWidth: 56, portMode: 'preset', usbShift: 0, powerShift: 0, hdmiShift: 0, audioShift: 0 } }],
  fitClass: 'loose',
  coupon: 'One corner of the base with the Ethernet and a USB cutout and one mounting hole - drop the board corner in and confirm the ports line up.',
  profile: profile('PETG', 'Base open-side up, lid face down (as exported)', 3, '15%', { materialNote: 'PLA or PETG. PETG if it lives somewhere warm.' }),
  warnings: [],
  notes: () => [
    'Fit the board USB / Ethernet end first, tilted, then lower the other end. Take the microSD card out while fitting.',
    'Screws: 4 x M2.5 x 6 mm self-tapping (or M2.5 machine screws - they cut their own thread).',
  ],
  fileKey: () => 'pi3',
  related: [],
};
