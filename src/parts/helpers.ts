import { MIN_WALL_BORE } from '../core/constants';
import { Fit, type FitSettings } from '../core/fit';
import type { ChoiceParam, NumberParam, Params, PrintProfile, ToggleParam, ValidationIssue } from '../core/types';
import type { FitClass } from '../core/constants';

export function n(
  key: string,
  label: string,
  letter: NumberParam['letter'] | undefined,
  min: number,
  max: number,
  step: number,
  def: number,
  tip?: string,
  extra: Partial<NumberParam> = {},
): NumberParam {
  return { kind: 'number', key, label, letter, min, max, step, def, unit: 'mm', tip, ...extra };
}

export function choice(key: string, label: string, options: [string, string][], def: string, extra: Partial<ChoiceParam> = {}): ChoiceParam {
  return { kind: 'choice', key, label, options: options.map(([value, l]) => ({ value, label: l })), def, ...extra };
}

export function toggle(key: string, label: string, def: boolean, extra: Partial<ToggleParam> = {}): ToggleParam {
  return { kind: 'toggle', key, label, def, ...extra };
}

export function profile(material: string, orientation: string, walls = 4, infill = '20%', extra: Partial<PrintProfile> = {}): PrintProfile {
  return { material, orientation, layerHeight: 0.2, walls, infill, supports: 'None', ...extra };
}

export const num = (p: Params, k: string) => Number(p[k]);

/** Format a size for file names: 6 -> "6mm", 6.35 -> "6.35mm". */
export function mm(v: number): string {
  return `${Math.round(v * 100) / 100}mm`;
}

export function round(v: number, step = 0.5): number {
  return Math.ceil(v / step - 1e-9) * step;
}

/** Wall around a bore: warn and offer the nearest valid outside size. */
export function wallCheck(fit: FitSettings, cls: FitClass, shaft: number, outer: number, key: string, what: string, extraWall = 0.8): ValidationIssue[] {
  const bore = new Fit(fit, cls).bore(shaft);
  const need = round(bore + 2 * (MIN_WALL_BORE + extraWall), 0.5);
  if (outer < need) {
    return [
      {
        level: 'warning',
        message: `${what} is too small for a strong wall around a ${bore.toFixed(2)} mm bore. The part will be made ${need} mm so the wall is at least ${MIN_WALL_BORE} mm.`,
        fix: { label: `Use ${need} mm`, values: { [key]: need } },
      },
    ];
  }
  return [];
}
