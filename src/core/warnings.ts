import type { WarningKey } from './types';

export const SAFETY_SENTENCE =
  'Do not use a printed part where heat, weight, or safety depends on it. Printed plastic is weaker and melts sooner than the original part.';

export interface WarningText {
  title: string;
  body: string;
  level: 'danger' | 'caution' | 'info';
}

/** Warnings are data: parts list keys, the wizard renders them at Measure and Export. */
export const WARNINGS: Record<WarningKey, WarningText> = {
  'not-for-stove': {
    title: 'Not for stoves, ovens, grills or heaters',
    body: `Never use this on a stove, oven, grill, heater or any knob near open heat. ${SAFETY_SENTENCE}`,
    level: 'danger',
  },
  'light-loads': {
    title: 'Light loads only',
    body: `Light means keys, towels, cables, a small bag. Never for hanging people, heavy shelves, or anything overhead. ${SAFETY_SENTENCE}`,
    level: 'danger',
  },
  'light-curtains': {
    title: 'Light and medium curtains only',
    body: `Fine for sheers and ordinary curtains on a light rod. Not for heavy blackout or thermal curtains, or for anyone pulling on them. ${SAFETY_SENTENCE}`,
    level: 'danger',
  },
  'hot-wet': {
    title: 'Hot water and detergent',
    body: 'Dishwashers get hot and wet. Print this in PETG at minimum, ASA preferred. PLA softens at about 57 °C and will warp in a dishwasher.',
    level: 'caution',
  },
  'hot-garage': {
    title: 'Hot garage? Use ASA',
    body: 'PETG is fine indoors. If the appliance sits in a hot garage or near a heat source, print in ASA (enclosed printer needed).',
    level: 'caution',
  },
  'not-life-safety': {
    title: 'Not for life-safety straps',
    body: `Fine for bags, backpacks, camera and luggage straps. Never for climbing, lifting, child seats, harnesses, or leads for strong dogs. ${SAFETY_SENTENCE}`,
    level: 'danger',
  },
  'low-pressure': {
    title: 'Garden taps and spouts only',
    body: 'For a garden hose or a sink spout, with a rubber washer. Not for mains supply lines, under-sink plumbing, pressure washers, or anything left under pressure unattended. Turn the tap off when you are done.',
    level: 'danger',
  },
  'safety-general': {
    title: 'Not a safety part',
    body: SAFETY_SENTENCE,
    level: 'danger',
  },
};
