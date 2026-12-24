/* Grado Chile · CC BY-NC 4.0. Al publicar cualquier cambio, subir VERSION (también en js/nucleo.js).
   Cada versión se guarda completa y se sirve completa: nunca se mezclan archivos de dos versiones.
   El progreso está en localStorage y este archivo no lo toca. */
const VERSION = '2.0.3';
const scope = self.registration.scope;
const prefix = 'grado-chile:' + scope + ':';
const cacheName = prefix + 'v' + VERSION;
const assets = [
  'index.html', 'css/sistema.css', 'css/componentes.css', 'css/vistas.css',
  'js/datos.js', 'js/repaso.js', 'js/cercania.js', 'js/nucleo.js', 'js/almacen.js', 'js/estudio.js', 'js/preferencias.js', 'js/servicios.js',
  'js/vistas/inicio.js', 'js/vistas/biblioteca.js', 'js/vistas/practica.js', 'js/vistas/fichas.js', 'js/vistas/comision.js', 'js/vistas/progreso.js', 'js/vistas/plan.js', 'js/vistas/temporizador.js', 'js/vistas/privacidad.js', 'js/inicio-app.js',
  'fonts/old-standard.woff2', 'fonts/libre-franklin.woff2', 'img/justicia-720.avif',
  'manifest.webmanifest', 'favicon.svg', 'favicon.ico', 'gc/app/icono-gc-180.png', 'gc/app/icono-gc-192.png', 'gc/app/icono-gc-512.png',
  'gc/estados/inicio-estudio.webp', 'gc/estados/inicio-estudio-oscuro.webp', 'gc/estados/ronda-terminada.webp', 'gc/estados/ronda-terminada-oscuro.webp'
].map(file => new URL(file, scope).href);
const justicia = new URL('img/justicia', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, { cache: 'reload' })));
    // La versión 8 servía primero la red y podía mezclar archivos: se reemplaza de inmediato.
    // Entre versiones 2.x se espera a que el estudiante acepte actualizar.
    const vieja = (await caches.keys()).some(name => /^grado-chile:.*:v8\./.test(name) && name.startsWith(prefix));
    if (vieja) await self.skipWaiting();
  })());
});
self.addEventListener('message', event => { if (event.data === 'activar') self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

// Solo recursos de esta aplicación. Primero la copia de esta versión; si falta algo, la red.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = ''; url.hash = '';
  const file = url.href === scope ? assets[0] : url.href, grabado = file.startsWith(justicia);
  if (!assets.includes(file) && !grabado) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName), saved = await cache.match(file);
    if (saved) return saved;
    try {
      const response = await fetch(event.request);
      if (response.ok && !response.redirected) cache.put(file, response.clone()).catch(() => {});
      return response;
    } catch {
      // Sin conexión sirve cualquier tamaño del grabado que ya esté guardado.
      return (grabado && await cache.match(new URL('img/justicia-720.avif', scope).href)) || Response.error();
    }
  })());
});
