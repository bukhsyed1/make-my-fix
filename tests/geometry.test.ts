import { describe, expect, it } from 'vitest';
import { generate } from '../src/geometry/index';
import { PARTS, calibrationDef, corner, defaults } from '../src/parts/index';
import { DEFAULT_FIT } from '../src/core/fit';
import { MAX_TRIANGLES } from '../src/core/constants';
import type { Params, PartDef } from '../src/core/types';
import { edgeManifold, wasm } from './helpers';

/** Acceptance test 1: every part generates a manifold mesh at default, all-min and all-max. */
function cases(def: PartDef): [string, Params][] {
  const list: [string, Params][] = [
    ['default', defaults(def)],
    ['all-min', corner(def, 'min')],
    ['all-max', corner(def, 'max')],
  ];
  // every choice option and toggle state at defaults, too
  for (const prm of [...def.params, ...(def.couponParams ?? [])]) {
    if (prm.kind === 'choice') for (const o of prm.options) if (o.value !== prm.def) list.push([`${prm.key}=${o.value}`, { ...defaults(def), [prm.key]: o.value }]);
    if (prm.kind === 'toggle') list.push([`${prm.key}=${!prm.def}`, { ...defaults(def), [prm.key]: !prm.def }]);
  }
  return list;
}

describe.each([...PARTS, calibrationDef].map((d) => [d.id, d] as const))('%s', (_id, def) => {
  for (const [label, params] of cases(def)) {
    for (const mode of ['full', 'coupon'] as const) {
      it(`${label} / ${mode}: manifold, on the bed, within limits`, async () => {
        const w = await wasm();
        const r = generate(w, def.id, params, DEFAULT_FIT, def.fitClass, mode);
        expect(r.bodies.length).toBeGreaterThan(0);
        expect(r.volume).toBeGreaterThan(0);
        expect(r.triangles).toBeLessThan(MAX_TRIANGLES);
        expect(r.bbox.min[2]).toBeCloseTo(0, 3);
        for (const b of r.bodies) {
          const chk = edgeManifold(b.indices, b.positions);
          expect(chk.bad, `${b.name} non-manifold edges`).toBe(0);
        }
      });
    }
  }
});

/** Acceptance test 4: the coupon contains only the mating feature - a fraction of the full part. */
describe('coupons are a fraction of the full part', () => {
  for (const def of PARTS) {
    it(def.id, async () => {
      const w = await wasm();
      const full = generate(w, def.id, defaults(def), DEFAULT_FIT, def.fitClass, 'full');
      const coupon = generate(w, def.id, defaults(def), DEFAULT_FIT, def.fitClass, 'coupon');
      if (def.couponIsFullPart) expect(coupon.volume).toBeCloseTo(full.volume, 3);
      else expect(coupon.volume / full.volume).toBeLessThan(0.6);
    });
  }
});
