import { loadWasm, type Wasm } from '../src/geometry/kernel';

let wasmP: Promise<Wasm> | null = null;
export function wasm(): Promise<Wasm> {
  if (!wasmP) wasmP = loadWasm();
  return wasmP;
}

/** Independent manifold check on the exported buffers: every edge shared by exactly two triangles, in opposite directions. */
export function edgeManifold(indices: Uint32Array, positions: Float32Array): { ok: boolean; bad: number } {
  // weld by exact position so the check is on geometry, not vertex ids
  const key = (i: number) => `${positions[i * 3]},${positions[i * 3 + 1]},${positions[i * 3 + 2]}`;
  const ids = new Map<string, number>();
  const vid = new Uint32Array(positions.length / 3);
  for (let i = 0; i < vid.length; i++) {
    const k = key(i);
    let v = ids.get(k);
    if (v === undefined) {
      v = ids.size;
      ids.set(k, v);
    }
    vid[i] = v;
  }
  const edges = new Map<string, number>();
  for (let t = 0; t < indices.length; t += 3) {
    for (let e = 0; e < 3; e++) {
      const a = vid[indices[t + e]];
      const b = vid[indices[t + ((e + 1) % 3)]];
      const k = `${a}>${b}`;
      edges.set(k, (edges.get(k) ?? 0) + 1);
    }
  }
  let bad = 0;
  for (const [k, c] of edges) {
    const [a, b] = k.split('>');
    if (c !== 1 || edges.get(`${b}>${a}`) !== 1) bad++;
  }
  return { ok: bad === 0, bad };
}
