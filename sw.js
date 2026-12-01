// HolaTuki 서비스 워커 — 네트워크 우선, 실패하거나 4초 넘게 걸리면 캐시 사용 (오프라인 학습용)
const CACHE = 'holatuki-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    if (!cached) return network;
    network.catch(() => {});
    const timeout = new Promise(resolve => setTimeout(() => resolve(cached), 4000));
    return Promise.race([network.catch(() => cached), timeout]);
  })());
});
