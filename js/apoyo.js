/* Grado Chile · Guardado, filtros, búsqueda y borradores · José Aguayo · CC BY-NC 4.0
   Avisa lo que está pasando y ofrece cómo volver atrás. Usa los controles que ya existen;
   no cambia las reglas de app.js ni el banco de preguntas. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pr = $('pr');
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const guarda = () => !!read('grado-chile-v1')?.on;
  const crear = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };
  const boton = (texto, accion) => {
    const b = crear('button', 'link', texto);
    b.type = 'button';
    b.dataset.apoyo = accion;
    return b;
  };
  const decir = texto => { $('aviso').textContent = texto; };

  // Abre una pregunta como lo hace la portada.
  function abrir(id) {
    const b = crear('button');
    b.dataset.try = id;
    document.body.append(b);
    b.click();
    b.remove();
  }

  // ---------- Aviso con acciones ----------
  // Aparece arriba, no quita el foco y se queda hasta que se responda o se cierre.
  function avisar(texto, acciones) {
    const caja = $('aviso-fijo');
    const p = crear('p', '', texto), fila = crear('div', 'row');
    acciones.forEach(([nombre, hacer], i) => {
      const b = crear('button', i ? 'ghost' : 'btn', nombre);
      b.type = 'button';
      b.onclick = hacer;
      fila.append(b);
    });
    const x = crear('button', 'fc-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Cerrar aviso');
    x.onclick = cerrarAviso;
    caja.replaceChildren(p, x, fila);
  }
  function cerrarAviso() { $('aviso-fijo').replaceChildren(); }

  // ---------- Guardado ----------
  const kSin = 'grado-chile-sin-guardar';
  let copia = null;
  const propias = () => Object.keys(localStorage).filter(k => k.startsWith('grado-chile-') && k !== 'grado-chile-tema' && k !== kSin);
  // Antes de borrar se guarda una copia en memoria, para poder arrepentirse.
  document.addEventListener('click', e => {
    if (!e.target.closest('#rst-y, #off-y')) return;
    try { copia = propias().map(k => [k, localStorage.getItem(k)]); } catch { copia = null; }
  }, true);
  function deshacerBorrado() {
    try {
      localStorage.removeItem(kSin);
      for (const [k, v] of copia) localStorage.setItem(k, v);
      location.reload();
    } catch { decir('No se pudo recuperar el progreso en este navegador.'); }
  }
  let ultimaMarca = '';
  function activar() {
    $('savep').checked = true;
    $('savep').dispatchEvent(new Event('change', { bubbles: true }));
  }
  function confirmar() {
    const listo = guarda();
    try { if (listo) localStorage.removeItem(kSin); } catch {}
    const texto = listo ? 'Listo: tu progreso queda guardado en este navegador.'
      : 'Este navegador no permite guardar. Sal del modo privado o permite el almacenamiento del sitio, y vuelve a intentarlo.';
    for (const p of document.querySelectorAll('.fc-guardar, .marca')) p.textContent = texto;
    decir(texto);
    estado();
  }
  function estado() {
    const linea = pr.querySelector('.tools .fine');
    if (!linea) return;
    const listo = guarda();
    if (linea.dataset.listo === String(listo)) return;
    linea.dataset.listo = listo;
    linea.textContent = listo ? 'Guardando tu progreso en este navegador.' : 'Tu progreso no se está guardando. ';
    if (!listo) linea.append(boton('Activar guardado', 'guardar'));
  }
  // El ofrecimiento aparece cuando ya hay algo que perder: al marcar y al terminar.
  function ofrecer() {
    const fin = pr.querySelector('.end:has([data-restart], #newround2)');
    const marcas = pr.querySelector('.grade [aria-pressed=true]')
      || (pr.querySelector('#newround2') && [...pr.querySelectorAll('.kpis b')].slice(0, 3).some(b => b.textContent !== '0'));
    if (fin && marcas && !guarda() && !pr.querySelector('.fc-guardar')) {
      const p = crear('p', 'fc-guardar', 'Tus marcas se borran al cerrar la página. ');
      p.append(boton('Guardar mi progreso', 'guardar'));
      fin.prepend(p);
    }
    const grupo = ultimaMarca && document.getElementById('q-' + ultimaMarca)?.querySelector('.grade:has([aria-pressed=true])');
    if (!grupo || pr.querySelector('.marca') || pr.querySelector('.fc-guardar')) return;
    const p = crear('p', 'fine marca', guarda() ? 'Guardado solo en este navegador. ' : 'Esta marca se borra al cerrar la página. ');
    p.append(guarda() ? boton('Cambiar', 'ajustar') : boton('Guardar mi progreso', 'guardar'));
    grupo.after(p);
  }

  // ---------- Filtro activo ----------
  const total = window.CEDULAS.reduce((n, c) => n + c.qs.length, 0);
  const nivel = { B: 'básico', M: 'medio', D: 'difícil' };
  const lista = new Intl.ListFormat('es');
  function ajustes() {
    if ($('mats').children.length) {
      const si = b => b.getAttribute('aria-pressed') === 'true';
      const areas = [...$('mats').querySelectorAll('[data-area]:not(:disabled)')];
      return { mats: window.MATERIAS.filter(m => $('mat-' + m.id).checked), parcial: !areas.every(si),
        lv: [...$('lvls').children].filter(si).map(b => b.dataset.lv) };
    }
    const cfg = guarda() && read('grado-chile-v1').cfg;
    if (!cfg) return null;
    const mats = window.MATERIAS.filter(m => cfg.mats[m.id]);
    return { mats, parcial: window.AREAS.some(a => cfg.mats[a.m] && !cfg.areas[a.id]), lv: Object.keys(nivel).filter(l => cfg.lv[l]) };
  }
  function filtro() {
    const n = window.GradoTarjetas.cuantas(), a = n < total && ajustes(), caja = $('filtro');
    caja.hidden = !a;
    if (!a) return;
    const partes = [];
    if (a.mats.length && a.mats.length < window.MATERIAS.length) partes.push('Solo ' + lista.format(a.mats.map(m => m.name.replace('Derecho ', ''))));
    if (a.parcial) partes.push('algunos temas');
    if (a.lv.length && a.lv.length < 3) partes.push('nivel ' + lista.format(a.lv.map(l => nivel[l])));
    partes.push(n + (n === 1 ? ' pregunta' : ' preguntas'));
    const texto = partes.join(' · ');
    caja.replaceChildren(crear('span', '', texto[0].toUpperCase() + texto.slice(1)), boton('Quitar filtro', 'todo'));
  }
  function quitarFiltro() {
    // Si Ajustar no se ha abierto, el filtro viene de lo guardado: esto dibuja sus controles.
    if (!$('mats').children.length) activar();
    document.querySelector('[data-atajo=todas]').click();
    for (const l of Object.keys(nivel)) {
      const b = $('lvls').querySelector(`[data-lv=${l}]`);
      if (b.getAttribute('aria-pressed') !== 'true') b.click();
    }
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    decir('Filtro quitado. Ahora practicas con las ' + total + ' preguntas.');
    $('contenido').focus({ preventScroll: true });
  }

  // ---------- Búsqueda ----------
  function buscar() {
    const campo = $('qsearch');
    if (!campo) return;
    let info = pr.querySelector('.busca');
    if (!info) {
      info = crear('div', 'busca');
      info.setAttribute('role', 'status');
      pr.querySelector('.tools').after(info);
    }
    const q = campo.value.trim();
    const hay = q ? [...$('cnav').querySelectorAll('a')] : [];
    const clave = q + '|' + hay.map(a => a.dataset.c).join();
    if (info.dataset.clave === clave) return;
    info.dataset.clave = clave;
    info.replaceChildren();
    $('pick').hidden = !!q;
    if (!q) return;
    info.append(crear('p', 'fine', hay.length ? hay.length + (hay.length === 1 ? ' cédula coincide. ' : ' cédulas coinciden. ')
      : 'Ninguna cédula coincide con «' + q + '». Prueba con otra palabra o con el número del artículo. '));
    info.firstChild.append(boton('Borrar búsqueda', 'buscar'));
    // En pantallas angostas la lista lateral no se ve: los resultados se abren desde aquí.
    const fila = crear('div', 'hallazgos');
    for (const a of hay) {
      const b = crear('button', 'chip', a.firstChild.textContent);
      b.type = 'button';
      b.dataset.c = a.dataset.c;
      fila.append(b);
    }
    if (hay.length) info.append(fila);
  }

  // ---------- Borradores ----------
  // Duran lo mismo que la pestaña: si la página se recarga, lo escrito no se pierde.
  const clave = 'grado-chile-borradores-v1';
  let textos = {}, ultimo = '';
  try { ({ textos = {}, ultimo = '' } = JSON.parse(sessionStorage.getItem(clave)) || {}); } catch {}
  const porVolver = { ...textos };
  function anotar() {
    try {
      if (Object.keys(textos).length) sessionStorage.setItem(clave, JSON.stringify({ textos, ultimo }));
      else sessionStorage.removeItem(clave);
    } catch {}
  }
  function devolver() {
    for (const t of pr.querySelectorAll('textarea[data-t]')) {
      const texto = porVolver[t.dataset.t];
      if (!texto) continue;
      delete porVolver[t.dataset.t];
      if (t.value) continue;
      t.value = texto;
      t.dispatchEvent(new Event('input', { bubbles: true }));
      t.closest('.box').after(crear('p', 'fine recuperado', 'Recuperamos lo que habías escrito.'));
    }
  }
  function retomar() {
    // Vuelve a la pregunta que se estaba escribiendo, solo al recargar en Practicar por cédula.
    if (location.hash !== '#practica' || !porVolver[ultimo] || !$('pick') || !window.GradoTarjetas.disponible(ultimo)) return;
    abrir(ultimo);
    document.getElementById('q-' + ultimo)?.scrollIntoView({ block: 'center' });
  }

  // ---------- Eventos ----------
  document.addEventListener('input', e => {
    if (e.target.id === 'qsearch') { buscar(); return; }
    const id = e.target.dataset?.t;
    if (!id) return;
    if (e.target.value.trim()) { textos[id] = e.target.value; ultimo = id; } else delete textos[id];
    anotar();
  });
  document.addEventListener('change', e => { if (e.target.id === 'savep' && e.target.checked) queueMicrotask(confirmar); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.gq) {
      ultimaMarca = b.dataset.gq;
      pr.querySelectorAll('.marca').forEach(m => m.remove());
      ofrecer();
    }
    if (b.dataset.restart) {
      for (const id of Object.keys(textos)) if (id.startsWith(b.dataset.restart + '-')) delete textos[id];
      anotar();
    }
    if (b.id === 'enable') confirmar();
    if (b.id === 'off-y' || b.id === 'rst-y') {
      textos = {};
      anotar();
      try { if (b.id === 'off-y') localStorage.setItem(kSin, '1'); } catch {}
      if (copia?.length) avisar(b.id === 'off-y' ? 'Guardado apagado y progreso borrado.' : 'Progreso borrado.', [['Deshacer', deshacerBorrado]]);
    } else if (copia && (b.dataset.gq || b.dataset.rate)) { copia = null; cerrarAviso(); }
    if (b.dataset.apoyo === 'ajustar') {
      location.hash = 'ajustes';
      setTimeout(() => { $('savep').scrollIntoView({ block: 'center' }); $('savep').focus({ preventScroll: true }); }, 80);
    }
    if (b.dataset.apoyo === 'guardar') activar();
    if (b.dataset.apoyo === 'todo') quitarFiltro();
    if (b.dataset.apoyo === 'buscar') {
      $('qsearch').value = '';
      $('qsearch').dispatchEvent(new Event('input', { bubbles: true }));
      $('qsearch').focus();
    }
  });
  // El orden de los títulos para lectores de pantalla: página, cédula, pregunta, detalle.
  function titulos() {
    for (const [sel, n] of [['.ced-nav h3', 2], ['.q h4', 3], ['.q h5', 4]])
      for (const h of pr.querySelectorAll(sel + ':not([aria-level])')) h.setAttribute('aria-level', n);
  }
  const revisar = () => { titulos(); estado(); buscar(); devolver(); ofrecer(); };
  new MutationObserver(revisar).observe(pr, { childList: true, subtree: true });
  window.addEventListener('hashchange', filtro);
  window.GradoApoyo = { abrir, avisar, cerrarAviso, guarda };
  retomar();
  revisar();
  filtro();
})();
