/* Al publicar cambios, aumente VERSION para que los teléfonos descarguen los archivos nuevos */
const VERSION = 'lewis-v5';
const ARCHIVOS = ['./', 'index.html', 'estilos.css', 'datos.js', 'quimica.js', 'resolver.js', 'banco.js', 'dibujo.js', 'editor.js', 'app.js', 'manifest.json',
  'fonts/ah-400.woff2', 'fonts/ah-700.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lewis-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? c.match('index.html') : Response.error()))));
});
