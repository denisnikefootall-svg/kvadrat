/* Квадрат — офлайн-кэш оболочки. Меняй версию CACHE при каждом обновлении файлов. */
const CACHE = 'idt-kvadrat-v1';
const ASSETS = ['./', 'index.html', 'box.js', 'cal.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
// кэши других приложений на этом же домене не трогаем
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && /^idt-(kvadrat|me)-/.test(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   // календарь и шрифты — напрямую
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)).catch(() => {}); } return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(e.request).then(h => h || c.match('index.html')))));
});
