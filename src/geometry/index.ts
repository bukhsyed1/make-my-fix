import { Fit, type FitSettings } from '../core/fit';
import { MAX_TRIANGLES, type FitClass } from '../core/constants';
import type { GeometryMode, GeometryResult, MeshBody, Params } from '../core/types';
import { G, runInArena, toBody, type Wasm } from './kernel';
import type { GeoFn } from './types';
import { knobDShaft } from './knob-d-shaft';
import { knobSplined } from './knob-splined';
import { knobRoundGrub } from './knob-round-grub';
import { shelfPin } from './shelf-pin';
import { cableClip } from './cable-clip';
import { drawerPull } from './drawer-pull';
import { spacer } from './spacer';
import { furnitureFoot } from './furniture-foot';
import { deskHook } from './desk-hook';
import { lBracket } from './l-bracket';
import { vacuumAdapter } from './vacuum-adapter';
import { batteryCover } from './battery-cover';
import { fridgeFoot } from './fridge-foot';
import { applianceDial } from './appliance-dial';
import { dishwasherClip } from './dishwasher-clip';
import { fridgeShelfClip } from './fridge-shelf-clip';
import { blindWand } from './blind-wand';
import { curtainBracket } from './curtain-bracket';
import { pegboardHook } from './pegboard-hook';
import { hinge } from './hinge';
import { remoteBack } from './remote-back';
import { pi3Case } from './pi3-case';
import { glidePad } from './glide-pad';
import { cornerProtector } from './corner-protector';
import { dishwasherWheel } from './dishwasher-wheel';
import { bedSlatHolder } from './bed-slat-holder';
import { tubePlug } from './tube-plug';
import { zipperPull } from './zipper-pull';
import { strapBuckle } from './strap-buckle';
import { showerHolder } from './shower-holder';
import { windowCrank } from './window-crank';
import { hoseAdapter } from './hose-adapter';
import { calibration } from './calibration';

/** Part id -> geometry function. Adding a part = one definition + one entry here. */
export const GEOMETRY: Record<string, GeoFn> = {
  'knob-d-shaft': knobDShaft,
  'knob-splined': knobSplined,
  'knob-round-grub': knobRoundGrub,
  'shelf-pin': shelfPin,
  'cable-clip': cableClip,
  'drawer-pull': drawerPull,
  spacer: spacer,
  'furniture-foot': furnitureFoot,
  'desk-hook': deskHook,
  'l-bracket': lBracket,
  'vacuum-adapter': vacuumAdapter,
  'battery-cover': batteryCover,
  'fridge-foot': fridgeFoot,
  'appliance-dial': applianceDial,
  'dishwasher-clip': dishwasherClip,
  'fridge-shelf-clip': fridgeShelfClip,
  'blind-wand': blindWand,
  'curtain-bracket': curtainBracket,
  'pegboard-hook': pegboardHook,
  hinge: hinge,
  'remote-back': remoteBack,
  'pi3-case': pi3Case,
  'glide-pad': glidePad,
  'corner-protector': cornerProtector,
  'dishwasher-wheel': dishwasherWheel,
  'bed-slat-holder': bedSlatHolder,
  'tube-plug': tubePlug,
  'zipper-pull': zipperPull,
  'strap-buckle': strapBuckle,
  'shower-holder': showerHolder,
  'window-crank': windowCrank,
  'hose-adapter': hoseAdapter,
  calibration: calibration,
};

export class GeometryError extends Error {
  constructor(message: string, readonly userMessage: string) {
    super(message);
  }
}

/**
 * The single geometry path. Preview and export both call this with the same parameters, so the
 * exported mesh IS the previewed mesh.
 */
export function generate(wasm: Wasm, partId: string, params: Params, fitSettings: FitSettings, fitClass: FitClass, mode: GeometryMode): GeometryResult {
  const fn = GEOMETRY[partId];
  if (!fn) throw new GeometryError(`Unknown part ${partId}`, 'That part is not in the library.');
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const g = new G(wasm);
  const fit = new Fit(fitSettings, fitClass);
  return runInArena(() => {
    const bodies = fn({ g, fit, p: params, mode });
    const out: MeshBody[] = [];
    let volume = 0;
    let surfaceArea = 0;
    const min: [number, number, number] = [Infinity, Infinity, Infinity];
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    let triangles = 0;
    for (const b of bodies) {
      const status = b.m.status();
      if (status !== 'NoError') throw new GeometryError(`Geometry status ${status}`, 'These sizes make a shape that cannot be printed. Try values nearer the standard size.');
      if (b.m.isEmpty()) throw new GeometryError('Empty geometry', 'These sizes leave nothing to print. Try values nearer the standard size.');
      volume += b.m.volume();
      surfaceArea += b.m.surfaceArea();
      const bb = b.m.boundingBox();
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], bb.min[i]);
        max[i] = Math.max(max[i], bb.max[i]);
      }
      const body = toBody(b.name, b.m);
      triangles += body.indices.length / 3;
      out.push(body);
    }
    if (triangles > MAX_TRIANGLES) throw new GeometryError('Too many triangles', 'This part came out too detailed to export. Try a smaller size.');
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return { bodies: out, volume, surfaceArea, bbox: { min, max }, triangles, ms: t1 - t0 };
  });
}
