/* Grado Chile · Núcleo · CC BY-NC 4.0
   Índice del banco, plantillas seguras, iconos, acciones, avisos y diálogos.
   Todos los módulos cuelgan de window.GC y son scripts clásicos: el sitio también abre con doble clic. */
(() => {
  'use strict';
  const GC = window.GC = { version: '2.0.2', vistas: {} };
  const M = window.MATERIAS, A = window.AREAS, C = window.CEDULAS;

  // ---------- Banco ----------
  GC.nivel = { B: 'Básico', M: 'Medio', D: 'Difícil' };
  GC.areas = new Map(A.map(a => [a.id, a]));
  GC.materias = new Map(M.map(m => [m.id, { ...m, corto: m.name.replace('Derecho ', '') }]));
  GC.cedulas = new Map();
  GC.preguntas = [];
  GC.porId = new Map();
  for (const c of C) {
    const area = GC.areas.get(c.area);
    const ced = { id: c.id, t: c.t, area, m: area.m, preguntas: [] };
    c.qs.forEach((q, i) => {
      const o = { id: c.id + '-' + i, ced, c, i, q, area: c.area, m: area.m };
      ced.preguntas.push(o);
      GC.preguntas.push(o);
      GC.porId.set(o.id, o);
    });
    GC.cedulas.set(c.id, ced);
  }

  // ---------- Plantillas ----------
  // h`...` escapa todo lo que se inserta, salvo otros trozos creados con h o crudo().
  const $ = GC.$ = id => document.getElementById(id);
  const esc = GC.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
  const texto = v => v instanceof Html ? v.s : Array.isArray(v) ? v.map(texto).join('') : v === null || v === undefined || v === false ? '' : esc(v);
  const h = GC.h = (t, ...v) => new Html(t.reduce((a, s, i) => a + s + (i < v.length ? texto(v[i]) : ''), ''));
  GC.crudo = s => new Html(s);
  GC.poner = (el, html) => { el.innerHTML = texto(html); return el; };

  const trazos = {
    inicio: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
    biblioteca: 'M4 4h4v16H4zM8 4h4v16H8zM13 5.2l3.8-1 4.1 15.4-3.8 1z',
    practicar: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
    progreso: 'M4 20v-6m5.3 6V9m5.4 11v-8M20 20V4',
    reloj: 'M12 9v4l2.5 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z',
    ajustes: 'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM16 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    luna: 'M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z',
    sol: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    fichas: 'M5 16 2 6l14-4 1 3M7 8h14v13H7zM11 12h6m-6 4h4',
    marca: 'M6 3h12v18l-6-4.5L6 21Z',
    pista: 'M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9Zm.5 3h5m-4 2h3',
    foco: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M9 12h6',
    buscar: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21',
    lista: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    voz: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v3',
    escuchar: 'M4 9v6h4l5 4V5L8 9ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
    escribir: 'M4 20l1-4L16.5 4.5l3 3L8 19ZM14 7l3 3',
    girar: 'M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5m5 5a9 9 0 0 1-15 6l-3-3m0 5v-5h5',
    deshacer: 'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3',
    listo: 'M5 12l5 5 9-10',
    medio: 'M5 12h14',
    no: 'M6 6l12 12M18 6 6 18',
    comision: 'M3 20h18M5 20v-7h14v7M8 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5.5 13c0-2 1-3.5 2.500-3.500S10.500 11 10.500 13M13.500 13c0-2 1-3.500 2.500-3.500s2.500 1.500 2.500 3.500',
    calendario: 'M4 6h16v15H4zM4 10.500h16M8 3v5M16 3v5',
    ronda: 'M4 7h3c5 0 5 10 10 10h3m-3-3 3 3-3 3M4 17h3c1.600 0 2.700-1 3.600-2.400M13.300 9.400C14.200 8 15.400 7 17 7h3m-3-3 3 3-3 3',
    abajo: 'M6 9l6 6 6-6',
    anterior: 'M15 5l-7 7 7 7',
    siguiente: 'M9 5l7 7-7 7'
  };
  GC.icono = (k, clase = '') => new Html(`<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${trazos[k]}"/></svg>`);

  // ---------- Textos ----------
  const uno = GC.uno = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  GC.minuscula = s => s[0].toLowerCase() + s.slice(1);
  GC.lista = new Intl.ListFormat('es');
  const cache = {};
  const fmt = (k, o) => cache[k] ||= new Intl.DateTimeFormat('es-CL', o);
  // Las claves de día se leen a mediodía, para que el horario de verano no las corra.
  const fecha = GC.fecha = d => d instanceof Date ? d : typeof d === 'string' ? new Date(d + 'T12:00:00') : new Date(d);
  GC.dia = window.GradoRepaso.day;
  GC.fechaCorta = d => fmt('c', { day: 'numeric', month: 'short' }).format(fecha(d));
  GC.fechaLarga = d => fmt('l', { weekday: 'long', day: 'numeric', month: 'long' }).format(fecha(d));
  GC.fechaCompleta = d => fmt('f', { day: 'numeric', month: 'long', year: 'numeric' }).format(fecha(d));
  GC.hora = d => fmt('h', { hour: '2-digit', minute: '2-digit' }).format(fecha(d));
  GC.mes = d => fmt('m', { month: 'long', year: 'numeric' }).format(fecha(d));
  GC.cuando = s => s <= GC.dia() ? 'hoy' : s === GC.dia(new Date(), 1) ? 'mañana' : 'el ' + GC.fechaCorta(s);
  GC.minutos = seg => seg < 60 ? 'menos de 1 minuto' : uno(Math.round(seg / 60), 'minuto', 'minutos');
  GC.reloj = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // Estimaciones de tiempo. Se declaran en pantalla como aproximadas.
  GC.costo = { ficha: 45, B: 180, M: 240, D: 300 };

  // ---------- Sucesos y acciones ----------
  const oyentes = {};
  GC.al = (k, f) => { (oyentes[k] ||= []).push(f); };
  GC.emitir = (k, d) => { for (const f of oyentes[k] || []) f(d); };
  // Un solo oyente: cada botón declara data-a="nombre" y cada vista registra la suya.
  const acciones = {};
  GC.accion = (k, f) => { if (acciones[k]) throw Error('Acción repetida: ' + k); acciones[k] = f; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled || !acciones[b.dataset.a]) return;
    acciones[b.dataset.a](b, e);
  });

  // ---------- Foco, voz de estado y avisos ----------
  GC.enfocar = (el, desplazar = false) => {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return;
    if (!el.matches('a[href],button,input,select,textarea,summary,[tabindex]')) el.tabIndex = -1;
    el.focus({ preventScroll: !desplazar });
  };
  let turno;
  GC.decir = t => {
    // Se vacía primero para que dos mensajes iguales seguidos se anuncien ambos.
    clearTimeout(turno);
    $('estado').textContent = '';
    turno = setTimeout(() => { $('estado').textContent = t; }, 40);
  };
  // Aviso con acciones. No quita el foco y cada tipo ocupa su lugar.
  GC.avisar = (t, acc = [], tipo = 'general') => {
    GC.cerrarAviso(tipo);
    const caja = document.createElement('div');
    caja.className = 'aviso';
    caja.dataset.tipo = tipo;
    GC.poner(caja, h`<p>${t}</p><button type="button" class="cerrar" aria-label="Cerrar aviso">${GC.icono('no')}</button>${acc.length ? h`<div class="fila">${acc.map(([n], i) => h`<button type="button" class="boton ${i ? 'suave' : ''}">${n}</button>`)}</div>` : ''}`);
    const quitar = () => { const tenia = caja.contains(document.activeElement); GC.cerrarAviso(tipo); if (tenia) GC.enfocar('#contenido'); };
    caja.querySelector('.cerrar').onclick = quitar;
    caja.querySelectorAll('.fila .boton').forEach((b, i) => { b.onclick = () => { quitar(); acc[i][1](); }; });
    // Con un diálogo abierto el aviso va dentro: detrás no se podría tocar ni se anunciaría.
    const d = document.querySelector('dialog[open]');
    // Se guarda la referencia: al cerrarse, el diálogo sale del documento antes de devolver los avisos.
    const avisos = $('avisos');
    if (d && avisos.parentNode !== d) { d.append(avisos); d.addEventListener('close', () => document.body.append(avisos), { once: true }); }
    avisos.append(caja);
  };
  GC.cerrarAviso = tipo => document.querySelector('#avisos [data-tipo="' + tipo + '"]')?.remove();

  // Diálogo nativo: atrapa el foco, cierra con Escape y devuelve el foco a quien lo abrió.
  GC.dialogo = ({ titulo, cuerpo, clase = '', alCerrar }) => {
    const d = document.createElement('dialog'), origen = document.activeElement;
    d.className = clase;
    d.setAttribute('aria-labelledby', 'dialogo-titulo');
    GC.poner(d, h`<div class="dialogo-cab"><h2 id="dialogo-titulo" tabindex="-1">${titulo}</h2><button type="button" class="cerrar" aria-label="Cerrar">${GC.icono('no')}</button></div>${cuerpo}`);
    document.body.append(d);
    d.querySelector('.cerrar').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      d.remove();
      alCerrar?.(d.returnValue);
      if (origen?.isConnected && (!document.activeElement || document.activeElement === document.body)) origen.focus({ preventScroll: true });
    });
    d.showModal();
    GC.enfocar(d.querySelector('h2'));
    return d;
  };
  GC.confirmar = (titulo, detalle, si, no = 'Cancelar') => new Promise(listo => {
    const d = GC.dialogo({ titulo, cuerpo: h`<p>${detalle}</p><div class="fila"><button type="button" class="boton" data-v="si">${si}</button><button type="button" class="boton suave" data-v="">${no}</button></div>`, alCerrar: v => listo(v === 'si') });
    d.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => d.close(b.dataset.v); });
  });

  // ---------- Movimiento ----------
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  GC.quieto = () => quieto.matches || document.documentElement.dataset.mov === 'reducido';
  GC.animar = (el, cuadros, op = {}) => el?.animate && !GC.quieto() ? el.animate(cuadros, { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)', ...op }) : null;
  GC.acercar = el => el?.scrollIntoView({ block: 'nearest', behavior: GC.quieto() ? 'instant' : 'smooth' });

  // Teclado virtual en iOS: el espacio que tapa se descuenta de las barras fijas.
  if (window.visualViewport) {
    const medir = () => {
      const tapa = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop);
      document.documentElement.style.setProperty('--teclado', visualViewport.scale > 1.05 || tapa < 80 ? '0px' : tapa + 'px');
    };
    visualViewport.addEventListener('resize', medir);
    visualViewport.addEventListener('scroll', medir);
  }

  // ---------- Piezas compartidas ----------
  GC.puntos = n => h`<span class="nivel" data-n="${n}"><i></i><i></i><i></i>${GC.nivel[n]}</span>`;
  GC.escena = cual => h`<div class="escena" aria-hidden="true"><img class="de-dia" src="gc/estados/${cual}.webp" width="960" height="439" alt="" loading="lazy" decoding="async"><img class="de-noche" src="gc/estados/${cual}-oscuro.webp" width="960" height="439" alt="" loading="lazy" decoding="async"></div>`;
  GC.barra = (partes, etiqueta) => h`<div class="avance" role="img" aria-label="${etiqueta}">${partes.map(([t, v]) => v > 0 ? h`<i data-t="${t}" style="width:${(v * 100).toFixed(2)}%"></i>` : '')}</div>`;
})();
