import type { G, M } from './kernel';
import type { Fit } from '../core/fit';
import type { GeometryMode, Params } from '../core/types';

export interface Ctx {
  g: G;
  fit: Fit;
  p: Params;
  mode: GeometryMode;
}

export interface Body {
  name: string;
  m: M;
}

/** A geometry function: pure - same parameters in, same mesh out. Returns bodies in print orientation. */
export type GeoFn = (c: Ctx) => Body[];

export const num = (p: Params, k: string): number => {
  const v = Number(p[k]);
  if (!Number.isFinite(v)) throw new Error(`Parameter ${k} is not a number`);
  return v;
};
export const str = (p: Params, k: string): string => String(p[k]);
export const bool = (p: Params, k: string): boolean => p[k] === true || p[k] === 'true';
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
