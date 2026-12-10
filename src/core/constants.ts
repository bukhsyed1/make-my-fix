/**
 * Appendix B - every numeric constant in one place. Units are millimetres.
 * Geometry functions read from here; they never hard-code a clearance.
 */
export const FDM_ACCURACY = 0.2; // +/- mm overall
export const HOLE_COMPENSATION = 0.2; // Bore = shaft + 0.2 mm starting point (holes print 0.1-0.3 undersize)

export type FitClass = 'press' | 'snug' | 'sliding' | 'rotating' | 'loose';

/** Clearance per side for each fit class (Section 9). Ranges in the spec use these points. */
export const CLEARANCE: Record<FitClass, number> = {
  press: 0.05, // 0 - 0.05
  snug: 0.1,
  sliding: 0.15, // 0.15 - 0.2
  rotating: 0.25,
  loose: 0.35, // 0.3 - 0.4
};

export const FIT_CLASS_LABEL: Record<FitClass, string> = {
  press: 'press',
  snug: 'snug',
  sliding: 'sliding',
  rotating: 'rotating',
  loose: 'loose',
};

/** Fit slider: Tighter / Standard / Looser = -0.1 / 0 / +0.1 mm per side. */
export const FIT_STEP_MM = 0.1;
export type FitStep = -1 | 0 | 1;
export const FIT_STEP_LABEL: Record<string, string> = { '-1': 'Tighter', '0': 'Standard', '1': 'Looser' };

/** D-shaft standards. */
export const D_SHAFT_PRESETS = [
  { label: '6 mm, 4.5 flat (volume / pots)', shaftDia: 6, flatDepth: 4.5 },
  { label: '6 mm, 4.6 flat (gas-tap style)', shaftDia: 6, flatDepth: 4.6 },
  { label: '1/4 in (6.35 mm, 5.54 flat)', shaftDia: 6.35, flatDepth: 5.54 },
];

export const SHELF_PIN_STANDARD = 5; // System 32
export const PEGBOARD_SPACING = 25.4; // 1 in, fixed

export const PI3 = {
  length: 85,
  width: 56,
  thickness: 1.4,
  holeDia: 2.75, // M2.5 clearance on the board
  holeInset: 3.5,
  holePitchX: 58,
  holePitchY: 49,
};

export const MATERIAL_HDT: Record<string, number | null> = { PLA: 57, PETG: 69, ASA: 100, TPU: null };
export const MATERIAL_DENSITY: Record<string, number> = { PLA: 1.24, PETG: 1.27, ASA: 1.07, TPU: 1.21 };

export const DEFAULT_PROFILE = { layerHeight: 0.2, walls: '3-4', infill: '15-25%', supports: 'None' };

/** Minimum derived walls. */
export const MIN_WALL_BORE = 1.6;
export const MIN_WALL_LOAD = 2.0;

/** Mesh quality: circles at 64 segments minimum on bores. */
export const MIN_SEGMENTS = 64;
export const MAX_SEGMENTS = 256;
export const MAX_TRIANGLES = 500_000;

/** Debounce for worker calls while a slider drags (80-120 ms). */
export const PREVIEW_DEBOUNCE_MS = 100;

export const PRICING = {
  pro: '$6.90 - $9.90 one-time',
  commercial: '$49 - $99 lifetime',
};

export const MAKERLAB_CONTACT = 'support@makerworld.com';
