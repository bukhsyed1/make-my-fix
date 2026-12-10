import { getUnits, setUnits, type Units } from '../core/storage';

/** Geometry is always millimetres. Inches are a display toggle only. */
export const MM_PER_IN = 25.4;

let units: Units = getUnits();
const listeners = new Set<() => void>();

export const currentUnits = () => units;
export function toggleUnits(u: Units) {
  units = u;
  setUnits(u);
  listeners.forEach((f) => f());
}
export function onUnitsChange(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function toDisplay(mm: number): number {
  return units === 'in' ? mm / MM_PER_IN : mm;
}
export function fromDisplay(v: number): number {
  return units === 'in' ? v * MM_PER_IN : v;
}
export function displayDecimals(stepMm: number): number {
  if (units === 'in') return 3;
  if (stepMm >= 1) return 0;
  if (stepMm >= 0.1) return 1;
  return 2;
}
export function fmtLen(mm: number, decimals?: number): string {
  if (units === 'in') return `${(mm / MM_PER_IN).toFixed(decimals ?? 3)} in`;
  return `${Number(mm.toFixed(decimals ?? 1))} mm`;
}
export const unitLabel = () => (units === 'in' ? 'in' : 'mm');
