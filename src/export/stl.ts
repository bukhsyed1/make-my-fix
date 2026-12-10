import type { MeshBody } from '../core/types';

/** Binary STL written straight from the mesh buffers (no ASCII). Units: mm. */
export function writeStl(bodies: MeshBody[], header = 'Make My Fix - units mm'): ArrayBuffer {
  const tris = bodies.reduce((s, b) => s + b.indices.length / 3, 0);
  const buf = new ArrayBuffer(84 + tris * 50);
  const dv = new DataView(buf);
  const head = new TextEncoder().encode(header.slice(0, 79));
  new Uint8Array(buf, 0, 80).set(head);
  dv.setUint32(80, tris, true);
  let o = 84;
  for (const b of bodies) {
    const P = b.positions;
    const I = b.indices;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3;
      const c = I[t + 1] * 3;
      const d = I[t + 2] * 3;
      const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2];
      const vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      dv.setFloat32(o, nx, true); dv.setFloat32(o + 4, ny, true); dv.setFloat32(o + 8, nz, true);
      o += 12;
      for (const v of [a, c, d]) {
        dv.setFloat32(o, P[v], true); dv.setFloat32(o + 4, P[v + 1], true); dv.setFloat32(o + 8, P[v + 2], true);
        o += 12;
      }
      dv.setUint16(o, 0, true);
      o += 2;
    }
  }
  return buf;
}

/** Read back a binary STL (used by tests). */
export function readStlTriangleCount(buf: ArrayBuffer): number {
  return new DataView(buf).getUint32(80, true);
}
