const CACHE_NAME = 'washcalc-v6';
const ASSETS = ['./', './index.html', './manifest.json', './icon-2048.png', './sedan.png', './crossover.png', './jeep.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    if (e.request.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
        e.respondWith(
            fetch(e.request).then((res) => {
                const copy = res.clone();
                caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
                return res;
            }).catch(() => caches.match('./index.html'))
        );
        return;
    }
    e.respondWith(
        caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
            return res;
        }))
    );
});
