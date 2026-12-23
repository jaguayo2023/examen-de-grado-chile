/* Grado Chile · Movimiento · José Aguayo · CC BY-NC 4.0
   Transiciones entre vistas, revelado de secciones y respuesta visual de las preguntas.
   Los tiempos y las curvas están en css/movimiento.css. Nada de esto retrasa una acción:
   el cambio ocurre primero y la animación lo acompaña. */
(() => {
  'use strict';
  const root = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = {};
  const token = name => cache[name] ??= getComputedStyle(root).getPropertyValue(name).trim();

  function animar(el, frames, { dur = '--t-ui', curva = '--e-llega', ...rest } = {}) {
    if (!el?.animate || quieto.matches) return null;
    return el.animate(frames, { duration: parseFloat(token(dur)), easing: token(curva), ...rest });
  }

  // View Transitions API, con cambio directo si no existe o si se pidió menos movimiento.
  let activa = null;
  function transicion(cambio, tipo) {
    if (quieto.matches || !document.startViewTransition || document.hidden) { cambio(); return; }
    root.dataset.mov = tipo;
    const t = document.startViewTransition(cambio);
    activa = t;
    t.ready.catch(() => {});
    t.updateCallbackDone.catch(error => console.error(error));
    t.finished.catch(() => {}).finally(() => {
      if (activa === t) { activa = null; delete root.dataset.mov; }
    });
  }

  // Abre o cierra un bloque sin saltos de altura. Se puede interrumpir a mitad de camino.
  function desplegar(el, abrir) {
    const desde = el.hidden ? 0 : el.offsetHeight;
    el.getAnimations().forEach(a => a.cancel());
    el.hidden = false;
    if (quieto.matches || !el.animate) { el.hidden = !abrir; return; }
    const hasta = abrir ? el.offsetHeight : 0;
    const margen = getComputedStyle(el);
    const lleno = { marginTop: margen.marginTop, marginBottom: margen.marginBottom, paddingTop: margen.paddingTop, paddingBottom: margen.paddingBottom };
    const cero = { marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 };
    const a = animar(el, [
      { height: desde + 'px', opacity: abrir ? 0 : 1, overflow: 'clip', ...(desde ? lleno : cero) },
      { height: hasta + 'px', opacity: abrir ? 1 : 0, overflow: 'clip', ...(abrir ? lleno : cero) }
    ], { dur: abrir ? '--t-ui' : '--t-micro' });
    a.onfinish = () => { el.hidden = !abrir; };
  }

  window.GradoMovimiento = { animar, transicion, desplegar, quieto };

  // ---------- Vistas ----------
  const orden = ['inicio', 'ajustes', 'practica', 'progreso'];
  const titulos = { ajustes: 'Ajustar', practica: 'Practicar', progreso: 'Mi progreso' };
  const tituloBase = document.title;
  const vista = () => { const v = location.hash.slice(1); return orden.includes(v) ? v : 'inicio'; };
  let actual = vista(), reenviando = false;
  const titular = () => { document.title = titulos[actual] ? titulos[actual] + ' · Grado Chile' : tituloBase; };
  titular();
  root.classList.remove('otra-ruta');

  window.addEventListener('hashchange', event => {
    if (reenviando) return;
    const destino = vista();
    const cambia = destino !== actual;
    const avanza = orden.indexOf(destino) > orden.indexOf(actual);
    actual = destino;
    titular();
    if (!cambia || quieto.matches || !document.startViewTransition || document.hidden) return;
    // El evento se entrega completo dentro de la transición, en el mismo orden de siempre.
    event.stopImmediatePropagation();
    transicion(() => {
      reenviando = true;
      try { window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: event.oldURL, newURL: event.newURL })); }
      finally { reenviando = false; }
    }, avanza ? 'vista-avanza' : 'vista-vuelve');
  }, true);

  // ---------- Portada ----------
  function revelar() {
    if (quieto.matches || !('IntersectionObserver' in window)) return;
    const grupos = ['.guide > div:first-child > h2, .steps > div', '.sample', '.band > .wrap > h2', '#inc > div', '.faq details', '.author .wrap > *'];
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) if (isIntersecting) mostrar(target);
    }, { rootMargin: '0px 0px -7% 0px' });
    const mostrar = el => { observer.unobserve(el); el.classList.add('visto'); };
    const inicio = document.getElementById('v-inicio');
    for (const grupo of grupos) {
      Array.from(inicio.querySelectorAll(grupo)).forEach((el, i) => {
        // Lo que ya está a la vista no se esconde.
        if (!inicio.hidden && el.getBoundingClientRect().top < innerHeight) return;
        el.style.setProperty('--i', Math.min(i, 4));
        el.classList.add('revela');
        el.addEventListener('focusin', () => mostrar(el), { once: true });
        el.addEventListener('transitionend', e => {
          if (e.target === el && el.classList.contains('visto')) el.classList.remove('revela', 'visto');
        });
        observer.observe(el);
      });
    }
  }

  // ---------- Preguntas ----------
  /* app.js vuelve a dibujar la pregunta completa con cada acción. Se compara con el estado
     anterior para animar solo lo que apareció, y no repetir la entrada de lo que ya estaba. */
  let estado = new Map();
  function leer(q) {
    return {
      pista: !!q.querySelector('.pista'),
      ev: q.querySelector('.ev .meter b')?.firstChild?.textContent || '',
      ans: !!q.querySelector('.ans')
    };
  }
  function preguntas() {
    const siguiente = new Map();
    const bloques = Array.from(document.querySelectorAll('#pr .q[data-q]'));
    const inicial = !estado.size;
    let nuevas = 0;
    for (const q of bloques) {
      const antes = estado.get(q.dataset.q), ahora = leer(q);
      siguiente.set(q.dataset.q, ahora);
      if (!antes) {
        if (!inicial || document.startViewTransition === undefined) { q.style.setProperty('--i', Math.min(nuevas++, 3)); q.classList.add('entra'); }
        continue;
      }
      if (ahora.pista && !antes.pista) {
        const pista = q.querySelector('.pista');
        pista.hidden = true;
        desplegar(pista, true);
      }
      if (ahora.ev && ahora.ev !== antes.ev) {
        const ev = q.querySelector('.ev');
        ev.querySelectorAll('.tag').forEach((tag, i) => tag.style.setProperty('--i', Math.min(i, 9)));
        ev.classList.add('entra');
        acercar(ev);
      }
      if (ahora.ans && !antes.ans) {
        const ans = q.querySelector('.ans');
        ans.classList.add('entra');
        if (!ahora.ev) acercar(ans);
      }
    }
    estado = siguiente;
  }
  // Si el resultado queda bajo el borde de la pantalla, lo acerca lo justo para verlo.
  function acercar(el) {
    requestAnimationFrame(() => {
      const menu = document.querySelector('.menu');
      const limite = getComputedStyle(menu).position === 'fixed' ? menu.getBoundingClientRect().top : innerHeight;
      const top = el.getBoundingClientRect().top;
      if (top > limite * .62 || top < 8) scrollBy({ top: top - limite * .34, behavior: quieto.matches ? 'instant' : 'smooth' });
    });
  }
  const pr = document.getElementById('pr');
  new MutationObserver(preguntas).observe(pr, { childList: true, subtree: true });

  // ---------- Foco ----------
  /* Al redibujar se pierde el foco del teclado. Se devuelve al mismo control o,
     si ya no existe, al contenido que ese control mostró. */
  const claves = ['area', 'lv', 'mat', 'eval', 'open', 'hint', 'gq', 'next', 'c'];
  document.addEventListener('click', event => {
    const b = event.target.closest('button, a, input');
    if (!b) return;
    const clave = claves.find(k => b.dataset[k] !== undefined);
    if (!clave && !b.id) return;
    const id = b.dataset[clave];
    let selector = clave ? `[data-${clave}="${CSS.escape(id)}"]` : '#' + CSS.escape(b.id);
    if (clave === 'gq') selector += `[data-g="${b.dataset.g}"]`;
    if (clave === 'next') root.classList.add('desplaza');
    setTimeout(() => {
      root.classList.remove('desplaza');
      if (document.activeElement && document.activeElement !== document.body) return;
      let el = document.querySelector(selector);
      if (clave === 'hint') el = document.querySelector(`#q-${CSS.escape(id)} .pista`);
      if (clave === 'open') el = document.querySelector(`#q-${CSS.escape(id)} .ans`);
      if (clave === 'next') el = Array.from(document.querySelectorAll('#ced .q h4')).pop();
      if (!el || !el.offsetParent) return;
      if (!el.matches('button, a, input')) el.tabIndex = -1;
      el.focus({ preventScroll: true });
    }, 0);
  }, true);

  document.addEventListener('DOMContentLoaded', revelar);
})();
