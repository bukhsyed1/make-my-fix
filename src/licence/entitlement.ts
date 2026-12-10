import { clearLicenceKey, getLicenceKey, setLicenceKey } from '../core/storage';
import type { ParamDef, PartDef } from '../core/types';
import { verifyLicence, type LicenceResult, type Tier } from './verify';

let current: LicenceResult = { ok: false, tier: 'free' };
const listeners = new Set<() => void>();

export function tier(): Tier {
  return current.tier;
}
export function licence(): LicenceResult {
  return current;
}
export function onLicenceChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Verify a stored key on start-up (offline). */
export async function loadLicence() {
  const k = getLicenceKey();
  if (!k) return;
  const r = await verifyLicence(k);
  current = r.ok ? r : { ok: false, tier: 'free' };
  listeners.forEach((f) => f());
}

export async function applyLicence(key: string): Promise<LicenceResult> {
  const r = await verifyLicence(key);
  if (r.ok) {
    setLicenceKey(key.trim());
    current = r;
    listeners.forEach((f) => f());
  }
  return r;
}

export function removeLicence() {
  clearLicenceKey();
  current = { ok: false, tier: 'free' };
  listeners.forEach((f) => f());
}

/** Free core: the starter parts. Pro gates extra parts and presets - never the quality of a free export. */
export function canExport(def: PartDef): boolean {
  return def.tier === 'free' || current.tier !== 'free';
}
export function canUseParamValue(param: ParamDef, value: unknown): boolean {
  if (current.tier !== 'free') return true;
  if (param.key === 'portMode' && value === 'custom') return false;
  return !param.pro;
}
