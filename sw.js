// Network first (3 s), then the saved copy, so the site opens offline and still updates.
const C = 'scada-4';
const FILES = ['./', 'index.html', 'quiz.html', 'css/style.css', 'css/polish.css', 'manifest.webmanifest', ...['common', 'content', 'lessons', 'labs', 'app', 'bank', 'quiz'].map(f => `js/${f}.js`),
  ...['co-giao-doc', 'co-giao-ngang', 'khu-lab', 'khu-quiz', 'khu-sheet', 'khu-on', 'm1-io', 'm2-modbus', 'm3-opc', 'm4-scale', 'm5-alarm', 'm6-trend', 'm7-cicode', 'm8-pid', 'm9-dnp', 'drill', 'exam', 'quiz'].map(f => `assets/${f}.webp`), 'assets/icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('scada-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = e.request.url.startsWith(self.registration.scope), font = /fonts\.(googleapis|gstatic)\.com/.test(e.request.url);
  if (!own && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: own });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(own ? e.request.url.split('?')[0] : e.request, r.clone()); return r });
    if (!hit) return net;
    net.catch(() => {});
    if (font) return hit;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 3000))]);
  })());
});
