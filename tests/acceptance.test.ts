import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as ed from '@noble/ed25519';
import { unzipSync, strFromU8 } from 'fflate';
import { describe, expect, it } from 'vitest';
import { DEFAULT_FIT, Fit, type FitSettings } from '../src/core/fit';
import * as store from '../src/core/storage';
import { WARNINGS } from '../src/core/warnings';
import { buildMeta, fileName, make3mf, makeStls } from '../src/export/files';
import { readStlTriangleCount, writeStl } from '../src/export/stl';
import { writeThreeMf } from '../src/export/threemf';
import { boreOffsetForHole, pegOffsetForPeg } from '../src/geometry/calibration';
import { generate } from '../src/geometry/index';
import { verifyLicence } from '../src/licence/verify';
import { PARTS, defaults, getPart } from '../src/parts/index';
import { wasm } from './helpers';

const b64url = (u: Uint8Array) => Buffer.from(u).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function memoryStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
}

describe('export formats', () => {
  it('binary STL has the right length and triangle count; 3MF is millimetres with matching counts', async () => {
    const w = await wasm();
    const def = getPart('fridge-foot')!;
    const p = { ...defaults(def), tpuPad: true };
    const r = generate(w, def.id, p, DEFAULT_FIT, def.fitClass, 'full');
    expect(r.bodies.length).toBe(2); // foot + TPU pad as separate objects

    const tris = r.bodies.reduce((s, b) => s + b.indices.length / 3, 0);
    const stl = writeStl(r.bodies);
    expect(stl.byteLength).toBe(84 + 50 * tris);
    expect(readStlTriangleCount(stl)).toBe(tris);
    expect(new TextDecoder().decode(new Uint8Array(stl, 0, 5))).not.toBe('solid'); // never confuse ASCII readers

    const zip = unzipSync(writeThreeMf(r.bodies, buildMeta(def, p, DEFAULT_FIT, 'full')));
    expect(Object.keys(zip).sort()).toEqual(['3D/3dmodel.model', 'Metadata/make-my-fix.txt', '[Content_Types].xml', '_rels/.rels'].sort());
    const xml = strFromU8(zip['3D/3dmodel.model']);
    expect(xml).toContain('unit="millimeter"');
    expect((xml.match(/<object /g) ?? []).length).toBe(2);
    expect((xml.match(/<item /g) ?? []).length).toBe(2);
    expect((xml.match(/<triangle /g) ?? []).length).toBe(tris);
    const verts = r.bodies.reduce((s, b) => s + b.positions.length / 3, 0);
    expect((xml.match(/<vertex /g) ?? []).length).toBe(verts);
    expect(strFromU8(zip['_rels/.rels'])).toContain('/3D/3dmodel.model');
  });

  it('file names are descriptive and multi-body STL exports one file per body', async () => {
    const w = await wasm();
    const def = getPart('hinge')!;
    const p = defaults(def);
    const r = generate(w, def.id, p, DEFAULT_FIT, def.fitClass, 'full');
    const stls = makeStls(def, p, 'full', r.bodies);
    expect(stls.length).toBe(r.bodies.length);
    for (const f of stls) expect(f.name).toMatch(/^make-my-fix_hinge_.+\.stl$/);
    expect(make3mf(def, p, DEFAULT_FIT, 'full', r.bodies).name).toMatch(/^make-my-fix_hinge_.+\.3mf$/);
    expect(fileName(getPart('knob-d-shaft')!, defaults(getPart('knob-d-shaft')!), 'coupon', 'stl')).toMatch(/_coupon\.stl$/);
  });
});

describe('fit system (Section 9)', () => {
  it('each fit step changes the D-knob bore by exactly 0.2 mm in diameter', () => {
    const def = getPart('knob-d-shaft')!;
    const bores = ([-1, 0, 1] as const).map((step) => new Fit({ ...DEFAULT_FIT, step }, def.fitClass).bore(6));
    expect(bores[1] - bores[0]).toBeCloseTo(0.2, 9);
    expect(bores[2] - bores[1]).toBeCloseTo(0.2, 9);
    // standard: shaft + 0.2 hole allowance + 2 x 0.25 rotating clearance
    expect(bores[1]).toBeCloseTo(6 + 0.2 + 0.5, 9);
  });

  it('the generated D-knob really changes with the fit step (looser = less plastic)', async () => {
    const w = await wasm();
    const def = getPart('knob-d-shaft')!;
    const vol = (step: -1 | 0 | 1) => generate(w, def.id, defaults(def), { ...DEFAULT_FIT, step }, def.fitClass, 'full').volume; // full knob: fixed outside, so a bigger bore = less plastic
    const [a, b, c] = [vol(-1), vol(0), vol(1)];
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
  });

  it('calibration offsets feed the bore and peg sizes', () => {
    const cal: FitSettings = { step: 0, boreOffset: boreOffsetForHole(3), pegOffset: pegOffsetForPeg(1) };
    const f = new Fit(cal, 'snug');
    const plain = new Fit(DEFAULT_FIT, 'snug');
    expect(f.bore(8) - plain.bore(8)).toBeCloseTo(cal.boreOffset, 9);
    expect(f.peg(8) - plain.peg(8)).toBeCloseTo(cal.pegOffset, 9);
    expect(boreOffsetForHole(2)).toBeCloseTo(0, 9); // hole 3 (ref + 0.2) = the standard allowance
    expect(boreOffsetForHole(1)).toBeCloseTo(-0.2, 9); // an accurate printer needs less
  });
});

describe('memory and privacy', () => {
  it('calibration and parameters persist in local storage', () => {
    const mem = memoryStore();
    store.useStorage(mem);
    store.setCalibration({ boreOffset: 0.2, pegOffset: -0.2, refDia: 6, holeIndex: 2, pegIndex: 2, date: '2026-12-09' });
    store.setParams('shelf-pin', { pinDia: 5 });
    store.setFitStep('shelf-pin', 1);
    expect(store.getCalibration()?.boreOffset).toBe(0.2);
    expect(store.getParams('shelf-pin')).toEqual({ pinDia: 5 });
    expect(store.getFitStep('shelf-pin')).toBe(1);
    expect([...mem.m.keys()].every((k) => k.startsWith('mmf.'))).toBe(true);
    store.clearCalibration();
    expect(store.getCalibration()).toBeNull();
  });

  it('no network calls anywhere in the app source', () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|js)$/.test(n)) files.push(p);
      }
    };
    walk(join(__dirname, '..', 'src'));
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/\bfetch\s*\(|sendBeacon|XMLHttpRequest|WebSocket|EventSource/);
    }
  });

  it('every part carries its safety warnings as data, and knobs warn about stoves', () => {
    for (const d of PARTS) for (const k of d.warnings) expect(WARNINGS[k], `${d.id}:${k}`).toBeTruthy();
    for (const id of ['knob-d-shaft', 'knob-splined', 'knob-round-grub', 'appliance-dial']) expect(getPart(id)!.warnings).toContain('not-for-stove');
  });
});

describe('licence keys (offline Ed25519)', () => {
  it('accepts a correctly signed key and rejects a tampered one', async () => {
    const sk = ed.utils.randomSecretKey();
    const pk = Buffer.from(await ed.getPublicKeyAsync(sk)).toString('hex');
    const payload = new TextEncoder().encode(JSON.stringify({ v: 1, tier: 'pro', id: 'TEST-1', iat: '2026-12-09' }));
    const sig = await ed.signAsync(payload, sk);
    const key = `MMF1.${b64url(payload)}.${b64url(sig)}`;
    const ok = await verifyLicence(key, pk);
    expect(ok.ok).toBe(true);
    expect(ok.tier).toBe('pro');

    const forged = new TextEncoder().encode(JSON.stringify({ v: 1, tier: 'commercial', id: 'TEST-1', iat: '2026-12-09' }));
    expect((await verifyLicence(`MMF1.${b64url(forged)}.${b64url(sig)}`, pk)).ok).toBe(false);
    expect((await verifyLicence('hello', pk)).ok).toBe(false);
  });

  it('the shipped public key accepts the dev test key', async () => {
    const devPro = 'MMF1.eyJ2IjoxLCJ0aWVyIjoicHJvIiwiaWQiOiJERVYtVEVTVC1QUk8iLCJpYXQiOiIyMDI2LTEyLTEwIn0.aKn6VFFkkv96suG0DnGjjikoL9opnkWsA6vjygVEuYkNMD-F2tj7CcG8n4LkGJKwCTKvseTiUGnGFlPFllpRBw';
    const r = await verifyLicence(devPro);
    expect(r.ok).toBe(true);
    expect(r.payload?.id).toBe('DEV-TEST-PRO');
  });
});

describe('preview equals export', () => {
  it('the same inputs always give the identical mesh (one geometry function for both)', async () => {
    const w = await wasm();
    const def = getPart('shelf-pin')!;
    const a = generate(w, def.id, defaults(def), DEFAULT_FIT, def.fitClass, 'full');
    const b = generate(w, def.id, defaults(def), DEFAULT_FIT, def.fitClass, 'full');
    expect(Buffer.from(writeStl(a.bodies)).equals(Buffer.from(writeStl(b.bodies)))).toBe(true);
  });

  it('free tier covers the headline fridge foot; 32 parts in the library', () => {
    expect(PARTS.length).toBe(32);
    expect(getPart('fridge-foot')!.tier).toBe('free');
  });
});
