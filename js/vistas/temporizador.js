/* Grado Chile · Temporizador · CC BY-NC 4.0
   Cuenta con la hora de término, así que sigue bien aunque la pestaña quede atrás. Mismas claves de la versión 8. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E, A = GC.almacen;
  const kBloque = 'grado-chile-bloque-v1', descanso = { 15: 3, 25: 5, 50: 10 };
  let S = null, d = null, audio;
  try { S = JSON.parse(sessionStorage.getItem(kBloque)); } catch {}
  if (!S || !['estudio', 'descanso', 'espera'].includes(S.fase) || !descanso[S.min] || !Array.isArray(S.ids)) S = null;
  const gusto = () => E.gustoBloque || { modo: 'seguir', min: 25, sonido: true };
  const hoy = () => E.bloques?.dia === GC.dia() ? E.bloques : E.bloques = { dia: GC.dia(), n: 0, min: 0 };
  const corre = () => !!S && S.fase !== 'espera';
  const resta = () => Math.max(0, S.pausa ?? S.fin - Date.now());
  const anotar = () => { try { sessionStorage.setItem(kBloque, JSON.stringify(S)); } catch {} };
  const largo = () => S.n > 0 && S.n % 4 === 0 ? 15 : descanso[S.min];
  const hecho = () => S.ids.length ? uno(S.ids.length, 'pregunta trabajada', 'preguntas trabajadas') + '.' : '';
  function sumar(min, n) { const x = hoy(); x.min += min; x.n += n; A.guardar('bloques'); }
  const prepararSonido = () => { try { audio ||= new AudioContext(); audio.resume(); } catch {} };
  function sonar() {
    if (!gusto().sonido || audio?.state !== 'running') return;
    [[660, 0], [880, .28]].forEach(([hz, t]) => { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t; o.frequency.value = hz; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .03); g.gain.exponentialRampToValueAtTime(.001, a + .9); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + 1); });
  }
  function estudiar() { const { min, modo } = gusto(); GC.cerrarAviso('bloque'); S = { fase: 'estudio', modo, min, n: S?.n || 0, dur: min * 6e4, fin: Date.now() + min * 6e4, pausa: null, ids: [] }; prepararSonido(); anotar(); pintar(); GC.decir('Bloque de ' + min + ' minutos en marcha.'); }
  function descansar() { const ms = largo() * 6e4; Object.assign(S, { fase: 'descanso', dur: ms, fin: Date.now() + ms, pausa: null }); prepararSonido(); anotar(); pintar(); }
  function terminar() {
    const era = S.fase;
    S.fase = 'espera'; S.tras = era;
    if (era === 'estudio') { S.n++; sumar(S.min, 1); }
    anotar(); sonar(); pintar();
    if (era === 'estudio') GC.avisar('Terminaste un bloque de ' + S.min + ' minutos. ' + hecho(), [['Descansar ' + largo() + ' min', descansar], ['Otro bloque', estudiar]], 'bloque');
    else GC.avisar('Se acabó el descanso. Vuelve cuando quieras.', [['Otro bloque', estudiar]], 'bloque');
  }
  function dejar() {
    const antes = { ...S, pausa: resta() }, previo = { ...hoy() }, min = S.fase === 'estudio' ? Math.floor((S.dur - resta()) / 6e4) : 0;
    if (min) sumar(min, 0);
    S.fase = 'espera'; S.tras = 'nada'; anotar(); d?.close(); pintar();
    GC.avisar(antes.fase === 'descanso' ? 'Terminaste el descanso.' : min ? 'Terminaste antes: sumaste ' + uno(min, 'minuto', 'minutos') + '. ' + hecho() : 'Bloque cancelado.', [['Otro bloque', estudiar], ['Retomar', () => { S = { ...antes, fin: Date.now() + antes.pausa, pausa: null }; E.bloques = previo; A.guardar('bloques'); anotar(); pintar(); }]], 'bloque');
  }
  function pausar() { if (S.pausa === null) S.pausa = resta(); else { S.fin = Date.now() + S.pausa; S.pausa = null; } anotar(); pintar(); GC.decir(S.pausa === null ? 'Tiempo en marcha.' : 'Temporizador en pausa.'); }

  let dicho = '';
  function pintar() {
    if (corre() && resta() <= 0) { terminar(); return; }
    const si = corre(), pausa = si && S.pausa !== null, t = si ? GC.reloj(resta()) : '', b = $('reloj');
    b.dataset.fase = si ? (pausa ? 'pausa' : S.fase) : '';
    $('reloj-t').textContent = si ? t : 'Temporizador';
    const m = si ? Math.ceil(resta() / 6e4) : 0, voz = si ? 'Temporizador, ' + (S.fase === 'estudio' ? 'bloque de estudio' : 'descanso') + (pausa ? ' en pausa' : '') + ', quedan ' + uno(m, 'minuto', 'minutos') : 'Temporizador';
    if (dicho !== voz) { dicho = voz; b.setAttribute('aria-label', voz); }
    document.querySelectorAll('[data-reloj-copia]').forEach(x => { x.textContent = t; });
    const titulo = document.title.replace(/^(En pausa|\d+:\d\d) \| /, ''), nuevo = si ? (pausa ? 'En pausa' : t) + ' | ' + titulo : titulo;
    if (document.title !== nuevo) document.title = nuevo;
    const c = d && $('bloque-t');
    if (c && si) { c.textContent = t; $('bloque-barra').style.width = 100 - resta() / S.dur * 100 + '%'; $('bloque-fase').textContent = (S.fase === 'estudio' ? 'Bloque ' + (S.n + 1) : 'Descanso') + (pausa ? ', en pausa' : ''); $('bloque-pausa').textContent = pausa ? 'Reanudar' : 'Pausar'; }
    else if (c && !si) d.close();
  }
  GC.al('reloj', () => pintar());
  accion('reloj', () => {
    const g = gusto(), x = hoy(), total = x.min ? h`<p class="menor">Hoy llevas ${uno(x.min, 'minuto', 'minutos')} de estudio${x.n ? ' en ' + uno(x.n, 'bloque completo', 'bloques completos') : ''}.</p>` : '';
    d = GC.dialogo({ titulo: 'Temporizador', clase: 'reloj-dialogo', alCerrar: () => { d = null; }, cuerpo: corre()
      ? h`<p id="bloque-fase"></p><p id="bloque-t" role="timer" aria-live="off"></p><div class="avance" aria-hidden="true"><i data-t="oro" id="bloque-barra"></i></div><p class="menor">${S.fase === 'estudio' ? hecho() || 'Aquí se cuentan las preguntas que marques.' : 'Levántate, toma agua y vuelve.'}</p><div class="fila centro"><button type="button" class="boton" id="bloque-pausa">Pausar</button><button type="button" class="boton suave" id="bloque-fin">Terminar antes</button></div>${total}`
      : h`<form id="bloque-form"><fieldset class="ajuste"><legend>¿Qué harás?</legend><div class="opciones">${[['seguir', 'Seguir donde estoy'], ['responder', 'Practicar una cédula'], ['flash', 'Flashcards'], ['leer', 'Leer en la Biblioteca']].map(([v, t]) => h`<label class="casilla"><input type="radio" name="b-modo" value="${v}" ${g.modo === v ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div></fieldset>
<fieldset class="ajuste"><legend>Minutos por bloque</legend><div class="segmento">${[15, 25, 50].map(n => h`<label><input type="radio" name="b-min" value="${n}" ${g.min === n ? GC.crudo('checked') : ''}><span>${n}</span></label>`)}</div><p class="menor">Después descansas 3, 5 o 10 minutos. Cada cuatro bloques, 15.</p></fieldset>
<label class="ajuste casilla"><input type="checkbox" name="b-son" ${g.sonido ? GC.crudo('checked') : ''}><span>Avisar con un sonido</span></label><button type="submit" class="boton">Comenzar bloque</button></form>${total}` });
    if (corre()) { $('bloque-pausa').onclick = pausar; $('bloque-fin').onclick = dejar; pintar(); return; }
    $('bloque-form').onsubmit = e => {
      e.preventDefault();
      const f = e.target.elements, modo = f['b-modo'].value;
      E.gustoBloque = { modo, min: +f['b-min'].value, sonido: f['b-son'].checked };
      A.guardar('gustoBloque');
      d.close();
      estudiar();
      const u = GC.ultima(), v = GC.ruta.vista;
      if (modo === 'responder' && !(v === 'practica' && GC.ruta.partes[0]) && v !== 'ronda') location.hash = GC.rutaPregunta(u?.o || GC.preguntas[0]);
      if (modo === 'flash' && v !== 'flashcards') location.hash = '#flashcards';
      if (modo === 'leer' && v !== 'biblioteca') location.hash = u ? '#biblioteca/' + u.ced.id : '#biblioteca';
    };
  });
  GC.al('marca', ({ id, quitar }) => { if (S?.fase !== 'estudio') return; S.ids = S.ids.filter(x => x !== id); if (!quitar) S.ids.push(id); anotar(); });
  setInterval(() => { if (corre()) pintar(); }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pintar(); });
  if (corre()) for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, prepararSonido, { once: true });
})();
