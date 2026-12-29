/* ═══ MYO — SERVICE WORKER: installable, opens offline, never caches health data ═══
   App files (pages, scripts, manifest, icons): network first, so a deploy shows up on the next load,
   with the cached copy when offline. Large models (anatomy meshes, MoveNet): cache first, they rarely change.
   Pinned libraries and fonts from CDNs: cache first (their URLs carry versions).
   Supabase, wearables, the Ingest API, Myo AI and anything else: straight to the network, never stored. */
const VERSION = 'myo-2.22.0-124-202612292347';            // tools/build-site.ps1 appends the build time
const APP = `${VERSION}-app`, MODELS = 'myo-models-v1', LIBS = 'myo-libs-v1';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'privacy.html', 'terms.html', 'oauth-done.html', 'share.html', 'js/share-view.js',
  'checkin.html', 'js/checkin-view.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png', 'icons/apple-touch-icon.png', 'js/myo-1.df1d270116.js', 'js/myo-2.91d2bfebff.js',
  'js/myo-3.b38f55f8b5.js', 'js/myo-4.c43b8369a5.js', 'js/myo-5.c94d73cb57.js', 'js/myo-6.ea1490249c.js'
];
const LIB_HOSTS = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'storage.googleapis.com'];

self.addEventListener('install', (e) => {
  // each file on its own, so one missing file (the X-ray Mirror is left out of public builds) can't fail the install
  e.waitUntil(caches.open(APP).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('myo-') && k.endsWith('-app') && k !== APP).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const c = await caches.open(APP);
  try {
    // revalidate with the server every time (a cheap 304 when nothing changed), so a deploy shows on the next load
    const res = req.mode === 'navigate'
      ? await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      : await fetch(new Request(req, { cache: 'no-cache' }));
    if (res && res.ok && res.type === 'basic') c.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') { const shell = await c.match('index.html'); if (shell) return shell; }
    throw err;
  }
}
async function cacheFirst(name, req) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js')) return;
    // the demo video streams in pieces (range requests): straight from the network, never cached
    if (url.pathname.includes('/media/')) return;
    if (url.pathname.includes('/models/')) return e.respondWith(cacheFirst(MODELS, req));
    return e.respondWith(networkFirst(req));
  }
  if (LIB_HOSTS.includes(url.hostname)) return e.respondWith(cacheFirst(LIBS, req));
  // everything else (Supabase, partner APIs, video CDNs) goes to the network untouched
});
