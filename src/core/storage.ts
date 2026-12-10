import type { FitStep } from './constants';
import type { Params } from './types';

/**
 * Everything the app remembers lives in localStorage on the user's own machine. Nothing is ever
 * sent anywhere. "Measurements never leave your browser."
 */
const PREFIX = 'mmf.';

export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

let store: KV | null = null;
function kv(): KV | null {
  if (store) return store;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PREFIX + 'probe', '1');
      localStorage.removeItem(PREFIX + 'probe');
      store = localStorage;
    }
  } catch {
    store = null; // private mode or blocked: run without memory
  }
  return store;
}

/** For tests. */
export function useStorage(s: KV) {
  store = s;
}

function read<T>(k: string, fallback: T): T {
  try {
    const raw = kv()?.getItem(PREFIX + k);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function write(k: string, v: unknown) {
  try {
    kv()?.setItem(PREFIX + k, JSON.stringify(v));
  } catch {
    /* storage full or blocked */
  }
}
function remove(k: string) {
  try {
    kv()?.removeItem(PREFIX + k);
  } catch {
    /* ignore */
  }
}

export type Units = 'mm' | 'in';
export const getUnits = (): Units => read<Units>('units', 'mm');
export const setUnits = (u: Units) => write('units', u);

export const getParams = (partId: string): Params | null => read<Params | null>(`params.${partId}`, null);
export const setParams = (partId: string, p: Params) => write(`params.${partId}`, p);
export const clearParams = (partId: string) => remove(`params.${partId}`);

export const getFitStep = (partId: string): FitStep => {
  const v = read<number>(`fit.${partId}`, 0);
  return (v === -1 || v === 1 ? v : 0) as FitStep;
};
export const setFitStep = (partId: string, s: FitStep) => write(`fit.${partId}`, s);

export interface Calibration {
  boreOffset: number;
  pegOffset: number;
  refDia: number;
  holeIndex: number | null;
  pegIndex: number | null;
  date: string;
}
export const getCalibration = (): Calibration | null => read<Calibration | null>('calibration', null);
export const setCalibration = (c: Calibration) => write('calibration', c);
export const clearCalibration = () => remove('calibration');
/** "Offer the per-printer calibration coupon once, and remember that it was done." */
export const getCalibrationOffered = (): boolean => read<boolean>('calibrationOffered', false);
export const setCalibrationOffered = () => write('calibrationOffered', true);

export const getLicenceKey = (): string | null => read<string | null>('licence', null);
export const setLicenceKey = (k: string) => write('licence', k);
export const clearLicenceKey = () => remove('licence');
