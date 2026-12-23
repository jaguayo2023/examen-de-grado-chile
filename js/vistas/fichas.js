/* Grado Chile · Flashcards · CC BY-NC 4.0
   Usa sin cambios la pauta de repaso de js/repaso.js. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E, A = GC.almacen;
  const { split, queue, schedule, review } = window.GradoRepaso;
  const NOTAS = ['Otra vez', 'Me costó', 'Bien', 'Fácil'];
  const ORDEN = { auto: 'Hoy y nuevas', due: 'Solo pendientes', fail: 'Falladas', fav: 'Favoritas', free: 'Repaso libre' };
  const prefs = { size: 10, subject: 'all', order: 'auto' };
  let R = null, girada = false, atras = null, mensaje = '', forzar = false;

  // Falladas: aquellas cuya última valoración fue «Otra vez» o «Me costó», o que marcaste sin dominar en la práctica.
  const fallada = o => { const r = E.fichas[o.id]; return r ? r.rating < 2 : E.progreso.g[o.id] < 2; };
  function fuente() {
    // Las pendientes y las favoritas se muestran todas: un filtro no debe esconder un repaso vencido.
    const base = ['due', 'fav'].includes(prefs.order) ? GC.preguntas : GC.alcance.lista();
    return base.filter(o => (prefs.subject === 'all' || o.m === prefs.subject) && (prefs.order !== 'fail' || fallada(o)) && (prefs.order !== 'fav' || E.favoritas.q.includes(o.id)));
  }
  const cola = () => queue(fuente(), E.fichas, ['fail', 'fav'].includes(prefs.order) ? 'free' : prefs.order, prefs.size);
  function nueva() {
    const l = cola();
    R = { queue: l, total: l.length, seen: new Map(), done: 0, marks: [], ini: Date.now(), dia: GC.dia() };
    atras = null; mensaje = '';
    recordar();
  }
  // Mismo formato de la versión 8. La ronda dura hasta terminar el día.
  function recordar() {
    E.ronda = R?.queue.length && R.seen.size ? { day: R.dia, queue: R.queue.map(o => o.id), total: R.total, done: R.done, marks: R.marks, seen: [...R.seen], prefs: { ...prefs }, stamp: '', ini: R.ini } : null;
    A.guardar('ronda');
  }
  function recuperar() {
    const r = E.ronda, nota = v => [0, 1, 2, 3].includes(v);
    if (!r || r.day !== GC.dia()) return false;
    const l = r.queue.map(id => GC.porId.get(id));
    if (!l.length || !l.every(Boolean) || !r.marks.every(nota) || !r.seen.every(s => Array.isArray(s) && GC.porId.has(s[0]) && nota(s[1])) || r.done !== r.marks.length || r.total !== r.done + l.length) return false;
    if ([5, 10, 20].includes(r.prefs?.size)) prefs.size = r.prefs.size;
    if (r.prefs?.order in ORDEN) prefs.order = r.prefs.order;
    if (GC.materias.has(r.prefs?.subject)) prefs.subject = r.prefs.subject;
    R = { queue: l, total: r.total, seen: new Map(r.seen), done: r.done, marks: r.marks, ini: Number.isFinite(r.ini) ? r.ini : null, dia: r.day };
    return true;
  }
  GC.fichas = {
    iniciar(p = {}) {
      Object.assign(prefs, p);
      nueva();
      if (location.hash === '#flashcards') { pintar(); GC.entrar(); } else { forzar = true; location.hash = '#flashcards'; }
    }
  };

  const cuando = r => r.due === GC.dia() ? 'Hoy' : r.due === GC.dia(new Date(), 1) ? 'Mañana' : GC.fechaCorta(r.due);
  function valoraciones(o) {
    return NOTAS.map((t, i) => h`<button type="button" data-a="valorar" data-n="${i}" ${GC.pref.atajos ? h`aria-keyshortcuts="${i + 1}"` : ''}><b>${t}</b><small>${i ? cuando(schedule(E.fichas[o.id], i)) : R.seen.has(o.id) ? 'Otra ronda, hoy' : 'En esta ronda'}</small></button>`);
  }
  const opciones = () => h`<form class="fichas-filtros" data-form="fichas"><label class="campo"><span>Repasar</span><select name="f-order">${Object.entries(ORDEN).map(([k, t]) => h`<option value="${k}" ${prefs.order === k ? GC.crudo('selected') : ''}>${t}</option>`)}</select></label>
<label class="campo"><span>Materia</span><select name="f-subject"><option value="all">Todas</option>${[...GC.materias.values()].map(m => h`<option value="${m.id}" ${prefs.subject === m.id ? GC.crudo('selected') : ''}>${m.corto}</option>`)}</select></label>
<label class="campo"><span>Fichas</span><select name="f-size">${[5, 10, 20].map(n => h`<option ${prefs.size === n ? GC.crudo('selected') : ''}>${n}</option>`)}</select></label></form>`;

  function pintar(recien = false) {
    const host = $('vista'), o = R.queue[0];
    girada = false;
    GC.callar();
    if (!o) { cierre(host); return; }
    const due = split(GC.preguntas, E.fichas).due.length, tag = R.seen.has(o.id) ? 'Segundo intento' : !E.fichas[o.id] ? 'Ficha nueva' : E.fichas[o.id].due <= GC.dia() ? 'Le toca hoy' : 'Adelantada';
    GC.poner(host, h`<div class="ancho pagina fichas" data-m="${o.m}">
<div class="fichas-cab"><h1>Flashcards</h1><p class="menor" id="fichas-pend">${due ? uno(due, 'pendiente', 'pendientes') + ' para hoy' : 'Sin pendientes para hoy'}</p></div>
${opciones()}
<div class="ronda-avance"><p><b>${R.done}</b> de ${R.total} listas</p><div class="pasos" aria-hidden="true">${Array.from({ length: R.total }, (_, i) => h`<i data-n="${R.marks[i] ?? ''}" class="${i === R.done ? 'aqui' : ''} ${recien && i === R.done - 1 ? 'recien' : ''}"></i>`)}</div><button type="button" class="boton suave chico" data-a="deshacer" ${GC.pref.atajos ? GC.crudo('aria-keyshortcuts="Z"') : ''} ${atras ? '' : GC.crudo('disabled')}>${GC.icono('deshacer')}Deshacer</button></div>
<div class="mazo" data-quedan="${Math.min(2, R.queue.length - 1)}"><div class="ficha">
<article class="cara frente tapa"><div class="cara-cab"><span class="emblema">${GC.materias.get(o.m).name}</span>${GC.puntos(o.q.n)}</div>
<div class="cara-cuerpo"><p class="cara-tema">${o.ced.t}</p><h2 id="ficha-q" tabindex="-1">${o.q.q}</h2><p class="pista" id="ficha-pista" hidden><b>Pista</b> ${o.q.h}</p></div>
<div class="cara-pie"><button type="button" class="enlace" data-a="ficha-pista" aria-expanded="false" aria-controls="ficha-pista">${GC.icono('pista')}<span>Pista</span></button><button type="button" class="boton claro" data-a="girar" ${GC.pref.atajos ? GC.crudo('aria-keyshortcuts="Space"') : ''}>${GC.icono('girar')}Ver respuesta</button></div></article>
<article class="cara dorso" inert><div class="cara-cab"><span class="emblema">En corto</span><button type="button" class="enlace" data-a="girar">${GC.icono('girar')}Pregunta</button></div>
<div class="cara-cuerpo"><h2 id="ficha-r" tabindex="-1">${o.q.r}</h2><p class="normas">${o.q.art}</p></div></article>
</div></div>
<div class="valorar" hidden><p id="valorar-t">¿Cuánto recordaste?</p><div class="valores" role="group" aria-labelledby="valorar-t">${valoraciones(o)}</div></div>
<div class="fila ficha-acc"><span class="menor">${tag}</span>${GC.botonFavorita('q', o.id, 'esta ficha')}${o.i ? h`<button type="button" class="enlace" data-a="ficha-contexto" aria-haspopup="dialog">Ver contexto</button>` : ''}<span id="ficha-extra" hidden><button type="button" class="enlace" data-a="ficha-larga" aria-expanded="false" aria-controls="ficha-completa">Respuesta completa</button>${GC.escuchar('ficha-completa')}</span></div>
<div id="ficha-completa" class="modelo" tabindex="-1" hidden><p class="cuerpo">${o.q.a}</p><p class="normas"><span>Normas</span> ${o.q.art}</p></div>
<p class="menor guia-ficha">${mensaje ? h`<span class="mensaje">${mensaje}</span> ` : ''}Piensa tu respuesta y toca la ficha para girarla.${GC.pref.atajos ? h`<span class="teclas"> Teclas: espacio gira, 1 a 4 valoran, Z deshace.</span>` : ''}</p></div>`);
  }
  function girar() {
    if (!R?.queue.length) return;
    girada = !girada;
    const f = document.querySelector('.ficha'), fr = f.querySelector('.frente'), d = f.querySelector('.dorso');
    f.classList.toggle('girada', girada);
    const [ve, no] = girada ? [d, fr] : [fr, d];
    ve.inert = false; no.inert = true;
    document.querySelector('.valorar').hidden = !girada;
    $('ficha-extra').hidden = !girada;
    document.querySelector('.guia-ficha').hidden = girada;
    if (!girada) { $('ficha-completa').hidden = true; document.querySelector('[data-a=ficha-larga]').setAttribute('aria-expanded', 'false'); }
    GC.enfocar(ve.querySelector('h2'));
    if (girada) { const v = document.querySelector('.valorar'), m = document.querySelector('.mazo').getBoundingClientRect(); GC.animar(v, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]); if (m.bottom > v.getBoundingClientRect().top + 4 && m.top > 0) scrollBy({ top: Math.min(m.top - 8, m.bottom - v.getBoundingClientRect().top + 8), behavior: GC.quieto() ? 'instant' : 'smooth' }); }
  }
  function valorar(n) {
    if (!girada || !R.queue.length) return;
    const o = R.queue[0], antes = { queue: R.queue.slice(), seen: new Map(R.seen), done: R.done, marks: R.marks.slice() };
    review(R, n);
    if (R.done > antes.done) R.marks.push(n);
    atras = { o, antes, ficha: A.valorarFicha(o.id, n) };
    mensaje = n ? 'La anterior vuelve ' + GC.cuando(E.fichas[o.id].due) + '.' : R.done > antes.done ? 'La anterior queda pendiente para otra ronda de hoy.' : 'La anterior vuelve en esta ronda.';
    recordar();
    pintar(R.done > antes.done);
    GC.enfocar('#ficha-q, .cierre h1');
    GC.decir(mensaje);
    if (R.queue.length) { GC.animar(document.querySelector('.mazo'), [{ opacity: .35, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 240 }); if (document.querySelector('.ronda-avance').getBoundingClientRect().top < 0) document.querySelector('.ronda-avance').scrollIntoView({ block: 'start' }); } else scrollTo(0, 0);
  }
  function deshacer() {
    if (!atras) return;
    const { o, antes, ficha } = atras;
    Object.assign(R, antes);
    A.deshacerFicha(o.id, ficha);
    atras = null; mensaje = '';
    recordar();
    pintar();
    girar();
    GC.decir('Valoración deshecha. Elige de nuevo.');
  }
  function cierre(host) {
    const vacia = !R.total, notas = [...R.seen.values()], bien = notas.filter(n => n > 1).length;
    const due = GC.pendientes().length, prox = Object.values(E.fichas).map(r => r.due).filter(d => d > GC.dia()).sort()[0];
    if (vacia) {
      const porque = { due: 'No tienes flashcards pendientes para hoy.', fail: 'No tienes fichas falladas con esta selección.', fav: 'Aún no guardas preguntas favoritas. Usa «Guardar» en una ficha o en la Biblioteca.' }[prefs.order] || 'No hay fichas con esta selección. Revisa qué entra en tu práctica.';
      GC.poner(host, h`<div class="ancho pagina fichas"><div class="fichas-cab"><h1>Flashcards</h1></div>${opciones()}<div class="vacio"><p>${porque}${prox && prefs.order === 'due' ? ' Las próximas vuelven ' + GC.cuando(prox) + '.' : ''}</p><button type="button" class="boton" data-a="fichas-nuevas">Repasar fichas nuevas</button> <a class="enlace" href="#ajustes">Cambiar qué entra</a></div></div>`);
      return;
    }
    const seg = R.ini ? Math.round((Date.now() - R.ini) / 1000) : 0;
    GC.poner(host, h`<div class="ancho pagina cierre">${GC.escena('ronda-terminada')}<h1 tabindex="-1">${due ? 'Buena ronda.' : 'Por hoy, está bien.'}</h1>
<p class="entrada">${uno(notas.length, 'ficha estudiada', 'fichas estudiadas')}${seg ? ' en ' + GC.minutos(seg) : ''}.</p>
<dl class="cuentas"><div><dt>Recordadas</dt><dd>${bien}</dd></div><div><dt>Por reforzar</dt><dd>${notas.length - bien}</dd></div><div><dt>Próximo repaso</dt><dd class="texto">${due ? 'Hoy' : prox ? GC.fechaCorta(prox) : 'Sin fecha'}</dd></div></dl>
<p>${due ? 'Todavía te ' + (due === 1 ? 'queda 1 pendiente' : 'quedan ' + due + ' pendientes') + ' para hoy. Puedes seguir ahora o más tarde.' : 'No te quedan pendientes. Descansar también es parte del estudio.'}${E.progreso.on ? '' : ' El guardado está apagado, así que estas fechas se perderán al cerrar la página.'}</p>
<div class="fila centro"><a class="boton ${due ? 'suave' : ''}" href="#inicio">Terminar</a><button type="button" class="boton ${due ? '' : 'suave'}" data-a="fichas-otra">${due ? 'Seguir con las pendientes' : 'Otra ronda'}</button></div>
<div class="cierre-mas"><p id="cambiar-t">Cambiar de materia</p><div class="fila centro" role="group" aria-labelledby="cambiar-t">${[...GC.materias.values()].map(m => h`<button type="button" class="boton suave chico" data-a="fichas-materia" data-id="${m.id}">${m.corto}</button>`)}</div>
${atras ? h`<button type="button" class="enlace" data-a="deshacer">${GC.icono('deshacer')}Deshacer la última valoración</button>` : ''}</div></div>`);
  }
  accion('girar', girar);
  accion('valorar', b => valorar(+b.dataset.n));
  accion('deshacer', deshacer);
  accion('ficha-pista', b => { const p = $('ficha-pista'), si = p.hidden; p.hidden = !si; b.setAttribute('aria-expanded', String(si)); b.querySelector('span').textContent = si ? 'Ocultar pista' : 'Pista'; });
  accion('ficha-larga', b => { const c = $('ficha-completa'), si = c.hidden; c.hidden = !si; b.setAttribute('aria-expanded', String(si)); if (si) { GC.enfocar(c); GC.acercar(c); } });
  accion('ficha-contexto', () => { const o = R.queue[0]; GC.dialogo({ titulo: 'Contexto de la cédula', cuerpo: h`<p>Estas preguntas vienen antes de tu ficha en «${o.ced.t}».</p><ol class="contexto">${o.ced.preguntas.slice(0, o.i).map(x => h`<li>${x.q.q}</li>`)}</ol>` }); });
  accion('fichas-otra', () => { const d = GC.pendientes().length; GC.fichas.iniciar(d ? { order: 'due', subject: 'all' } : { order: split(fuente(), E.fichas).unseen.length && prefs.order !== 'due' ? prefs.order : 'auto' }); });
  accion('fichas-materia', b => GC.fichas.iniciar({ subject: b.dataset.id, order: 'auto' }));
  document.addEventListener('change', e => {
    const k = /^f-(order|subject|size)$/.exec(e.target.name || '');
    if (!k) return;
    prefs[k[1]] = k[1] === 'size' ? +e.target.value : e.target.value;
    nueva(); pintar();
    GC.enfocar(`[name="${e.target.name}"]`);
    GC.decir(R.total ? 'Ronda nueva de ' + uno(R.total, 'ficha', 'fichas') + '.' : 'No hay fichas con esta selección.');
  });
  // Tocar la ficha la gira, salvo que se esté usando un control, seleccionando texto o deslizando.
  let deslizo = false;
  document.addEventListener('click', e => { if (e.target.closest('.cara') && !e.target.closest('button,a') && !deslizo && !getSelection()?.toString()) girar(); });
  document.addEventListener('keydown', e => {
    if (!GC.pref.atajos || GC.ruta?.vista !== 'flashcards' || !R || document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.target.closest('input,select,textarea')) return;
    if (e.key.toLowerCase() === 'z' && atras) { e.preventDefault(); deshacer(); }
    else if (e.code === 'Space' && R.queue.length && !e.target.closest('a,button,summary')) { e.preventDefault(); girar(); }
    else if (girada && /^[1-4]$/.test(e.key)) { e.preventDefault(); valorar(+e.key - 1); }
  });
  /* Deslizar con el dedo el dorso: izquierda, «Otra vez»; derecha, «Bien». Ignora los bordes de la
     pantalla (gesto de volver) y los movimientos verticales. Los botones hacen lo mismo. */
  let g = null;
  document.addEventListener('pointerdown', e => { const c = e.target.closest('.dorso'); if (e.pointerType === 'mouse' || !e.isPrimary || !girada || !c || e.target.closest('button,a') || e.clientX < 24 || e.clientX > innerWidth - 24) return; g = { c, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, dx: 0 }; });
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 16 || Math.abs(dx) < Math.abs(dy) * 1.8) return; g.on = true; g.c.setPointerCapture(e.pointerId); }
    g.dx = dx;
    // El dorso está girado: su eje horizontal va al revés que la pantalla.
    g.c.style.translate = -dx + 'px 0';
    g.c.dataset.sello = dx > 0 ? 'Bien' : 'Otra vez';
  });
  const suelta = (e, no) => {
    if (!g || e.pointerId !== g.id) return;
    const { c, on, dx } = g; g = null;
    if (!on) return;
    deslizo = true; setTimeout(() => { deslizo = false; }, 60);
    c.style.translate = ''; delete c.dataset.sello;
    if (!no && Math.abs(dx) >= Math.min(120, innerWidth * .3)) valorar(dx > 0 ? 2 : 0);
  };
  document.addEventListener('pointerup', e => suelta(e, false));
  document.addEventListener('pointercancel', e => suelta(e, true));

  GC.al('datos', () => { R = null; });
  GC.vistas.flashcards = {
    titulo: 'Flashcards',
    dibujar() {
      if (!forzar && (!R || R.dia !== GC.dia() || !R.queue.length) && !recuperar()) nueva();
      forzar = false;
      pintar();
    },
    alEntrar: () => { if (!$('ficha-q')) return false; GC.enfocar('#ficha-q'); return true; }
  };
})();
