import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { seoPages } from './scripts/seo-pages';

/**
 * Emits dist/sw.js with a precache list of every built file, so the app works
 * offline after the first load. No runtime network calls beyond static assets.
 */
function offlineServiceWorker(): Plugin {
  return {
    name: 'mmf-offline-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      // The static SEO pages (parts/*, sitemap) are for crawlers and first visits; the app does not need them offline.
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && !f.startsWith('parts/') && f !== 'sitemap.xml');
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
    // Network first, so a new upload is picked up at once and the page always matches the files on the
    // server. The cached copy is only the offline fallback. Other pages (e.g. /parts/...) are not cached.
    const scope = new URL(self.registration.scope).pathname;
    const path = new URL(req.url).pathname;
    const isApp = path === scope || path === scope + 'index.html';
    e.respondWith(fetch(req).then((res) => {
      if (isApp && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); }
      return res;
    }).catch(() => (isApp ? caches.match('index.html') : Response.error())));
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
  plugins: [seoPages(), offlineServiceWorker()],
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
