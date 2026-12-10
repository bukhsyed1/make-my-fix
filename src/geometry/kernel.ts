import type { ManifoldToplevel, Manifold as MType, CrossSection as CType } from 'manifold-3d';
import { MAX_SEGMENTS, MIN_SEGMENTS } from '../core/constants';
import type { MeshBody } from '../core/types';

export type Wasm = ManifoldToplevel;
export type M = MType;
export type CS = CType;
export type Vec2 = [number, number];

/**
 * Every Manifold / CrossSection created while a geometry function runs is put
 * in an arena and freed afterwards, so dragging sliders never leaks WASM memory.
 */
let arena: { delete(): void }[] | null = null;
let patched = false;

const MANIFOLD_METHODS = [
  'translate', 'rotate', 'scale', 'mirror', 'transform', 'add', 'subtract', 'intersect', 'hull',
  'trimByPlane', 'warp', 'simplify', 'refine', 'asOriginal', 'calculateNormals', 'smoothByNormals',
  'removeDegenerates', 'withPrecision',
];
const MANIFOLD_STATICS = ['cube', 'cylinder', 'sphere', 'extrude', 'revolve', 'union', 'difference', 'intersection', 'hull', 'tetrahedron'];
const CS_METHODS = ['translate', 'rotate', 'scale', 'mirror', 'transform', 'add', 'subtract', 'intersect', 'hull', 'offset', 'simplify', 'warp'];
const CS_STATICS = ['square', 'circle', 'union', 'difference', 'intersection', 'hull', 'evenOdd', 'nonZero'];
const CS_TO_MANIFOLD = ['extrude', 'revolve'];

function track<T>(v: T): T {
  if (arena && v && typeof (v as any).delete === 'function') arena.push(v as any);
  if (arena && Array.isArray(v)) v.forEach((x) => x && typeof x.delete === 'function' && arena!.push(x));
  return v;
}

function patchAll(wasm: Wasm) {
  if (patched) return;
  patched = true;
  const wrapProto = (proto: any, names: string[]) => {
    for (const n of names) {
      const orig = proto[n];
      if (typeof orig !== 'function') continue;
      proto[n] = function (...args: any[]) {
        return track(orig.apply(this, args));
      };
    }
  };
  const wrapStatic = (cls: any, names: string[]) => {
    for (const n of names) {
      const orig = cls[n];
      if (typeof orig !== 'function') continue;
      cls[n] = function (...args: any[]) {
        return track(orig.apply(cls, args));
      };
    }
  };
  wrapProto(wasm.Manifold.prototype, [...MANIFOLD_METHODS, 'split', 'splitByPlane', 'decompose']);
  wrapStatic(wasm.Manifold, MANIFOLD_STATICS);
  wrapProto(wasm.CrossSection.prototype, [...CS_METHODS, ...CS_TO_MANIFOLD, 'decompose']);
  wrapStatic(wasm.CrossSection, CS_STATICS);
}

export async function loadWasm(locate?: () => string): Promise<Wasm> {
  const mod = await import('manifold-3d');
  const wasm: Wasm = await (mod.default as any)(locate ? { locateFile: locate } : undefined);
  wasm.setup();
  patchAll(wasm);
  return wasm;
}

/** Runs fn with an arena; converts the returned manifolds to plain mesh bodies and frees everything. */
export function runInArena<T>(fn: () => T): T {
  const prev = arena;
  arena = [];
  try {
    return fn();
  } finally {
    for (const obj of arena) {
      try {
        obj.delete();
      } catch {
        /* already freed */
      }
    }
    arena = prev;
  }
}

export function toBody(name: string, m: M): MeshBody {
  const mesh = m.getMesh();
  const np = mesh.numProp;
  const nv = mesh.vertProperties.length / np;
  const positions = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    positions[i * 3] = mesh.vertProperties[i * np];
    positions[i * 3 + 1] = mesh.vertProperties[i * np + 1];
    positions[i * 3 + 2] = mesh.vertProperties[i * np + 2];
  }
  return { name, positions, indices: new Uint32Array(mesh.triVerts) };
}

export function signedArea(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i];
    const [x1, y1] = poly[(i + 1) % poly.length];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
}

/** Circle segment count: at least 64 on bores, scaled so big parts stay smooth but light. */
export function segs(r: number): number {
  const n = Math.ceil((2 * Math.PI * Math.max(r, 0.1)) / 0.5);
  const rounded = Math.ceil(n / 4) * 4;
  return Math.min(MAX_SEGMENTS, Math.max(MIN_SEGMENTS, rounded));
}

/** Geometry helper toolbox bound to a loaded wasm module. */
export class G {
  readonly Manifold: Wasm['Manifold'];
  readonly CrossSection: Wasm['CrossSection'];
  constructor(readonly wasm: Wasm) {
    this.Manifold = wasm.Manifold;
    this.CrossSection = wasm.CrossSection;
  }

  /**
   * New cross-section from polygons, tracked in the arena. Every contour is made
   * counter-clockwise, so a list of contours is their union (no holes).
   */
  cs(polys: Vec2[] | Vec2[][]): CS {
    const p = (Array.isArray(polys[0]) && Array.isArray((polys[0] as any)[0]) ? polys : [polys]) as Vec2[][];
    const ccw = p.map((poly) => (signedArea(poly) < 0 ? [...poly].reverse() : poly));
    return track(new this.CrossSection(ccw as any));
  }

  empty(): M {
    return track(new this.Manifold(new this.wasm.Mesh({ numProp: 3, vertProperties: new Float32Array(), triVerts: new Uint32Array() })));
  }

  /** Box from min corner to max corner. */
  box(min: [number, number, number], max: [number, number, number]): M {
    const size: [number, number, number] = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
    return this.Manifold.cube(size).translate(min);
  }

  /** Cylinder along Z from z0 to z0+h. */
  cyl(r: number, h: number, z0 = 0, r2?: number, n?: number): M {
    const top = r2 ?? r;
    return this.Manifold.cylinder(h, r, top, n ?? segs(Math.max(r, top))).translate([0, 0, z0]);
  }

  /** Tube (annulus) along Z. */
  tube(ro: number, ri: number, h: number, z0 = 0): M {
    return this.cyl(ro, h, z0).subtract(this.cyl(ri, h + 2, z0 - 1));
  }

  /** Cylinder along X axis, centred on y=0,z=0, from x0 to x0+len. */
  cylX(r: number, len: number, x0 = 0, n?: number): M {
    return this.Manifold.cylinder(len, r, r, n ?? segs(r)).rotate([0, 90, 0]).translate([x0, 0, 0]);
  }

  /** Cylinder along Y axis from y0 to y0+len. */
  cylY(r: number, len: number, y0 = 0, n?: number): M {
    return this.Manifold.cylinder(len, r, r, n ?? segs(r)).rotate([-90, 0, 0]).translate([0, y0, 0]);
  }

  circle(r: number, n?: number): CS {
    return this.CrossSection.circle(r, n ?? segs(r));
  }

  rect(x0: number, y0: number, x1: number, y1: number): CS {
    return this.cs([
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]);
  }

  /** Rounded rectangle centred on origin. */
  rrect(w: number, h: number, r: number): CS {
    const rr = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01));
    return this.rect(-w / 2 + rr, -h / 2 + rr, w / 2 - rr, h / 2 - rr).offset(rr, 'Round', 2, segs(rr));
  }

  /** Round all convex and concave corners of a profile by r. */
  fillet(c: CS, r: number): CS {
    if (r <= 0) return c;
    return c.offset(-r, 'Round', 2, segs(r)).offset(2 * r, 'Round', 2, segs(r)).offset(-r, 'Round', 2, segs(r));
  }

  /** Union a list of cross sections. */
  csUnion(list: CS[]): CS {
    return this.CrossSection.union(list);
  }

  union(list: M[]): M {
    const valid = list.filter((m) => m && !m.isEmpty());
    if (valid.length === 0) return this.empty();
    return this.Manifold.union(valid);
  }

  /** Extrude a profile in XY to height h along Z, starting at z0. */
  extrude(c: CS, h: number, z0 = 0): M {
    return this.Manifold.extrude(c, h).translate([0, 0, z0]);
  }

  /**
   * Horizontal hole along X with a teardrop top so it prints without supports.
   * Centre at y,z = (0,0), from x0 to x0+len.
   */
  teardropX(r: number, len: number, x0 = 0): M {
    const c = this.teardropProfile(r);
    // profile in XY (x=horizontal across hole, y=up) -> extrude along Z, then rotate so extrusion is along X and profile y is Z.
    return this.Manifold.extrude(c, len).rotate([90, 0, 90]).translate([x0, 0, 0]);
  }

  /** Teardrop along Y axis (profile in XZ), from y0 to y0+len. */
  teardropY(r: number, len: number, y0 = 0): M {
    const c = this.teardropProfile(r);
    return this.Manifold.extrude(c, len).rotate([90, 0, 0]).translate([0, y0 + len, 0]);
  }

  /** Teardrop profile: circle plus a 45-degree point upward (+y). */
  teardropProfile(r: number): CS {
    const tip = r * Math.SQRT2;
    const s = r / Math.SQRT2;
    const tri = this.cs([
      [-s, s],
      [s, s],
      [0, tip],
    ]);
    return this.circle(r).add(tri);
  }

  /** Lay a profile drawn in XY (x across, y up) flat as the XZ side profile, extruded along +Y by depth. */
  sideProfile(c: CS, depth: number): M {
    // extrude along Z, then rotate +90 about X: (x,y,z)->(x,-z,y). Move so it spans y in [0, depth].
    return this.Manifold.extrude(c, depth).rotate([90, 0, 0]).translate([0, depth, 0]);
  }

  /** Chamfered disc / cylinder: cylinder with chamfers at bottom (cb) and top (ct). */
  chamferCyl(r: number, h: number, cb: number, ct: number, z0 = 0): M {
    const pts: Vec2[] = [];
    pts.push([0, 0]);
    pts.push([r - cb, 0]);
    if (cb > 0) pts.push([r, cb]);
    pts.push([r, h - ct]);
    if (ct > 0) pts.push([r - ct, h]);
    pts.push([0, h]);
    return this.revolveProfile(pts).translate([0, 0, z0]);
  }

  /** Revolve a polygon drawn as (radius, z) around the Z axis. */
  revolveProfile(pts: Vec2[], n?: number): M {
    const maxR = Math.max(...pts.map((p) => p[0]));
    return this.cs(pts).revolve(n ?? segs(maxR));
  }

  /** Put a manifold on the bed: min z = 0, centred on XY origin unless keepXY. */
  onBed(m: M, keepXY = false): M {
    const b = m.boundingBox();
    const dx = keepXY ? 0 : -(b.min[0] + b.max[0]) / 2;
    const dy = keepXY ? 0 : -(b.min[1] + b.max[1]) / 2;
    return m.translate([dx, dy, -b.min[2]]);
  }

  /** Intersect with an axis-aligned region. */
  clip(m: M, min: [number, number, number], max: [number, number, number]): M {
    return m.intersect(this.box(min, max));
  }

  /** Small square marker bumps used to number calibration holes. */
  dots(count: number, x: number, y: number, z: number, size = 1.2, gap = 1.0, h = 0.6): M {
    const items: M[] = [];
    const total = count * size + (count - 1) * gap;
    for (let i = 0; i < count; i++) {
      const x0 = x - total / 2 + i * (size + gap);
      items.push(this.box([x0, y - size / 2, z], [x0 + size, y + size / 2, z + h]));
    }
    return this.union(items);
  }
}
