/// <reference lib="webworker" />
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { generate, GeometryError } from './geometry/index';
import { loadWasm, type Wasm } from './geometry/kernel';
import type { FitClass } from './core/constants';
import type { GeometryRequest } from './core/types';

/** manifold-3d runs here so dragging a slider never freezes the page. */
let wasmP: Promise<Wasm> | null = null;
const getWasm = () => (wasmP ??= loadWasm(() => wasmUrl));

export interface WorkerRequest extends GeometryRequest {
  fitClass: FitClass;
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  try {
    const wasm = await getWasm();
    const result = generate(wasm, req.partId, req.params, req.fit, req.fitClass, req.mode);
    const transfer: Transferable[] = [];
    for (const b of result.bodies) transfer.push(b.positions.buffer, b.indices.buffer);
    (self as unknown as Worker).postMessage({ seq: req.seq, ok: true, result }, transfer);
  } catch (err) {
    const userMessage = err instanceof GeometryError ? err.userMessage : 'Something went wrong building this shape. Try values nearer the standard size, or press "Reset to standard size".';
    console.error('[geometry]', err);
    (self as unknown as Worker).postMessage({ seq: req.seq, ok: false, error: userMessage });
  }
};
