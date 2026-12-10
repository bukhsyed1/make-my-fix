import type { FitSettings } from '../core/fit';
import type { GeometryMode, GeometryResult, Params, PartDef } from '../core/types';
import type { WorkerRequest } from '../worker';

type Pending = { req: WorkerRequest; resolve: (r: GeometryResult) => void; reject: (e: Error) => void };

/**
 * Talks to the geometry worker. Only the newest request matters while a slider drags: stale
 * results are ignored by sequence number. The last meshes are cached by parameter hash so the
 * Export step never recomputes what the preview already built.
 */
class GeometryClient {
  private worker: Worker | null = null;
  private seq = 0;
  private busy = false;
  private queued: Pending | null = null;
  private inflight: Pending | null = null;
  private cache = new Map<string, GeometryResult>();

  private ensure(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('../worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = (e) => this.onMessage(e.data);
      this.worker.onerror = (e) => {
        console.error('worker error', e);
        const p = this.inflight;
        this.inflight = null;
        this.busy = false;
        p?.reject(new Error('The 3D engine could not start. Please reload the page.'));
        this.pump();
      };
    }
    return this.worker;
  }

  static key(partId: string, params: Params, fit: FitSettings, mode: GeometryMode): string {
    const sorted = Object.keys(params)
      .sort()
      .map((k) => [k, params[k]]);
    return JSON.stringify([partId, sorted, fit.step, fit.boreOffset, fit.pegOffset, mode]);
  }

  cached(def: PartDef, params: Params, fit: FitSettings, mode: GeometryMode): GeometryResult | undefined {
    return this.cache.get(GeometryClient.key(def.id, params, fit, mode));
  }

  /** Request geometry. A newer request replaces a queued one (its promise rejects as 'stale'). */
  build(def: PartDef, params: Params, fit: FitSettings, mode: GeometryMode): Promise<GeometryResult> {
    const key = GeometryClient.key(def.id, params, fit, mode);
    const hit = this.cache.get(key);
    if (hit) return Promise.resolve(hit);
    return new Promise((resolve, reject) => {
      const req: WorkerRequest = { seq: ++this.seq, partId: def.id, params: { ...params }, fit: { ...fit }, mode, fitClass: def.fitClass };
      const wrapped: Pending = {
        req,
        resolve: (r) => {
          this.cache.set(key, r);
          if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value as string);
          resolve(r);
        },
        reject,
      };
      if (this.queued) this.queued.reject(new StaleError());
      this.queued = wrapped;
      this.pump();
    });
  }

  private pump() {
    if (this.busy || !this.queued) return;
    const next = this.queued;
    this.queued = null;
    this.busy = true;
    this.inflight = next;
    this.ensure().postMessage(next.req);
  }

  private onMessage(msg: { seq: number; ok: boolean; result?: GeometryResult; error?: string }) {
    const p = this.inflight;
    this.inflight = null;
    this.busy = false;
    if (p && p.req.seq === msg.seq) {
      if (msg.ok && msg.result) p.resolve(msg.result);
      else p.reject(new Error(msg.error ?? 'Could not build this shape.'));
    }
    this.pump();
  }
}

export class StaleError extends Error {
  constructor() {
    super('stale');
  }
}

export const geometry = new GeometryClient();

/** A separate client (own worker) for background jobs like library thumbnails. */
export function createGeometryClient() {
  return new GeometryClient();
}
