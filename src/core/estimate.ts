import { MATERIAL_DENSITY } from './constants';

/**
 * Volume-based estimate of filament and print time. Labelled as an estimate in the UI.
 * Shell = surface area x ~1.2 mm (3-4 walls / top / bottom skins); the rest is infill.
 */
export interface Estimate {
  grams: number;
  minutesLow: number;
  minutesHigh: number;
}

export function estimate(volumeMm3: number, areaMm2: number, material: string, infillPct = 0.2): Estimate {
  const shell = Math.min(volumeMm3, areaMm2 * 1.2);
  const extruded = shell + Math.max(0, volumeMm3 - shell) * infillPct;
  const density = MATERIAL_DENSITY[material] ?? 1.24;
  const grams = (extruded / 1000) * density;
  // Bambu printers average roughly 6-14 mm3/s on small functional parts, plus ~3 min heat-up/levelling.
  const speedFactor = material === 'TPU' ? 0.35 : 1;
  const minutesLow = 3 + extruded / (14 * speedFactor) / 60;
  const minutesHigh = 5 + extruded / (6 * speedFactor) / 60;
  return { grams, minutesLow, minutesHigh };
}

export function infillFraction(infill: string): number {
  const m = infill.match(/(\d+)/);
  return m ? Math.min(1, Number(m[1]) / 100) : 0.2;
}

export function fmtMinutes(m: number): string {
  if (m < 60) return `${Math.max(1, Math.round(m))} min`;
  const h = Math.floor(m / 60);
  const r = Math.round(m % 60);
  return r ? `${h} h ${r} min` : `${h} h`;
}

export function fmtEstimate(e: Estimate): string {
  return `about ${e.grams < 10 ? e.grams.toFixed(1) : Math.round(e.grams)} g of filament, ${fmtMinutes(e.minutesLow)} - ${fmtMinutes(e.minutesHigh)}`;
}
