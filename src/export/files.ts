import { fitLabel, type FitSettings } from '../core/fit';
import type { GeometryMode, MeshBody, Params, PartDef } from '../core/types';
import { allParams, isVisible } from '../parts/index';
import { writeStl } from './stl';
import { writeThreeMf, type ThreeMfMeta } from './threemf';

/** make-my-fix_<part-id>_<key-dimension>[_coupon][_<body>].<ext> (Section 11). */
export function fileName(def: PartDef, p: Params, mode: GeometryMode, ext: 'stl' | '3mf', body?: string): string {
  const key = def.fileKey(p).replace(/[^A-Za-z0-9.\-]+/g, '-');
  const parts = ['make-my-fix', def.id, key];
  if (mode === 'coupon') parts.push('coupon');
  if (body) parts.push(body);
  return `${parts.join('_')}.${ext}`;
}

export function describeParams(def: PartDef, p: Params): string {
  return allParams(def)
    .filter((prm) => isVisible(prm, p))
    .filter((prm) => !(def.couponParams ?? []).includes(prm))
    .map((prm) => {
      const v = p[prm.key];
      if (prm.kind === 'number') return `${prm.label}${prm.letter ? ` (${prm.letter})` : ''} = ${v}${prm.unit === 'mm' ? ' mm' : ''}`;
      if (prm.kind === 'choice') return `${prm.label} = ${prm.options.find((o) => o.value === v)?.label ?? v}`;
      return `${prm.label} = ${v ? 'yes' : 'no'}`;
    })
    .join('; ');
}

export function buildMeta(def: PartDef, p: Params, fit: FitSettings, mode: GeometryMode): ThreeMfMeta {
  const pr = def.profile;
  const fields: [string, string][] = [
    ['Part', `${def.name}${mode === 'coupon' ? ' - fit-test coupon' : ''}`],
    ['Parameters', describeParams(def, p)],
    ['Fit setting', fitLabel(def.fitClass, fit.step)],
    ['Printer calibration', `bore ${fit.boreOffset >= 0 ? '+' : ''}${fit.boreOffset.toFixed(2)} mm, peg ${fit.pegOffset >= 0 ? '+' : ''}${fit.pegOffset.toFixed(2)} mm`],
    ['Recommended material', pr.material + (pr.materialNote ? ` (${pr.materialNote})` : '')],
    ['Layer height', `${pr.layerHeight} mm`],
    ['Walls', String(pr.walls)],
    ['Infill', pr.infill],
    ['Supports', pr.supports],
    ['Orientation', `${pr.orientation}. The file is already in print orientation - no need to rotate it.`],
    ['Units', 'millimetres'],
  ];
  return {
    title: `${def.name}${mode === 'coupon' ? ' (fit-test coupon)' : ''}`,
    description: `Make My Fix ${def.name}. Print in ${pr.material}, ${pr.layerHeight} mm layers, ${pr.walls} walls, ${pr.infill} infill, ${pr.supports.toLowerCase()} supports. ${pr.orientation}.`,
    fields,
  };
}

export interface ExportFile {
  name: string;
  data: Uint8Array | ArrayBuffer;
  mime: string;
}

export function make3mf(def: PartDef, p: Params, fit: FitSettings, mode: GeometryMode, bodies: MeshBody[]): ExportFile {
  return { name: fileName(def, p, mode, '3mf'), data: writeThreeMf(bodies, buildMeta(def, p, fit, mode)), mime: 'model/3mf' };
}

/** One STL per body when a part has several bodies (e.g. Pi case _base / _lid). */
export function makeStls(def: PartDef, p: Params, mode: GeometryMode, bodies: MeshBody[]): ExportFile[] {
  if (bodies.length === 1) return [{ name: fileName(def, p, mode, 'stl'), data: writeStl(bodies, `Make My Fix ${def.id} mm`), mime: 'model/stl' }];
  return bodies.map((b) => ({ name: fileName(def, p, mode, 'stl', b.name), data: writeStl([b], `Make My Fix ${def.id} ${b.name} mm`), mime: 'model/stl' }));
}

export function download(file: ExportFile) {
  const blob = new Blob([file.data as BlobPart], { type: file.mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
