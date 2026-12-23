/* Grado Chile · Bloques de estudio con temporizador y lectura de cédulas · José Aguayo · CC BY-NC 4.0
   El tiempo se calcula con la hora de término, así que sigue bien aunque la pestaña quede atrás.
   Los avisos nunca quitan el foco ni tapan lo que se está escribiendo. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { abrir, avisar, cerrarAviso, volverFoco, guarda, lugarActual } = window.GradoApoyo;
  const { day } = window.GradoRepaso;
  const cedulas = new Map(window.CEDULAS.map(c => [c.id, c]));
  const leer = (caja, k) => { try { return JSON.parse(caja().getItem(k)); } catch { return null; } };
  const poner = (caja, k, v) => { try { v === null ? caja().removeItem(k) : caja().setItem(k, JSON.stringify(v)); } catch {} };
  const local = () => localStorage, sesion = () => sessionStorage;
  const kBloque = 'grado-chile-bloque-v1', kHoy = 'grado-chile-bloques-v1', kGusto = 'grado-chile-bloques-ajustes-v1';
  const uno = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const pr = $('pr'), dialogo = $('bloque'), form = $('bloque-form');
  const descanso = { 15: 3, 25: 5, 50: 10 };
  const modos = {
    responder: ['Responder cédulas', 'Escribe o dicta tus respuestas, como ante la comisión.'],
    leer: ['Leer cédulas', 'Lee las preguntas con su respuesta modelo y sus normas antes de responder.'],
    flash: ['Flashcards', 'Repasa las ideas clave y valora cuánto recordaste.']
  };

  // ---------- Lectura de la cédula ----------
  let leyendo = false;
  const crear = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };
  function boton(texto, accion, clase = 'link') {
    const b = crear('button', clase, texto);
    b.type = 'button';
    b.dataset.bloque = accion;
    return b;
  }
  function lectura() {
    const ficha = $('ced'), primera = ficha?.querySelector('.q[data-q]');
    if (!primera) return;
    ficha.classList.toggle('lee', leyendo);
    if (!leyendo) {
      ficha.querySelector('.material')?.remove();
      if (!primera.querySelector('.leer')) primera.querySelector('.lv').after(boton('Leer la cédula', 'leer', 'link leer'));
      return;
    }
    const c = cedulas.get(primera.dataset.q.replace(/-\d+$/, ''));
    if (ficha.querySelector('.material')?.dataset.c === c.id) return;
    ficha.querySelector('.material')?.remove();
    const m = crear('div', 'material');
    m.dataset.c = c.id;
    const guia = crear('p', 'fine', 'Lee con calma y luego responde sin mirar.');
    const arriba = crear('div', 'guia');
    arriba.append(guia, boton('Volver a responder', 'responder'));
    m.append(arriba);
    c.qs.forEach((q, i) => {
      if (!window.GradoTarjetas.disponible(c.id + '-' + i)) return;
      const s = crear('section');
      s.append(crear('h3', '', q.q));
      if (q.r) { const p = crear('p', 'corto'); p.append(crear('span', '', 'En corto'), q.r); s.append(p); }
      s.append(crear('p', '', q.a), crear('p', 'normas', q.art));
      m.append(s);
    });
    m.append(boton('Responder esta cédula', 'responder', 'btn'));
    ficha.querySelector('header').after(m);
  }
  function ponerLectura(si) {
    leyendo = si;
    lectura();
  }

  // ---------- Estado del bloque ----------
  let S = leer(sesion, kBloque), gusto = { modo: 'responder', min: 25, sonido: true, ...(guarda() && leer(local, kGusto)) };
  if (!S || !['estudio', 'descanso', 'espera'].includes(S.fase) || !modos[S.modo] || !Array.isArray(S.ids)) S = null;
  let hoy = guarda() && leer(local, kHoy);
  const deHoy = () => (hoy?.dia === day() ? hoy : hoy = { dia: day(), n: 0, min: 0 });
  const corre = () => S && S.fase !== 'espera';
  const resta = () => Math.max(0, S.pausa ?? S.fin - Date.now());
  const reloj = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const anotar = () => poner(sesion, kBloque, S);
  function sumar(min, n) {
    if (guarda()) hoy = leer(local, kHoy) || hoy;
    const h = deHoy();
    h.min += min;
    h.n += n;
    if (guarda()) poner(local, kHoy, h);
  }
  function resumen() {
    const temas = [...new Set(S.ids.map(id => cedulas.get(id.replace(/^fc:/, '').replace(/-\d+$/, ''))?.t))].filter(Boolean);
    if (!S.ids.length) return '';
    return uno(S.ids.length, 'pregunta trabajada', 'preguntas trabajadas') + ': ' + temas.slice(0, 2).join(', ') + (temas.length > 2 ? ' y ' + uno(temas.length - 2, 'tema más', 'temas más') : '') + '.';
  }
  let audio;
  function prepararSonido() {
    try { audio ||= new AudioContext(); audio.resume(); } catch {}
  }
  function sonar() {
    if (!gusto.sonido || audio?.state !== 'running') return;
    [[660, 0], [880, .28]].forEach(([hz, t]) => {
      const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, a);
      g.gain.linearRampToValueAtTime(.16, a + .03);
      g.gain.exponentialRampToValueAtTime(.001, a + .9);
      o.connect(g).connect(audio.destination);
      o.start(a);
      o.stop(a + 1);
    });
  }
  function estudiar() {
    cerrarAviso('bloque');
    S = { fase: 'estudio', modo: gusto.modo, min: gusto.min, n: S?.n || 0, dur: gusto.min * 6e4, fin: Date.now() + gusto.min * 6e4, pausa: null, ids: [] };
    prepararSonido();
    anotar();
    pintar();
    volverFoco();
  }
  const largo = () => S.n > 0 && S.n % 4 === 0 ? 15 : descanso[S.min];
  function descansar() {
    cerrarAviso('bloque');
    const ms = largo() * 6e4;
    Object.assign(S, { fase: 'descanso', dur: ms, fin: Date.now() + ms, pausa: null });
    prepararSonido();
    anotar();
    pintar();
    volverFoco();
  }
  function terminar() {
    const era = S.fase;
    S.fase = 'espera';
    if (era === 'estudio') { S.n++; sumar(S.min, 1); }
    anotar();
    sonar();
    pintar();
    S.tras = era;
    anotar();
    anunciar();
  }
  function anunciar() {
    if (S.tras === 'estudio') avisar('Terminaste un bloque de ' + S.min + ' minutos. ' + resumen(), [['Descansar ' + largo() + ' min', descansar], ['Otro bloque', estudiar]], 'bloque');
    else avisar('Se acabó el descanso.', [['Otro bloque', estudiar]], 'bloque');
  }
  function dejar() {
    // La serie se conserva, así que el descanso largo llega igual. Si fue un toque por error, se retoma.
    const antes = { ...S, pausa: resta() }, previo = { ...deHoy() }, min = S.fase === 'estudio' ? Math.floor((S.dur - resta()) / 6e4) : 0;
    if (min) sumar(min, 0);
    Object.assign(S, { fase: 'espera', tras: 'nada' });
    anotar();
    pintar();
    avisar(antes.fase === 'descanso' ? 'Terminaste el descanso.' : min ? 'Terminaste antes: sumaste ' + uno(min, 'minuto', 'minutos') + '. ' + resumen() : 'Bloque cancelado.', [['Otro bloque', estudiar], ['Retomar', () => {
      S = { ...antes, fin: Date.now() + antes.pausa, pausa: null };
      hoy = previo;
      if (guarda()) poner(local, kHoy, hoy);
      anotar();
      cerrarAviso('bloque');
      pintar();
      volverFoco();
    }]], 'bloque');
  }
  function pausar() {
    if (S.pausa === null) S.pausa = resta();
    else { S.fin = Date.now() + S.pausa; S.pausa = null; }
    anotar();
    pintar();
  }

  // ---------- Pantalla ----------
  const titulo = () => document.title.replace(/^(En pausa|\d+:\d\d) · /, '');
  let minuto;
  function pintar() {
    if (corre() && resta() <= 0) { terminar(); return; }
    const si = !!corre(), pausa = si && S.pausa !== null, t = si ? reloj(resta()) : '';
    const b = $('reloj'), foco = $('focus-mode');
    b.classList.toggle('activo', si);
    b.dataset.fase = si ? S.fase : '';
    b.classList.toggle('pausa', pausa);
    $('reloj-t').textContent = si ? t : 'Temporizador';
    const m = si ? Math.ceil(resta() / 6e4) : -1;
    if (minuto !== m + S?.fase + pausa) {
      minuto = m + S?.fase + pausa;
      b.setAttribute('aria-label', si ? 'Temporizador: ' + (S.fase === 'estudio' ? 'bloque de estudio, ' : 'descanso, ') + (pausa ? 'en pausa, ' : '') + 'quedan ' + uno(m, 'minuto', 'minutos') : 'Temporizador de estudio');
    }
    if (si) foco.dataset.reloj = t; else delete foco.dataset.reloj;
    const nombre = (si ? (pausa ? 'En pausa' : t) + ' · ' : '') + titulo();
    if (document.title !== nombre) document.title = nombre;
    if (form.hidden && !si) llenar();
    form.hidden = si;
    $('bloque-marcha').hidden = !si;
    if (si) {
      $('bloque-fase').textContent = (pausa ? 'En pausa · ' : '') + (S.fase === 'estudio' ? 'Bloque ' + (S.n + 1) + ' · ' + modos[S.modo][0] : 'Descanso');
      $('bloque-t').textContent = t;
      $('bloque-barra').style.width = 100 - resta() / S.dur * 100 + '%';
      $('bloque-hecho').textContent = S.fase === 'estudio' ? resumen() || 'Aquí verás las preguntas que marques en este bloque.' : 'Levántate, toma agua y vuelve.';
      $('bloque-pausa').textContent = pausa ? 'Reanudar' : 'Pausar';
      $('bloque-fin').textContent = S.fase === 'estudio' ? 'Terminar antes' : 'Terminar descanso';
    }
    const h = deHoy(), texto = h.min ? 'Hoy llevas ' + uno(h.min, 'minuto', 'minutos') + ' de estudio' + (h.n ? ' en ' + uno(h.n, 'bloque completo', 'bloques completos') : '') + '.' : '';
    for (const e of document.querySelectorAll('.bloques-hoy')) { if (e.textContent !== texto) e.textContent = texto; e.hidden = !texto; }
  }
  function llenar() {
    const lista = $('bloque-ced');
    lista.replaceChildren(new Option('Seguir donde voy', ''));
    for (const m of window.MATERIAS) {
      const grupo = document.createElement('optgroup');
      grupo.label = m.name;
      for (const c of window.CEDULAS) {
        if (window.AREAS.find(a => a.id === c.area).m === m.id && primera(c)) grupo.append(new Option(c.t, c.id));
      }
      if (grupo.children.length) lista.append(grupo);
    }
    form.elements.modo.value = gusto.modo;
    form.elements.min.value = gusto.min;
    $('bloque-sonido').checked = gusto.sonido;
    const hay = window.GradoTarjetas.cuantas();
    form.querySelector('[type=submit]').disabled = !hay;
    $('bloque-vacio').hidden = !!hay;
    explicar();
  }
  const primera = c => c.qs.map((q, i) => c.id + '-' + i).find(id => window.GradoTarjetas.disponible(id));
  function explicar() {
    const modo = form.elements.modo.value, min = form.elements.min.value;
    $('bloque-que').textContent = modos[modo][1];
    $('bloque-cual').hidden = modo === 'flash';
    $('bloque-descanso').textContent = 'Después, ' + descanso[min] + ' minutos de descanso. Cada cuatro bloques, 15.';
  }
  function mostrar() {
    if (!corre()) llenar();
    pintar();
    dialogo.showModal();
  }
  function ir(modo, ced) {
    if (modo === 'flash') {
      if ($('v-practica').classList.contains('using-fc') && !$('v-practica').hidden) return;
      $('fc-start').click();
      return;
    }
    // «Seguir donde voy» no mueve a quien ya está frente a una pregunta, tampoco en una ronda mixta.
    const aqui = !$('v-practica').hidden && !$('v-practica').classList.contains('using-fc') && pr.querySelector('.q[data-q]');
    const enCedula = lugarActual();
    if (aqui && (ced ? enCedula.replace(/-\d+$/, '') === ced : modo === 'responder' || enCedula)) { ponerLectura(modo === 'leer'); return; }
    const id = ced ? primera(cedulas.get(ced)) : enCedula || $('seguir').querySelector('[data-try]')?.dataset.try;
    leyendo = false;
    if (id) abrir(id);
    else {
      const c = window.CEDULAS.find(primera);
      if (c && modo === 'leer') abrir(primera(c)); else $('start').click();
    }
    // La vista se dibuja al cambiar la dirección.
    setTimeout(() => { ponerLectura(modo === 'leer'); if (ced || modo === 'leer') $('ced')?.scrollIntoView({ block: 'start' }); }, 80);
  }

  // ---------- Eventos ----------
  $('reloj').onclick = $('con-reloj').onclick = mostrar;
  $('bloque-cerrar').onclick = () => dialogo.close();
  form.onchange = explicar;
  form.onsubmit = e => {
    e.preventDefault();
    gusto = { modo: form.elements.modo.value, min: Number(form.elements.min.value), sonido: $('bloque-sonido').checked };
    if (guarda()) poner(local, kGusto, gusto);
    prepararSonido();
    dialogo.close();
    estudiar();
    ir(gusto.modo, $('bloque-ced').value);
  };
  $('bloque-pausa').onclick = pausar;
  $('bloque-fin').onclick = () => { dejar(); dialogo.close(); };
  document.addEventListener('grado:flashcard', e => cuenta('fc:' + e.detail.id, !e.detail.deshacer));
  function cuenta(id, si) {
    if (S?.fase !== 'estudio') return;
    S.ids = S.ids.filter(x => x !== id);
    if (si) S.ids.push(id);
    anotar();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.try) leyendo = false;
    if (b.dataset.gq) cuenta(b.dataset.gq, !!document.getElementById('q-' + b.dataset.gq)?.querySelector('[data-g][aria-pressed=true]'));
    if (b.id === 'rst-y' || b.id === 'off-y') { hoy = null; poner(local, kHoy, null); if (b.id === 'off-y') poner(local, kGusto, null); if (S) { S.ids = []; anotar(); } pintar(); }
    if (b.dataset.bloque) {
      ponerLectura(b.dataset.bloque === 'leer');
      if (S?.fase === 'estudio') { S.modo = b.dataset.bloque; anotar(); pintar(); }
      $('ced').scrollIntoView({ block: 'start' });
      const destino = $('ced').querySelector(leyendo ? '.material' : '.q h4');
      destino.tabIndex = -1;
      destino.focus({ preventScroll: true });
    }
  });
  new MutationObserver(lectura).observe(pr, { childList: true, subtree: true });
  setInterval(() => { if (corre()) pintar(); }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pintar(); });
  window.addEventListener('hashchange', () => { if (dialogo.open) dialogo.close(); });
  if (S?.fase === 'espera' && ['estudio', 'descanso'].includes(S.tras)) anunciar();
  if (S?.fase === 'estudio' && location.hash === '#practica') {
    if (S.modo === 'flash') $('fc-tab').click();
    else if (S.modo === 'leer') leyendo = true;
  }
  if (corre()) for (const tipo of ['pointerdown', 'keydown']) document.addEventListener(tipo, prepararSonido, { once: true });
  lectura();
  pintar();
})();
