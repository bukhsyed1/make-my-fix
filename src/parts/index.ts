import type { NumberParam, ParamDef, Params, PartDef } from '../core/types';
import { knobDShaftDef } from './knob-d-shaft';
import { knobSplinedDef } from './knob-splined';
import { knobRoundGrubDef } from './knob-round-grub';
import { shelfPinDef } from './shelf-pin';
import { cableClipDef } from './cable-clip';
import { drawerPullDef } from './drawer-pull';
import { spacerDef } from './spacer';
import { furnitureFootDef } from './furniture-foot';
import { deskHookDef } from './desk-hook';
import { lBracketDef } from './l-bracket';
import { vacuumAdapterDef } from './vacuum-adapter';
import { batteryCoverDef } from './battery-cover';
import { fridgeFootDef } from './fridge-foot';
import { applianceDialDef } from './appliance-dial';
import { dishwasherClipDef } from './dishwasher-clip';
import { fridgeShelfClipDef } from './fridge-shelf-clip';
import { blindWandDef } from './blind-wand';
import { curtainBracketDef } from './curtain-bracket';
import { pegboardHookDef } from './pegboard-hook';
import { hingeDef } from './hinge';
import { remoteBackDef } from './remote-back';
import { pi3CaseDef } from './pi3-case';
import { glidePadDef } from './glide-pad';
import { cornerProtectorDef } from './corner-protector';
import { dishwasherWheelDef } from './dishwasher-wheel';
import { bedSlatHolderDef } from './bed-slat-holder';
import { tubePlugDef } from './tube-plug';
import { zipperPullDef } from './zipper-pull';
import { strapBuckleDef } from './strap-buckle';
import { showerHolderDef } from './shower-holder';
import { windowCrankDef } from './window-crank';
import { hoseAdapterDef } from './hose-adapter';
import { calibrationDef } from './calibration';

/** The library, in spec order (Sections 6-7). Adding a part = one definition here + one geometry function. */
export const PARTS: PartDef[] = [
  knobDShaftDef,
  knobSplinedDef,
  knobRoundGrubDef,
  shelfPinDef,
  cableClipDef,
  drawerPullDef,
  spacerDef,
  furnitureFootDef,
  deskHookDef,
  lBracketDef,
  vacuumAdapterDef,
  batteryCoverDef,
  fridgeFootDef,
  applianceDialDef,
  dishwasherClipDef,
  fridgeShelfClipDef,
  blindWandDef,
  curtainBracketDef,
  pegboardHookDef,
  hingeDef,
  remoteBackDef,
  pi3CaseDef,
  glidePadDef,
  cornerProtectorDef,
  dishwasherWheelDef,
  bedSlatHolderDef,
  tubePlugDef,
  zipperPullDef,
  strapBuckleDef,
  showerHolderDef,
  windowCrankDef,
  hoseAdapterDef,
];

export { calibrationDef };

export function getPart(id: string): PartDef | undefined {
  if (id === 'calibration') return calibrationDef;
  return PARTS.find((p) => p.id === id);
}

export function allParams(def: PartDef): ParamDef[] {
  return [...def.params, ...(def.couponParams ?? [])];
}

export function defaults(def: PartDef): Params {
  const out: Params = {};
  for (const p of allParams(def)) out[p.key] = p.def;
  return out;
}

/** Every number parameter at its min (or max); choices and toggles stay at default. */
export function corner(def: PartDef, which: 'min' | 'max'): Params {
  const out = defaults(def);
  for (const p of allParams(def)) if (p.kind === 'number') out[p.key] = which === 'min' ? p.min : p.max;
  return out;
}

export function isVisible(param: ParamDef, p: Params): boolean {
  return !param.showIf || param.showIf(p);
}

/** Clamp a value into a number parameter's range, snapped to its step. */
export function clampParam(param: NumberParam, v: number): number {
  if (!Number.isFinite(v)) return param.def;
  const c = Math.min(param.max, Math.max(param.min, v));
  const snapped = Math.round((c - param.min) / param.step) * param.step + param.min;
  return Math.round(Math.min(param.max, snapped) * 1e6) / 1e6;
}

/** Search by the broken thing ("fridge foot", "knob"), not geometry terms. */
export function searchParts(query: string): PartDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return PARTS;
  const words = q.split(/\s+/).filter(Boolean);
  const scored = PARTS.map((part) => {
    const hay = [part.name, part.useWhen, part.identify, part.group, ...part.keywords].join(' | ').toLowerCase();
    let score = 0;
    for (const kw of part.keywords) if (kw.includes(q) || q.includes(kw)) score += 10;
    if (part.name.toLowerCase().includes(q)) score += 12;
    for (const w of words) if (hay.includes(w)) score += 2;
    if (!words.every((w) => hay.includes(w) || hay.includes(w.replace(/s$/, '')))) score = Math.min(score, words.length > 1 ? score / 4 : 0);
    return { part, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.part);
}
