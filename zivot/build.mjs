// Sestaví src/Zivotabeh.jsx do jediného samostatného souboru index.html
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

const js = await build({
  stdin: {
    contents: "import React from 'react';import { createRoot } from 'react-dom/client';import App from './src/Zivotabeh.jsx';createRoot(document.getElementById('root')).render(<App />);",
    resolveDir: import.meta.dirname, loader: 'jsx',
  },
  bundle: true, write: false, minify: true, charset: 'utf8', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' },
});
const css = await postcss([tailwindcss({ content: ['./src/*.jsx'] })]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined });
const code = js.outputFiles[0].text.replaceAll('</script', '<\\/script');

// Na webu se zapne hraní bez internetu, vložená stránka ho vynechá
const registrace = "if('serviceWorker' in navigator&&window.top===window&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});";

const html = `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Životaběh">
<meta name="format-detection" content="telephone=no">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" href="./ikony/ikona-180.png">
<link rel="icon" type="image/png" href="./ikony/ikona-192.png">
<meta name="theme-color" content="#0a0a0b">
<title>Životaběh</title>
<meta name="claude:search" content="Česká textová hra, simulátor života podobný hře BitLife. Hráč se narodí v náhodném českém městě, stárne po jednom roce, řeší humorné události, chodí do školy a sleduje štěstí, zdraví, inteligenci a vzhled. Hráč pracuje, zakládá rodinu, kupuje byty i auta a po smrti pokračuje za potomka. Čistý černý vzhled s bílým tlačítkem +1 rok.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap">
<style>${css.css}</style>
</head>
<body>
<div id="root"></div>
<script>${code}</script>
<script>${registrace}</script>
</body>
</html>
`;
await writeFile('index.html', html);

await writeFile('manifest.webmanifest', `${JSON.stringify({
  name: 'Životaběh', short_name: 'Životaběh', description: 'Jeden český život, rok po roku.', lang: 'cs',
  id: './', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#0a0a0b', theme_color: '#0a0a0b',
  icons: [192, 512].map((n) => ({ src: `./ikony/ikona-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })),
}, null, 2)}\n`);

// Nejdřív zkusí čerstvou verzi z webu, bez signálu nebo při pomalém připojení vezme uloženou
await writeFile('sw.js', `const CACHE = 'zivotabeh-${createHash('sha256').update(html).digest('hex').slice(0, 12)}';
const PISMO = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap';
const SOUBORY = ['./', './manifest.webmanifest', './ikony/ikona-180.png', './ikony/ikona-192.png', './ikony/ikona-512.png'];

async function ulozPismo(cache) {
  const css = await fetch(PISMO);
  if (!css.ok) return;
  const text = await css.clone().text();
  await cache.put(PISMO, css);
  await Promise.all([...new Set(text.match(/https:[^)]+\\.woff2/g) || [])].map((url) => cache.add(url)));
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
`);
console.log('Hotovo: index.html, manifest.webmanifest, sw.js');
