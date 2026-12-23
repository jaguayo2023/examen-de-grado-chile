/* Grado Chile · Enrutador, arranque e instalación · CC BY-NC 4.0
   Rutas por hash: #vista/parte/parte?consulta. Las direcciones de la versión 8 siguen funcionando. */
(() => {
  'use strict';
  const GC = window.GC, { $, accion } = GC, raiz = document.documentElement;
  const vista = $('vista'), portada = $('cubierta'), TITULO = document.title;
  const ALIAS = { ajustes: 'practica' };
  const MENU = { inicio: 'inicio', portada: 'inicio', biblioteca: 'biblioteca', practica: 'practica', ronda: 'practica', flashcards: 'practica', comision: 'practica', progreso: 'progreso', plan: 'progreso' };
  let actual = null;

  function leerRuta() {
    const [camino, q = ''] = location.hash.slice(1).split('?'), partes = camino.split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
    let v = partes.shift() || 'inicio', alias = null;
    if (ALIAS[v]) { alias = v; v = ALIAS[v]; }
    if (!GC.vistas[v]) { v = 'inicio'; partes.length = 0; }
    return { vista: v, partes, consulta: new URLSearchParams(q), alias };
  }
  function pendientes() {
    const n = GC.pendientes().length;
    document.querySelectorAll('[data-pend]').forEach(b => { b.hidden = !n; GC.poner(b, n ? GC.h`<span aria-hidden="true">${n > 99 ? '99+' : n}</span><span class="solo-voz">, ${GC.uno(n, 'flashcard pendiente', 'flashcards pendientes')}</span>` : ''); });
  }
  GC.navegar = () => {
    const r = leerRuta(), v = GC.vistas[r.vista], enPortada = v.portada?.() || false;
    actual?.alSalir?.();
    GC.ruta = r;
    actual = v;
    raiz.classList.remove('sin-portada');
    portada.hidden = !enPortada;
    vista.hidden = enPortada;
    if (enPortada) vista.replaceChildren(); else v.dibujar(vista, r.partes, r.consulta);
    // Al dibujar se pudo cambiar de dirección (por ejemplo, una ronda que ya no existe).
    if (GC.ruta !== r) return;
    document.title = v.titulo ? v.titulo + ' | Grado Chile' : TITULO;
    document.querySelectorAll('.menu a').forEach(a => { if (a.dataset.v === MENU[r.vista]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('ir-preferencias').toggleAttribute('data-aqui', r.vista === 'preferencias');
    pendientes();
    GC.emitir('reloj');
  };
  /* Todo cambio de vista deja el foco en el título o en la pregunta. Sin esto el foco caía en el
     documento y el siguiente Tab saltaba a un enlace del pie. */
  GC.entrar = () => {
    scrollTo(0, 0);
    const host = portada.hidden ? vista : portada;
    if (!actual.alEntrar?.(host, GC.ruta.partes)) GC.enfocar(host.querySelector('h1') || '#contenido');
    GC.animar(host, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
  };
  window.addEventListener('hashchange', () => {
    if (location.hash === '#contenido') return;
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    GC.navegar();
    GC.entrar();
  });
  // Tocar el enlace de la vista actual vuelve a su comienzo.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    if (a.classList.contains('saltar')) { e.preventDefault(); const h1 = [...document.querySelectorAll('#contenido h1')].find(x => x.offsetParent); GC.enfocar(h1 || '#contenido', true); return; }
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); GC.navegar(); GC.entrar(); }
  });
  GC.al('marca', pendientes);
  GC.al('datos', () => { if (GC.ruta?.vista !== 'preferencias') GC.navegar(); else pendientes(); });
  GC.al('otra-pestana', pendientes);

  // ---------- Sin conexión e instalación ----------
  let lista = 'espera', invita = null;
  const TXT = { espera: 'Preparando la copia para estudiar sin conexión…', lista: 'Lista para estudiar sin conexión en este navegador.', archivo: 'Estás usando los archivos de tu computador: funcionan sin internet. Para instalarla, abre grado-chile.vercel.app.', no: 'Este navegador no permite la copia sin conexión.', falla: 'No se pudo preparar la copia sin conexión. Vuelve a cargar con internet.' };
  GC.offline = { texto: () => TXT[lista] };
  const avisaOffline = () => { document.querySelectorAll('[data-offline]').forEach(e => { if (e.textContent !== TXT[lista]) e.textContent = TXT[lista]; }); if ($('instalar')) $('instalar').hidden = !invita; };
  GC.al('offline', avisaOffline);
  const poner = x => { lista = x; avisaOffline(); };
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invita = e; avisaOffline(); });
  window.addEventListener('appinstalled', () => { invita = null; avisaOffline(); });
  accion('instalar', async () => { const e = invita; invita = null; avisaOffline(); try { await e?.prompt(); } catch {} });
  async function registrar() {
    if (location.protocol === 'file:') { poner('archivo'); return; }
    if (!('serviceWorker' in navigator) || !isSecureContext) { poner('no'); return; }
    let recargar = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (recargar) location.reload(); });
    const ofrecer = w => GC.avisar('Hay una versión nueva de Grado Chile. Tu progreso se conserva.', [['Actualizar', () => {
      recargar = true;
      w.postMessage('activar');
      // Si se vuelve a publicar la 8, su service worker no entiende el mensaje: se quita la copia y se carga de la red.
      setTimeout(async () => {
        if (w.state !== 'installed' || !navigator.onLine) return;
        await (await navigator.serviceWorker.getRegistration())?.unregister();
        for (const k of await caches.keys()) if (k.startsWith('grado-chile:')) await caches.delete(k);
        location.reload();
      }, 1500);
    }]], 'version');
    try {
      const r = await navigator.serviceWorker.register('./sw.js');
      if (r.waiting && navigator.serviceWorker.controller) ofrecer(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && r.active && navigator.serviceWorker.controller) setTimeout(() => { if (r.waiting === w) ofrecer(w); }, 300); if (w.state === 'redundant' && !r.active) poner('falla'); }); });
      await navigator.serviceWorker.ready;
      poner('lista');
    } catch { poner('falla'); }
  }
  if (document.readyState === 'complete') registrar(); else window.addEventListener('load', registrar, { once: true });

  // ---------- Si un cambio en los datos quedó a medias ----------
  const respaldo = [['Descargar respaldo', () => GC.descargarRespaldo()]];
  if (GC.almacen.arranque === 'recuperado') GC.avisar('Un cambio en tus datos guardados quedó a medias. Lo deshicimos y comprobamos que todo quedó como estaba antes.', [], 'recuperar');
  if (GC.almacen.arranque === 'pendiente') GC.avisar('Un cambio en tus datos guardados quedó a medias y este navegador no nos deja terminar de deshacerlo. Aquí ves lo que tenías antes: descárgalo y libera espacio.', respaldo, 'recuperar');
  if (GC.almacen.ilegibles.length) GC.avisar('Una parte de lo guardado no se pudo leer: ' + GC.lista.format(GC.almacen.ilegibles).toLowerCase() + '. La apartamos sin borrarla y puedes seguir estudiando.', [], 'ilegible');

  GC.navegar();
  // En la primera carga no se mueve el foco, salvo que la dirección apunte a una parte de la página.
  if (GC.ruta.partes[1] && GC.ruta.vista === 'biblioteca' || GC.ruta.partes[0] && GC.ruta.vista === 'preferencias') actual.alEntrar?.(vista, GC.ruta.partes);
})();
