/* Grado Chile · Practicar · CC BY-NC 4.0
   Elección de modalidad, práctica por cédula, ronda mixta y modo concentración.
   Tres cosas se muestran separadas: coincidencia de conceptos, respuesta modelo y autoevaluación. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E, A = GC.almacen;
  const cercania = window.GradoCercania;

  // ---------- Estado de cada pregunta en esta visita ----------
  const R = new Map(), kBorrador = 'grado-chile-borradores-v1';
  let borradores = {};
  try { borradores = JSON.parse(sessionStorage.getItem(kBorrador))?.textos || {}; } catch {}
  const de = id => { if (!R.has(id)) R.set(id, { texto: borradores[id] || '', recuperado: !!borradores[id], pista: false, abierta: false, ev: null, dichos: new Set(), audio: null, revision: null }); return R.get(id); };
  function anotar(id, texto) {
    if (texto.trim()) borradores[id] = texto; else delete borradores[id];
    try { sessionStorage.setItem(kBorrador, JSON.stringify({ textos: borradores, ultimo: id })); } catch {}
  }
  const limpiar = id => { soltar(R.get(id)); R.delete(id); anotar(id, ''); };
  let S = null; // { tipo: 'cedula' | 'ronda', o, lista, ced }

  // ---------- Piezas ----------
  const NOTAS = [['no', 'No la sabía'], ['medio', 'A medias'], ['listo', 'La sabía']];
  GC.pasos = (lista, actual, enlaces = false) => {
    const i = lista.indexOf(actual), dice = o => { const g = E.progreso.g[o.id]; return g === undefined ? 'sin responder' : NOTAS[g][1].toLowerCase(); };
    return enlaces ? h`<ol class="pasos">${lista.map((o, j) => h`<li><a href="${GC.rutaPregunta(o)}" data-g="${E.progreso.g[o.id] ?? ''}" ${j === i ? GC.crudo('aria-current="step"') : ''}><span class="solo-voz">Pregunta ${o.i + 1}, ${dice(o)}</span></a></li>`)}</ol>`
      : h`<div class="pasos" role="img" aria-label="${lista.filter(o => E.progreso.g[o.id] !== undefined).length} de ${lista.length} respondidas">${lista.map((o, j) => h`<i data-g="${E.progreso.g[o.id] ?? ''}" ${j === i ? GC.crudo('class="aqui"') : ''}></i>`)}</div>`;
  };
  const autoevaluar = (id, tipo) => { const g = A.tocada(id) ? E.progreso.g[id] : undefined, antes = !A.tocada(id) && E.progreso.g[id] !== undefined;
    return h`<fieldset class="autoevaluar" data-auto="${id}"><legend>¿Cómo te fue?</legend><p class="menor">${antes ? 'La última vez marcaste «' + NOTAS[E.progreso.g[id]][1] + '». ' : ''}Tu propia evaluación define qué repasas después.</p><div class="notas">${NOTAS.map(([k, t], v) => h`<button type="button" data-a="marcar" data-g="${v}" data-id="${id}" data-tipo="${tipo}" aria-pressed="${g === v}">${GC.icono(k)}${t}</button>`)}</div></fieldset>`; };
  GC.autoevaluar = autoevaluar;
  const modelo = (o, titulo = 'Respuesta modelo') => h`<div class="modelo"><div class="modelo-cab"><h3 id="mod-${o.id}" tabindex="-1">${titulo}</h3>${GC.escuchar('txt-' + o.id)}</div><div id="txt-${o.id}"><p class="clave">${o.q.r}</p><p class="cuerpo">${o.q.a}</p></div><p class="normas" id="normas-${o.id}"><span>Normas</span> ${o.q.art}</p></div>`;
  GC.modelo = modelo;
  function coincidencia(o, u) {
    const e = u.ev, l = (t, a, k) => a.length ? h`<div><h4>${t}</h4><ul class="conceptos" data-k="${k}">${a.map(x => h`<li>${GC.icono(k)}${x}</li>`)}</ul></div>` : '';
    return h`<section class="coincidencia" aria-labelledby="co-${o.id}"><h3 id="co-${o.id}" tabindex="-1">Coincidencia de conceptos: ${e.score} %</h3>
${GC.barra([['listo', e.score / 100]], e.score + ' por ciento')}
<p class="menor">Compara tus palabras con los conceptos y artículos del modelo. No evalúa tu razonamiento jurídico: eso lo decides tú al comparar.</p>
<div class="conceptos-dos">${l('Nombraste', [...e.hit, ...e.arts.hit.map(n => 'art. ' + n)], 'listo')}${l('Negaste', e.niega, 'no')}${l('No aparecen', [...e.miss.filter(x => !e.niega.includes(x)), ...e.arts.miss.map(n => 'art. ' + n)], 'no')}</div>
${e.niega.length ? h`<p>El modelo afirma lo que aparece en «Negaste». Si no era tu intención, revisa cómo lo dijiste.</p>` : ''}
${e.tips.some(t => t.startsWith('Tu respuesta es muy breve')) ? h`<p>Tu respuesta es muy breve para lo que se pregunta. Desarrolla la definición, los requisitos o los efectos.</p>` : ''}
${revision(o, u)}</section>`;
  }
  function revision(o, u) {
    const s = GC.servicios.obtener('retroalimentacion'), r = u.revision;
    if (!s && !r?.datos) return '';
    if (!r) return h`<div class="revision"><button type="button" class="boton suave" data-a="revisar">Pedir una revisión a ${s.nombre}</button><p class="menor">${s.aviso}</p></div>`;
    if (r.espera) return h`<div class="revision"><p role="status">${s.nombre} está leyendo tu respuesta…</p><button type="button" class="enlace" data-a="revisar-no">Detener</button></div>`;
    if (r.error) return h`<div class="revision"><p class="error" role="alert">${r.error}</p><button type="button" class="boton suave" data-a="revisar">Intentar de nuevo</button></div>`;
    const d = r.datos, l = (t, a) => Array.isArray(a) && a.length ? h`<h4>${t}</h4><ul>${a.slice(0, 5).map(x => h`<li>${x}</li>`)}</ul>` : '';
    return h`<div class="revision">${l('Lo que hiciste bien', d.bien)}${l('Lo que faltó', d.falta)}${l('Errores o imprecisiones', d.errores)}${d.consejo ? h`<h4>Cómo mejorar</h4><p>${d.consejo}</p>` : ''}${d.mejorada ? h`<h4>Cómo podrías decirlo</h4><p>${d.mejorada}</p>` : ''}<p class="menor">Texto generado por inteligencia artificial: puede equivocarse. Contrástalo con el modelo y con la ley vigente.</p></div>`;
  }
  accion('revisar', async () => {
    const { o } = S, u = de(o.id), s = GC.servicios.obtener('retroalimentacion'), ctl = new AbortController();
    u.revision = { espera: true, ctl }; pintarCuerpo();
    try { u.revision = { datos: await s.pedir(o, u.texto, ctl.signal) }; }
    catch (e) { u.revision = e?.code === 'cancelled' || ctl.signal.aborted ? null : { error: s.explicar(e?.code) }; if (s.definitivo(e?.code)) { u.revision = null; GC.servicios.quitar('retroalimentacion'); } }
    if (S?.o === o && $('cuerpo')) pintarCuerpo();
  });
  accion('revisar-no', () => de(S.o.id).revision?.ctl?.abort());

  // ---------- Grabación local ----------
  // El audio vive en la memoria de la página: no se guarda ni se envía.
  let grab = null;
  const soltar = u => { if (u?.audio) { URL.revokeObjectURL(u.audio); u.audio = null; } };
  function parar() { if (grab) { clearInterval(grab.tic); try { grab.rec?.state === 'recording' && grab.rec.stop(); } catch {} grab.pista?.getTracks().forEach(t => t.stop()); grab = null; } }
  accion('hablar', async b => {
    if (grab) { const seg = Math.round((Date.now() - grab.ini) / 1000); de(S.o.id).hablado = seg; parar(); setTimeout(() => { pintarCuerpo(); GC.enfocar('[data-a=ver]'); GC.decir('Hablaste ' + uno(seg, 'segundo', 'segundos') + '.'); }, 60); return; }
    const quiere = $('grabar')?.checked, u = de(S.o.id);
    const g = { ini: Date.now() };
    if (quiere) {
      try {
        g.pista = await navigator.mediaDevices.getUserMedia({ audio: true });
        g.rec = new MediaRecorder(g.pista);
        const trozos = [];
        g.rec.ondataavailable = e => trozos.push(e.data);
        g.rec.onstop = () => { soltar(u); u.audio = URL.createObjectURL(new Blob(trozos, { type: g.rec.mimeType })); if (S?.o.id === b.dataset.id && $('cuerpo')) { pintarCuerpo(); } };
        g.rec.start();
        g.ini = Date.now();
      } catch { g.rec = null; GC.avisar('No pudimos usar el micrófono. Puedes responder igual en voz alta: el cronómetro ya está corriendo.', [], 'voz'); }
    }
    grab = g;
    pintarCuerpo();
    GC.enfocar('[data-a=hablar]');
    g.tic = setInterval(() => { const t = $('hablando'); if (t) t.textContent = GC.reloj(Date.now() - g.ini); }, 500);
  });

  // ---------- Cuerpo de la pregunta ----------
  const MODOS = [['escribir', 'Escribir', 'escribir'], ['oral', 'Oral', 'voz'], ['leer', 'Leer', 'practicar']];
  function cuerpo() {
    const { o } = S, u = de(o.id), modo = GC.pref.modo, vista = modo === 'leer' || u.abierta;
    const pista = u.pista ? h`<p class="pista" id="pista" tabindex="-1"><b>Pista</b> ${o.q.h}</p>` : '';
    const bPista = u.pista || vista ? '' : h`<button type="button" class="boton suave" data-a="pista">${GC.icono('pista')}Pista</button>`;
    let r;
    if (modo === 'escribir') r = h`<div class="escribir"><label for="respuesta">Tu respuesta</label><textarea id="respuesta" rows="6" placeholder="Concepto, requisitos o efectos, y la norma…" aria-describedby="falta-texto">${u.texto}</textarea>${u.recuperado ? h`<p class="menor">Recuperamos lo que habías escrito.</p>` : ''}<p id="falta-texto" class="error" role="alert"></p></div>
${pista}<div class="acciones">${bPista}${GC.servicios.obtener('dictado') ? h`<button type="button" class="boton suave" data-a="dictar" aria-pressed="false">${GC.icono('voz')}<span>Dictar</span></button>` : ''}<button type="button" class="boton ${u.ev ? 'suave' : ''}" data-a="comparar">${u.ev ? 'Comparar de nuevo' : h`<span>Comparar<span class="solo-ancho"> con el modelo</span></span>`}</button>${u.abierta ? '' : h`<button type="button" class="enlace" data-a="ver">Ver respuesta</button>`}</div>`;
    else if (modo === 'oral') r = h`<div class="oral" data-activo="${!!grab}">${grab ? h`<p class="hablando"><span id="hablando" role="timer">${GC.reloj(Date.now() - grab.ini)}</span>${grab.rec ? 'Grabando en este dispositivo' : 'Responde como ante la comisión'}</p>`
      : h`<p>${u.hablado ? 'Hablaste ' + uno(u.hablado, 'segundo', 'segundos') + '. Puedes repetir o ver el modelo.' : 'Responde en voz alta: concepto, requisitos o efectos, y la norma. Después compara con el modelo.'}</p>${window.MediaRecorder && navigator.mediaDevices ? h`<label class="casilla"><input type="checkbox" id="grabar"><span>Grabarme para escucharme después<span class="menor">El audio queda en la memoria de esta página y se borra al cerrarla. No se envía a nadie.</span></span></label>` : ''}`}
${u.audio && !grab ? h`<audio controls src="${u.audio}" aria-label="Tu respuesta grabada"></audio>` : ''}</div>
${pista}<div class="acciones">${bPista}<button type="button" class="boton ${u.hablado && !grab ? 'suave' : ''}" data-a="hablar" data-id="${o.id}">${GC.icono('voz')}${grab ? 'Terminé de responder' : u.hablado ? 'Responder otra vez' : 'Empezar a responder'}</button>${u.abierta || grab ? '' : h`<button type="button" class="${u.hablado ? 'boton' : 'enlace'}" data-a="ver">Ver respuesta modelo</button>`}</div>`;
    else r = h`<p class="menor">Leer no cambia tu dominio ni tus fechas de repaso.</p>`;
    const dichos = vista && modo === 'oral' ? h`<fieldset class="dichos"><legend>¿Qué alcanzaste a decir?</legend><p class="menor">Una ayuda para compararte. No pone nota ni se guarda.</p><div class="conceptos-marcar">${cercania.evaluar(o, '').miss.map((c, i) => h`<label><input type="checkbox" name="dicho" value="${i}" ${u.dichos.has(i) ? GC.crudo('checked') : ''}><span>${c}</span></label>`)}</div></fieldset>` : '';
    return h`${r}${u.ev && modo === 'escribir' ? coincidencia(o, u) : ''}${vista ? modelo(o) : ''}${dichos}${vista && modo !== 'leer' ? autoevaluar(o.id, S.tipo === 'ronda' ? 'r' : 'c') : ''}${pie()}`;
  }
  function pie() {
    const { o, lista } = S, i = lista.indexOf(o), sig = lista[i + 1], ant = lista[i - 1], marcada = A.tocada(o.id) || GC.pref.modo === 'leer';
    const ced = S.tipo === 'cedula';
    return h`<nav class="avanzar" aria-label="Avanzar en la práctica">${ant ? h`<button type="button" class="enlace" data-a="ir" data-i="${i - 1}">${GC.icono('anterior')}Anterior</button>` : h`<span></span>`}
<button type="button" class="boton ${marcada ? '' : 'suave'}" data-a="ir" data-i="${i + 1}">${sig ? (marcada ? (ced ? 'Siguiente repregunta' : 'Siguiente pregunta') : 'Saltar') : ced ? 'Terminar cédula' : 'Terminar ronda'}${GC.icono('siguiente')}</button></nav>`;
  }
  function pintarCuerpo() { GC.callar(); GC.poner($('cuerpo'), cuerpo()); }

  // ---------- Pantalla de estudio ----------
  function estudio(host) {
    const { o, lista, tipo } = S, i = lista.indexOf(o), m = GC.materias.get(o.m);
    parar(); GC.callar();
    const ced = tipo === 'cedula';
    if (ced) { E.sesion = { c: o.ced.id, i: o.i }; A.guardar('sesion'); }
    GC.poner(host, h`<div class="ancho estudio ${ced ? 'con-indice' : ''}" data-indice="${GC.pref.indice ? 'si' : 'no'}">
${ced ? GC.indiceLateral('practica', o.ced.id) : ''}
<div class="hoja" data-m="${o.m}">
<header class="lomo tapa"><div><h1 class="emblema">${ced ? o.ced.t : S.nombre}</h1><p>${ced ? m.name + ', ' + GC.minuscula(o.ced.area.name) : o.ced.t}</p></div><p class="lomo-n">Pregunta ${i + 1} de ${lista.length}</p>${ced ? GC.pasos(lista, o, true) : h`<div class="pasos" aria-hidden="true">${lista.map((x, j) => h`<i data-g="${S.hechas[x.id] ?? ''}" ${j === i ? GC.crudo('class="aqui"') : ''}></i>`)}</div>`}</header>
<div class="utiles-hoja"><div class="segmento" role="radiogroup" aria-label="Cómo quieres responder">${MODOS.map(([k, t, ic]) => h`<label><input type="radio" name="modo-practica" value="${k}" ${GC.pref.modo === k ? GC.crudo('checked') : ''}><span>${GC.icono(ic)}${t}</span></label>`)}</div>
<div class="utiles-der">${GC.botonFavorita('q', o.id, 'esta pregunta')}<button type="button" class="concentra" data-a="enfoque" aria-pressed="${GC.pref.enfoque}">${GC.icono('foco')}<span>${GC.pref.enfoque ? 'Salir de concentración' : 'Concentración'}</span><span class="enfoque-reloj" data-reloj-copia></span></button></div></div>
<div class="pregunta"><p class="pregunta-meta">${GC.puntos(o.q.n)}${ced ? h`<span>${o.i ? 'Repregunta' : 'Pregunta base'}</span>` : ''}${S.filtro ? h`<span>${S.filtro} <button type="button" class="enlace" data-a="abrir-alcance">Ver todas</button></span>` : ''}</p><h2 id="pregunta" tabindex="-1">${o.q.q}</h2></div>
<div id="cuerpo"></div></div></div>`);
    pintarCuerpo();
    pintarEnfoque();
    GC.emitir('reloj');
  }
  accion('ir', b => {
    const o = S.lista[+b.dataset.i];
    if (S.tipo === 'cedula') location.hash = o ? GC.rutaPregunta(o) : '#practica/' + S.ced.id + '/fin';
    else {
      E.mixta = o ? { ids: S.lista.map(x => x.id), i: +b.dataset.i, hechas: S.hechas, nombre: S.nombre } : null;
      A.guardar('mixta');
      if (!o) { S.fin = true; }
      S.o = o || S.o;
      dibujarRonda($('vista'));
      GC.entrar();
    }
  });
  document.addEventListener('input', e => { if (e.target.id === 'respuesta') { const u = de(S.o.id); u.texto = e.target.value; u.recuperado = false; anotar(S.o.id, u.texto); if (u.texto.trim() && $('falta-texto').textContent) { $('falta-texto').textContent = ''; e.target.removeAttribute('aria-invalid'); } } });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'modo-practica') { parar(); GC.preferir('modo', t.value); pintarCuerpo(); GC.decir({ escribir: 'Escribe tu respuesta.', oral: 'Responde en voz alta.', leer: 'Respuesta modelo a la vista.' }[t.value]); }
    if (t.name === 'dicho') { const d = de(S.o.id).dichos; if (t.checked) d.add(+t.value); else d.delete(+t.value); }
  });
  accion('pista', () => { de(S.o.id).pista = true; pintarCuerpo(); GC.enfocar('#pista'); GC.animar($('pista'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }]); });
  accion('ver', () => { de(S.o.id).abierta = true; pintarCuerpo(); mostrar('#mod-' + S.o.id); });
  accion('comparar', () => {
    const { o } = S, u = de(o.id), t = $('respuesta');
    if (!u.texto.trim()) { $('falta-texto').textContent = 'Escribe tu respuesta antes de comparar. Si no la sabes, pide una pista o mira la respuesta.'; t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
    u.ev = cercania.evaluar(o, u.texto); u.abierta = true; u.revision = null;
    E.progreso.s[o.id] = u.ev.score; A.guardar('progreso');
    pintarCuerpo();
    mostrar('#co-' + o.id);
  });
  accion('dictar', () => GC.servicios.obtener('dictado')?.alternar($('respuesta')));
  function mostrar(sel) { const el = document.querySelector(sel); GC.enfocar(el); el.scrollIntoView({ block: 'start', behavior: GC.quieto() ? 'instant' : 'smooth' }); GC.animar(el.closest('.modelo, .coincidencia') || el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); }
  accion('marcar', b => {
    const { id, tipo } = b.dataset, v = +b.dataset.g, quita = b.getAttribute('aria-pressed') === 'true';
    if (quita) A.desmarcar(id); else A.marcar(id, v, tipo);
    b.closest('.notas').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(!quita && x === b)));
    if (tipo === 's') { GC.emitir('simulacro-marca'); return; }
    if (S.tipo === 'ronda') { if (quita) delete S.hechas[id]; else S.hechas[id] = v; if (E.mixta) { E.mixta.hechas = S.hechas; A.guardar('mixta'); } }
    const p = document.querySelector('.lomo [aria-current=step], .lomo .aqui');
    if (p) p.dataset.g = quita ? '' : v;
    const nav = document.querySelector('.avanzar');
    nav.outerHTML = pie().toString();
    GC.decir(quita ? 'Marca quitada.' : 'Marcada: ' + NOTAS[v][1] + '.');
  });

  // ---------- Concentración ----------
  function pintarEnfoque() {
    const si = GC.pref.enfoque && !!document.querySelector('.estudio .hoja .pregunta');
    document.body.classList.toggle('enfocada', si);
    const b = document.querySelector('.concentra');
    if (b) { b.setAttribute('aria-pressed', String(si)); b.querySelector('span').textContent = si ? 'Salir de concentración' : 'Concentración'; }
  }
  const enfoque = si => { GC.preferir('enfoque', si); pintarEnfoque(); window.scrollTo(0, 0); GC.animar(document.querySelector('.hoja'), [{ opacity: .2 }, { opacity: 1 }]); GC.decir(si ? 'Modo concentración. Escape para salir.' : 'Saliste del modo concentración.'); };
  accion('enfoque', () => enfoque(!GC.pref.enfoque));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('enfocada') && !document.querySelector('dialog[open]')) enfoque(false); });

  // ---------- Cierres ----------
  function balance(lista, g) {
    const n = v => lista.filter(o => g(o) === v).length;
    return h`<dl class="cuentas"><div><dt>La sabía</dt><dd>${n(2)}</dd></div><div><dt>A medias</dt><dd>${n(1)}</dd></div><div><dt>No la sabía</dt><dd>${n(0)}</dd></div>${n(undefined) ? h`<div><dt>Sin marcar</dt><dd>${n(undefined)}</dd></div>` : ''}</dl>`;
  }
  GC.balance = balance;
  function finCedula(host, c) {
    const flojas = c.preguntas.filter(o => E.progreso.g[o.id] < 2), sig = [...GC.cedulas.values()].find(x => x.m === c.m && x !== c && x.preguntas.some(o => E.progreso.g[o.id] === undefined));
    GC.poner(host, h`<div class="ancho pagina cierre" data-m="${c.m}">${GC.escena('ronda-terminada')}<h1>Terminaste la cédula</h1><p class="entrada">${c.t}</p>${balance(c.preguntas, o => E.progreso.g[o.id])}
<p>${flojas.length ? 'Volver hoy mismo sobre las que no salieron ayuda a fijarlas.' : 'Déjala descansar unos días y vuelve a ella con flashcards.'}</p>
<div class="fila centro">${flojas.length ? h`<button type="button" class="boton" data-a="repetir-flojas" data-id="${c.id}">Repetir ${flojas.length === 1 ? 'la que no salió' : 'las ' + flojas.length + ' que no salieron'}</button>` : ''}${sig ? h`<a class="boton ${flojas.length ? 'suave' : ''}" href="#practica/${sig.id}">Seguir con ${sig.t}</a>` : ''}<button type="button" class="enlace" data-a="repetir-cedula" data-id="${c.id}">Repetir la cédula</button></div></div>`);
  }
  accion('repetir-cedula', b => { const c = GC.cedulas.get(b.dataset.id); c.preguntas.forEach(o => limpiar(o.id)); location.hash = '#practica/' + c.id + '/1'; });
  accion('repetir-flojas', b => { const c = GC.cedulas.get(b.dataset.id); GC.ronda.iniciar(c.preguntas.filter(o => E.progreso.g[o.id] < 2).map(o => o.id), c.t); });

  // ---------- Ronda mixta ----------
  const prio = o => { const g = E.progreso.g[o.id]; return g === 0 ? 0 : g === 1 ? 1 : g === undefined ? 2 : 3 + (E.progreso.b[o.id] || 0); };
  const barajar = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  GC.barajar = barajar;
  GC.ronda = {
    iniciar(ids, nombre = 'Ronda mixta') {
      ids.forEach(limpiar);
      E.mixta = { ids, i: 0, hechas: {}, nombre };
      A.guardar('mixta');
      S = null;
      if (location.hash === '#ronda') GC.navegar(); else location.hash = '#ronda';
    },
    // Primero lo que no se sabía, después lo nuevo y al final lo dominado. Se mezcla para no repetir tema.
    mixta() { const l = barajar(GC.alcance.lista()).sort((a, b) => prio(a) - prio(b)); return barajar(GC.cfg.n ? l.slice(0, GC.cfg.n) : l).map(o => o.id); }
  };
  function dibujarRonda(host) {
    if (S?.fin) {
      const { lista, hechas } = S, flojas = lista.filter(o => hechas[o.id] < 2);
      parar(); document.body.classList.remove('enfocada');
      GC.poner(host, h`<div class="ancho pagina cierre">${GC.escena('ronda-terminada')}<h1>Ronda terminada</h1><p class="entrada">${S.nombre}, ${uno(lista.length, 'pregunta', 'preguntas')}</p>${balance(lista, o => hechas[o.id])}
<div class="fila centro">${flojas.length ? h`<button type="button" class="boton" data-a="ronda-flojas">Repetir ${flojas.length === 1 ? 'la que no salió' : 'las ' + flojas.length + ' que no salieron'}</button>` : ''}<button type="button" class="boton ${flojas.length ? 'suave' : ''}" data-a="ronda-nueva">Otra ronda mixta</button><a class="enlace" href="#progreso">Ver mi progreso</a></div></div>`);
      return;
    }
    estudio(host);
  }
  accion('ronda-flojas', () => GC.ronda.iniciar(S.lista.filter(o => S.hechas[o.id] < 2).map(o => o.id), S.nombre));
  accion('ronda-nueva', async () => {
    if (E.mixta && E.mixta.i > 0 && !await GC.confirmar('¿Empezar otra ronda?', 'Vas en la pregunta ' + (E.mixta.i + 1) + ' de ' + E.mixta.ids.length + ' de «' + (E.mixta.nombre || 'Ronda mixta') + '». Tus marcas se conservan.', 'Empezar otra', 'Seguir en esta')) { if (location.hash !== '#ronda') location.hash = '#ronda'; return; }
    GC.ronda.iniciar(GC.ronda.mixta());
  });
  GC.vistas.ronda = {
    titulo: 'Ronda mixta',
    dibujar(host) {
      if (!E.mixta && !(S?.tipo === 'ronda' && S.fin)) { location.replace('#practica'); return; }
      if (E.mixta) { const l = E.mixta.ids.map(id => GC.porId.get(id)); S = { tipo: 'ronda', lista: l, o: l[E.mixta.i], hechas: { ...E.mixta.hechas }, nombre: E.mixta.nombre || 'Ronda mixta' }; }
      dibujarRonda(host);
    },
    alSalir: () => { parar(); GC.callar(); document.body.classList.remove('enfocada'); }
  };

  // ---------- Elegir modalidad ----------
  function eleccion(host) {
    const u = GC.ultima(), n = GC.alcance.lista().length, vence = GC.pendientes(GC.alcance.lista()).length;
    GC.poner(host, h`<div class="ancho pagina"><h1>Practicar</h1>
<div class="modalidades"><ul class="modos">
<li>${GC.icono('practicar')}<div><h2>Por cédula</h2><p>Una pregunta base y repreguntas que suben de nivel, como ante la comisión.</p></div><div class="modo-acc">${u && !u.completa ? h`<a class="boton" href="${GC.rutaPregunta(u.o)}">Continuar ${u.ced.t}</a>` : ''}<button type="button" class="boton ${u && !u.completa ? 'suave' : ''}" data-a="cedula-azar" ${n ? '' : GC.crudo('disabled')}>Cédula al azar</button><a class="enlace" href="#practica/${(u?.ced || GC.preguntas[0].ced).id}" data-a="elegir-cedula">Elegir cédula</a></div></li>
<li>${GC.icono('fichas')}<div><h2>Flashcards</h2><p>Repaso rápido con fechas que se ajustan a lo que recuerdas. ${vence ? uno(vence, 'pendiente', 'pendientes') + ' para hoy.' : ''}</p></div><div class="modo-acc"><a class="boton" href="#flashcards">Repasar con flashcards</a></div></li>
<li>${GC.icono('ronda')}<div><h2>Ronda mixta</h2><p>Preguntas de distintos temas. Las que no sabías salen primero.</p></div><div class="modo-acc">${E.mixta ? h`<a class="boton" href="#ronda">Seguir en la ${E.mixta.i + 1} de ${E.mixta.ids.length}</a>` : ''}<label class="campo en-linea"><span>Cantidad</span><select id="ronda-n">${[[10, '10'], [20, '20'], [30, '30'], [0, 'Todas']].map(([v, t]) => h`<option value="${v}" ${GC.cfg.n === v ? GC.crudo('selected') : ''}>${t}</option>`)}</select></label><button type="button" class="boton ${E.mixta ? 'suave' : ''}" data-a="ronda-nueva" ${n ? '' : GC.crudo('disabled')}>${E.mixta ? 'Nueva ronda' : 'Empezar ronda'}</button></div></li>
<li>${GC.icono('comision')}<div><h2>Ante la comisión</h2><p>Simulacro oral: te interrogan sin mostrar respuestas hasta el final.</p></div><div class="modo-acc"><a class="boton" href="#comision">${E.simulacro ? 'Volver al simulacro' : 'Preparar simulacro'}</a></div></li></ul>
<section class="alcance" id="alcance" aria-labelledby="alcance-t"></section></div>
<details class="plegado"><summary>Cómo funciona la práctica</summary><ul class="ayuda"><li><b>Coincidencia de conceptos.</b> Compara tus palabras con los conceptos y artículos del modelo. No es una nota.</li><li><b>La sabía, a medias, no la sabía.</b> Es tu propia evaluación. Lo que no sabías vuelve primero en la ronda mixta.</li><li><b>Flashcards.</b> «Otra vez» repite la ficha en la ronda, «Me costó» la trae mañana, y «Bien» o «Fácil» la dejan para más adelante.</li><li><b>Guardado.</b> Tu progreso queda solo en este navegador. Puedes respaldarlo o apagarlo en <a href="#preferencias/progreso">Preferencias</a>.</li></ul></details></div>`);
    alcance();
  }
  function alcance() {
    const cfg = GC.cfg, n = GC.alcance.lista().length;
    GC.poner($('alcance'), h`<h2 id="alcance-t" tabindex="-1">Qué entra en tu práctica</h2><p class="menor">Se aplica a la ronda mixta, las flashcards y la cédula al azar.</p>
${[...GC.materias.values()].map(m => h`<fieldset data-m="${m.id}"><legend class="solo-voz">${m.name}</legend><label class="casilla"><input type="checkbox" name="al-mats" value="${m.id}" ${cfg.mats[m.id] ? GC.crudo('checked') : ''}><span class="emblema">${m.name}</span></label><div class="temas">${[...GC.areas.values()].filter(a => a.m === m.id).map(a => h`<label class="chip"><input type="checkbox" name="al-areas" value="${a.id}" ${cfg.areas[a.id] ? GC.crudo('checked') : ''} ${cfg.mats[m.id] ? '' : GC.crudo('disabled')}><span>${a.name}</span></label>`)}</div></fieldset>`)}
<fieldset><legend>Dificultad</legend><div class="temas">${Object.entries(GC.nivel).map(([k, t]) => h`<label class="chip"><input type="checkbox" name="al-lv" value="${k}" ${cfg.lv[k] ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div></fieldset>
<p id="alcance-n" class="${n ? '' : 'error'}">${n ? GC.alcance.texto() : 'Elige al menos una materia, un tema y un nivel.'}</p>${GC.alcance.todo() ? '' : h`<button type="button" class="enlace" data-a="abrir-alcance">Incluir todo</button>`}`);
  }
  document.addEventListener('change', e => {
    const k = /^al-(mats|areas|lv)$/.exec(e.target.name || '');
    if (k) {
      GC.cfg[k[1]][e.target.value] = e.target.checked;
      GC.guardarCfg();
      alcance();
      document.querySelectorAll('[data-a=cedula-azar],[data-a=ronda-nueva]').forEach(b => { b.disabled = !GC.alcance.lista().length; });
      GC.enfocar(`[name="${e.target.name}"][value="${e.target.value}"]`);
      GC.decir($('alcance-n').textContent);
    }
    if (e.target.id === 'ronda-n') { GC.cfg.n = +e.target.value; GC.guardarCfg(); }
  });
  accion('abrir-alcance', () => { GC.alcance.abrir(); if ($('alcance')) { alcance(); GC.enfocar('#alcance-t'); } else GC.navegar(); GC.decir('Ahora entran todas las preguntas.'); });
  accion('cedula-azar', () => {
    const l = [...new Set(GC.alcance.lista().map(o => o.ced))], otras = l.filter(c => c.id !== E.sesion?.c), c = barajar(otras.length ? otras : l)[0];
    c.preguntas.forEach(o => limpiar(o.id));
    location.hash = '#practica/' + c.id + '/1';
  });
  let abrirIndice = false;
  accion('elegir-cedula', () => { abrirIndice = true; });

  GC.vistas.practica = {
    titulo: 'Practicar',
    dibujar(host, [id, n]) {
      const c = GC.cedulas.get(id);
      this.titulo = c ? c.t : 'Practicar';
      if (!c) { S = null; eleccion(host); return; }
      if (n === 'fin') { S = null; document.body.classList.remove('enfocada'); finCedula(host, c); return; }
      let lista = c.preguntas.filter(o => GC.cfg.lv[o.q.n]);
      const o = n ? c.preguntas[n - 1] : lista.find(x => E.progreso.g[x.id] === undefined) || lista[0];
      // El filtro de dificultad se respeta, salvo que se abra una pregunta que quedó fuera.
      const cabe = lista.length && (!o || lista.includes(o));
      if (!cabe) lista = c.preguntas;
      S = { tipo: 'cedula', ced: c, lista, o: o || lista[0], filtro: lista.length < c.preguntas.length ? 'Filtro de dificultad activo.' : '' };
      estudio(host);
    },
    alEntrar(host, [id]) {
      if (id && abrirIndice) { abrirIndice = false; const b = document.querySelector('.indice-abre'); if (b.getAttribute('aria-expanded') !== 'true') b.click(); GC.enfocar('[data-indice-q]'); return true; }
      if (GC.ruta.alias === 'ajustes') { GC.enfocar('#alcance-t'); $('alcance').scrollIntoView({ block: 'start' }); return true; }
      if (!$('pregunta')) return false;
      GC.enfocar('#pregunta');
      return true;
    },
    alSalir: () => { parar(); GC.callar(); document.body.classList.remove('enfocada'); }
  };
  GC.vistas.ronda.alEntrar = () => { if (!$('pregunta')) return false; GC.enfocar('#pregunta'); return true; };
  GC.al('servicio', () => { if (S && $('cuerpo')) pintarCuerpo(); });
})();
