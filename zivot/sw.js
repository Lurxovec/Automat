const CACHE = 'zivotabeh-d9cfb96015f1';
const PISMO = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap';
const SOUBORY = ['./', './manifest.webmanifest', './ikony/ikona-180.png', './ikony/ikona-192.png', './ikony/ikona-512.png'];

async function ulozPismo(cache) {
  const css = await fetch(PISMO);
  if (!css.ok) return;
  const text = await css.clone().text();
  await cache.put(PISMO, css);
  await Promise.all([...new Set(text.match(/https:[^)]+\.woff2/g) || [])].map((url) => cache.add(url)));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SOUBORY.map((url) => new Request(url, { cache: 'reload' })));
    await ulozPismo(cache).catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const stare = (await caches.keys()).filter((key) => key.startsWith('zivotabeh-') && key !== CACHE);
    await Promise.all(stare.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function stranka(event) {
  const cache = await caches.open(CACHE);
  const zWebu = fetch(event.request.url, { cache: 'no-cache' }).then(async (odpoved) => {
    if (!odpoved.ok) throw new Error('Web neodpověděl');
    await cache.put('./', odpoved.clone());
    return odpoved;
  });
  event.waitUntil(zWebu.catch(() => {}));
  const ulozena = await cache.match('./');
  if (!ulozena) return zWebu;
  const pomale = new Promise((resolve) => { setTimeout(() => resolve(ulozena), 4000); });
  return Promise.race([zWebu, pomale]).catch(() => ulozena);
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    event.respondWith(stranka(event));
    return;
  }
  event.respondWith(caches.match(event.request, { ignoreVary: true }).then((ulozene) => ulozene || fetch(event.request)));
});
