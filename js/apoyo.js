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
  // Cada tipo de aviso ocupa su propio lugar: uno nuevo del temporizador no tapa el de «Deshacer».
  function avisar(texto, acciones, tipo = 'general') {
    cerrarAviso(tipo);
    const caja = crear('div', 'aviso');
    caja.dataset.tipo = tipo;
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
    x.onclick = () => { cerrarAviso(tipo); volverFoco(); };
    caja.append(p, x, fila);
    // Con un diálogo abierto, el aviso va dentro: detrás no se podría tocar ni se anunciaría.
    const abierto = document.querySelector('dialog[open]');
    if (abierto) {
      abierto.append($('aviso-fijo'));
      abierto.addEventListener('close', () => document.body.append($('aviso-fijo')), { once: true });
    }
    // Si se está escribiendo, aparece abajo. El lugar no cambia después, para no moverse bajo el dedo.
    if (!$('aviso-fijo').children.length) $('aviso-fijo').classList.toggle('abajo', !!document.activeElement?.matches('textarea'));
    $('aviso-fijo').append(caja);
  }
  function cerrarAviso(tipo) { document.querySelector('#aviso-fijo [data-tipo=' + tipo + ']')?.remove(); }
  // Al desaparecer un botón, el foco vuelve a un lugar útil en vez de perderse.
  function volverFoco() {
    if (document.activeElement && document.activeElement !== document.body) return;
    ($('aviso-fijo').querySelector('.btn') || $('reloj')).focus({ preventScroll: true });
  }

  // ---------- Guardado ----------
  const kSin = 'grado-chile-sin-guardar';
  let copia = null;
  const propias = () => Object.keys(localStorage).filter(k => k.startsWith('grado-chile-') && k !== 'grado-chile-tema' && k !== kSin);
  // Antes de borrar se guarda una copia en memoria, para poder arrepentirse.
  document.addEventListener('click', e => {
    if (!e.target.closest('#rst-y, #off-y')) return;
    try { copia = { local: propias().map(k => [k, localStorage.getItem(k)]), borrador: sessionStorage.getItem(clave) }; } catch { copia = null; }
  }, true);
  function deshacerBorrado() {
    try {
      localStorage.removeItem(kSin);
      for (const [k, v] of copia.local) localStorage.setItem(k, v);
      if (copia.borrador) sessionStorage.setItem(clave, copia.borrador);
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
    $('guardar-error').textContent = listo ? '' : texto;
    $('savep').checked = listo;
    if (!callar) decir(texto);
    callar = false;
    estado();
  }
  let callar = false;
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

  // ---------- Marcas de otra visita ----------
  // Repetir la nota de la vez anterior la confirma. Solo una marca hecha ahora se quita al tocarla de nuevo.
  const tocadas = new Set();
  let repite = false;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gq]');
    if (!b || repite) return;
    const { gq: id, g } = b.dataset, igual = b.getAttribute('aria-pressed') === 'true' && !tocadas.has(id);
    tocadas.add(id);
    if (igual) setTimeout(() => {
      const otra = document.querySelector('[data-gq="' + id + '"][data-g="' + g + '"]');
      if (otra?.getAttribute('aria-pressed') !== 'false') return;
      repite = true;
      otra.click();
      repite = false;
    });
  }, true);
  function previas() {
    for (const grupo of pr.querySelectorAll('.grade')) {
      const b = grupo.querySelector('[aria-pressed=true]'), previa = !!b && !tocadas.has(b.dataset.gq);
      grupo.classList.toggle('previa', previa);
      if (previa && !grupo.nextElementSibling?.matches('.antes')) grupo.after(crear('p', 'fine antes', 'La última vez marcaste «' + b.textContent + '». ¿Y ahora?'));
      if (!previa && grupo.nextElementSibling?.matches('.antes')) grupo.nextElementSibling.remove();
    }
  }

  // ---------- Resultado de la evaluación ----------
  function resultados() {
    for (const ev of pr.querySelectorAll('.ev:not([data-listo])')) {
      ev.dataset.listo = '1';
      // Lo que mide el porcentaje se explica junto al porcentaje.
      const nota = [...ev.querySelectorAll('.fine')].find(p => p.textContent.startsWith('El porcentaje compara'));
      if (nota) { nota.removeAttribute('style'); ev.querySelector('.mbar').after(nota); }
      // Si ya se citó un artículo, el consejo nombra solo los que faltan.
      const faltan = [...ev.querySelectorAll('.tag.no')].map(t => t.textContent).filter(t => /^\d+$/.test(t));
      for (const li of ev.querySelectorAll('li')) {
        if (li.textContent.startsWith('Completa las normas') && faltan.length) li.textContent = 'Completa las normas: te faltó ' + (faltan.length > 1 ? 'citar los artículos ' : 'citar el artículo ') + lista.format(faltan) + '.';
      }
    }
    for (const nota of pr.querySelectorAll('.note')) {
      const t = nota.closest('.q')?.querySelector('textarea');
      if (!t) continue;
      if (t.value.trim() || nota.closest('.q').querySelector('.pista')) { nota.remove(); t.removeAttribute('aria-invalid'); continue; }
      if (nota.id) continue;
      nota.id = 'nota-' + t.dataset.t;
      nota.setAttribute('role', 'alert');
      t.setAttribute('aria-invalid', 'true');
      t.setAttribute('aria-describedby', nota.id);
    }
  }

  // ---------- Nueva ronda ----------
  let seguro = false;
  document.addEventListener('click', e => {
    const b = e.target.closest('#newround'), va = pr.querySelector('.ced .area')?.textContent.match(/Pregunta (\d+) de (\d+)/);
    if (!b || seguro || !va || (va[1] === '1' && !pr.querySelector('.ans, .ev') && !pr.querySelector('textarea')?.value.trim())) return;
    e.stopImmediatePropagation();
    avisar('Vas en la pregunta ' + va[1] + ' de ' + va[2] + '. ¿Empezar otra ronda?', [
      ['Seguir en esta', () => { cerrarAviso('ronda'); volverFoco(); }],
      ['Empezar otra', () => { cerrarAviso('ronda'); seguro = true; $('newround')?.click(); seguro = false; volverFoco(); }]], 'ronda');
  }, true);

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
    if (!$('mats').children.length) { callar = true; activar(); }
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
  // app.js compara con tildes. Si lo escrito no las trae, se busca la misma palabra como está en el banco.
  const liso = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const banco = window.CEDULAS.map(c => ({ id: c.id, texto: liso(c.t + ' ' + c.qs.map(q => q.q + ' ' + q.a + ' ' + q.art).join(' ')) }));
  function halladas(q) {
    const t = liso(q).replace(/\b(articulos?|arts?)\b\.?/g, ' ').split(/\s+/).filter(Boolean);
    return !t.length ? [] : banco.filter(c => t.every(p => c.texto.includes(p)) && cedula.get(c.id).qs.some((x, i) => window.GradoTarjetas.disponible(c.id + '-' + i))).map(c => c.id);
  }
  const cedula = new Map(window.CEDULAS.map(c => [c.id, c]));
  // Completa la lista lateral con las cédulas que app.js no encontró por una tilde.
  function completar(q) {
    const nav = $('cnav'), ids = halladas(q), estan = new Set([...nav.querySelectorAll('a')].map(a => a.dataset.c));
    const faltan = ids.filter(id => !estan.has(id));
    if (!faltan.length) return;
    nav.querySelector('p')?.remove();
    for (const id of faltan) {
      const a = crear('a', '', cedula.get(id).t);
      a.href = '#practica';
      a.dataset.c = id;
      a.setAttribute('aria-current', 'false');
      nav.append(a);
    }
  }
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
    if (q) completar(q);
    const hay = q ? [...$('cnav').querySelectorAll('a')] : [];
    const clave = q + '|' + hay.map(a => a.dataset.c).join();
    if (info.dataset.clave === clave) return;
    info.dataset.clave = clave;
    info.classList.toggle('cero', !!q && !hay.length);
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
  const clave = 'grado-chile-borradores-v1', kLugar = 'grado-chile-lugar-v1';
  // La última pregunta abierta en Practicar por cédula.
  function lugarActual() { return [...pr.querySelectorAll('#ced .q[data-q]')].pop()?.dataset.q || ''; }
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
    if (location.hash !== '#practica' || !$('pick')) return;
    let lugar = '';
    try { lugar = sessionStorage.getItem(kLugar) || ''; } catch {}
    const id = [porVolver[ultimo] && ultimo, lugar].find(x => x && window.GradoTarjetas.disponible(x));
    if (!id) return;
    abrir(id);
    document.getElementById('q-' + id)?.scrollIntoView({ block: 'center' });
  }

  // ---------- Eventos ----------
  document.addEventListener('input', e => {
    if (e.target.id === 'qsearch') { buscar(); return; }
    const id = e.target.dataset?.t;
    if (!id) return;
    if (e.target.value.trim()) { textos[id] = e.target.value; ultimo = id; } else delete textos[id];
    anotar();
    resultados();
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
      const apaga = b.id === 'off-y';
      if (copia?.local.length) avisar(apaga ? 'Guardado apagado. Se borró lo guardado; las marcas de esta visita duran hasta cerrar la página.' : 'Progreso borrado.', [['Deshacer', deshacerBorrado]], 'borrado');
      queueMicrotask(volverFoco);
    } else if (copia && (b.dataset.gq || b.dataset.rate)) { copia = null; cerrarAviso('borrado'); }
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
  let listo = false;
  const revisar = () => { if (listo && lugarActual()) try { sessionStorage.setItem(kLugar, lugarActual()); } catch {}
    titulos(); previas(); resultados(); estado(); buscar(); devolver(); ofrecer(); };
  new MutationObserver(revisar).observe(pr, { childList: true, subtree: true });
  window.addEventListener('hashchange', filtro);
  window.GradoApoyo = { abrir, avisar, cerrarAviso, volverFoco, guarda, lugarActual };
  // Otra pestaña cambió lo guardado.
  window.addEventListener('storage', e => {
    if (e.key === 'grado-chile-v1' && e.newValue) avisar('Practicaste en otra pestaña. Actualiza esta para no perder esas marcas.', [['Actualizar', () => location.reload()]], 'pestana');
  });
  retomar();
  listo = true;
  revisar();
  filtro();
})();
