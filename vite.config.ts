import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';

/**
 * Emits dist/sw.js with a precache list of every built file, so the app works
 * offline after the first load. No runtime network calls beyond static assets.
 */
function offlineServiceWorker(): Plugin {
  return {
    name: 'mmf-offline-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const extra = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];
      const list = Array.from(new Set([...extra, ...files.filter((f) => f !== 'index.html')]));
      const version = createHash('sha256').update(list.join('|')).digest('hex').slice(0, 12);
      const source = `// Generated at build time. Cache-first offline support. No analytics, no data sent anywhere.
const CACHE = 'make-my-fix-${version}';
const PRECACHE = ${JSON.stringify(list)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlineServiceWorker()],
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['manifold-3d'] },
  // Network / mapped drives (like Z:) often miss file-change events; polling keeps hot reload working.
  server: { watch: { usePolling: true, interval: 300 } },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 120000,
  },
} as any);
