/* Grado Chile · CC BY-NC 4.0. Cambiar la versión al publicar recursos nuevos. */
const scope = self.registration.scope;
const prefix = 'grado-chile:' + scope + ':';
const cacheName = prefix + 'v8.2.1';
const assets = [
  'index.html', 'css/estilos.css', 'css/flashcards.css', 'css/movimiento.css', 'css/tapas.css',
  'js/datos.js', 'js/app.js', 'js/movimiento.js', 'js/repaso.js', 'js/flashcards.js', 'js/sesion.js', 'js/mejoras.js', 'js/tapas.js', 'js/apoyo.js', 'js/bloques.js',
  'fonts/old-standard.woff2', 'fonts/libre-franklin.woff2',
  'manifest.webmanifest', 'favicon.svg', 'gc/app/icono-gc-180.png', 'gc/app/icono-gc-192.png', 'gc/app/icono-gc-512.png',
  'gc/estados/inicio-estudio.webp', 'gc/estados/inicio-estudio-oscuro.webp', 'gc/estados/ronda-terminada.webp', 'gc/estados/ronda-terminada-oscuro.webp'
].map(file => new URL(file, scope).href);
// Las ilustraciones se guardan cuando se usan; sin conexión sirve cualquier tamaño ya guardado.
const images = new URL('img/', scope).href;
const fixed = url => url.startsWith(new URL('fonts/', scope).href) || url.startsWith(images) || url.startsWith(new URL('gc/', scope).href);
const wait = 3500; // Con una red muy lenta se usa la copia local en vez de esperar.

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url, { cache: 'reload' })))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function anyImage(cache) {
  const keys = await cache.keys();
  const match = keys.find(request => request.url.startsWith(images + 'justicia'));
  return match && cache.match(match);
}
async function store(cache, file, response) {
  if (response.ok && !response.redirected) {
    try { await cache.put(file, response.clone()); } catch {}
  }
}

// Solo recursos de esta aplicación. No se interceptan consultas a otros sitios.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = ''; url.hash = '';
  const file = url.href === scope ? assets[0] : url.href;
  const image = file.startsWith(images + 'justicia');
  if (!assets.includes(file) && !image) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(file);
    if (saved && fixed(file)) return saved;
    const network = fetch(event.request).then(async response => {
      await store(cache, file, response);
      return response;
    });
    if (saved) network.catch(() => {});
    try {
      const response = await (saved
        ? Promise.race([network, new Promise(resolve => setTimeout(resolve, wait))])
        : network);
      if (response && response.status < 500) return response;
      return saved || response;
    } catch {
      return saved || (image && await anyImage(cache)) || Response.error();
    }
  })());
});
