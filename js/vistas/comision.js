/* Grado Chile · Ante la comisión · CC BY-NC 4.0
   Simulacro oral con las cédulas del banco. No pone nota ni predice el resultado del examen. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E, A = GC.almacen;
  const op = { mats: ['civ', 'pro'], min: 20, ced: {}, asistida: false };
  let tic = null;
  const S = () => E.simulacro;
  const corre = () => S()?.fase === 'curso' && !S().pausa;
  // Tiempo usado: lo acumulado más lo que va desde la última reanudación.
  const usado = s => s.usado + (s.pausa || !s.desde ? 0 : Date.now() - s.desde);
  const resta = s => s.min ? s.min * 6e4 - usado(s) : null;

  function preparar(host) {
    GC.poner(host, h`<div class="ancho pagina estrecha"><h1>Ante la comisión</h1>
<p class="entrada">Un simulacro oral. Te damos la pregunta base y las repreguntas en orden; tú respondes en voz alta. Las respuestas modelo aparecen al final.</p>
<form data-form="comision" class="preparar">
<fieldset class="ajuste"><legend>Materias que te interrogan</legend><div class="com-mats">${[...GC.materias.values()].map(m => h`<div class="com-mat" data-m="${m.id}"><label class="casilla"><input type="checkbox" name="c-mat" value="${m.id}" ${op.mats.includes(m.id) ? GC.crudo('checked') : ''}><span class="emblema">${m.name}</span></label>
<label class="campo"><span>Cédula<span class="solo-voz"> de ${m.name}</span></span><select name="c-ced" data-m="${m.id}" ${op.mats.includes(m.id) ? '' : GC.crudo('disabled')}><option value="">Al azar</option>${[...GC.cedulas.values()].filter(c => c.m === m.id).map(c => h`<option value="${c.id}" ${op.ced[m.id] === c.id ? GC.crudo('selected') : ''}>${c.t}</option>`)}</select></label></div>`)}</div><p id="c-error" class="error" role="alert"></p></fieldset>
<fieldset class="ajuste"><legend>Duración total</legend><div class="segmento">${[[10, '10 min'], [20, '20 min'], [30, '30 min'], [45, '45 min'], [0, 'Sin límite']].map(([v, t]) => h`<label><input type="radio" name="c-min" value="${v}" ${op.min === v ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div></fieldset>
<label class="ajuste casilla"><input type="checkbox" name="c-asistida" ${op.asistida ? GC.crudo('checked') : ''}><span><b>Modalidad asistida</b><span class="menor">Permite pedir pistas y ver la respuesta modelo de cada pregunta durante el simulacro.</span></span></label>
<div class="fila"><button type="submit" class="boton">Entrar a la sala</button></div></form>
<p class="menor">En la mayoría de las facultades cada interrogación dura entre 15 y 30 minutos. Revisa el reglamento de la tuya. Este ejercicio no pone nota ni anticipa tu resultado.</p></div>`);
  }
  document.addEventListener('change', e => { if (e.target.name === 'c-mat') { document.querySelector(`[name=c-ced][data-m=${e.target.value}]`).disabled = !e.target.checked; $('c-error').textContent = ''; } });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.dataset.form !== 'comision') return;
    e.preventDefault();
    op.mats = [...f.querySelectorAll('[name=c-mat]:checked')].map(x => x.value);
    op.min = +f.elements['c-min'].value;
    op.asistida = f.elements['c-asistida'].checked;
    f.querySelectorAll('[name=c-ced]').forEach(s => { op.ced[s.dataset.m] = s.value; });
    if (!op.mats.length) { $('c-error').textContent = 'Elige al menos una materia.'; f.querySelector('[name=c-mat]').focus(); return; }
    const ceds = op.mats.map(m => GC.cedulas.get(op.ced[m]) || GC.barajar([...GC.cedulas.values()].filter(c => c.m === m))[0]);
    E.simulacro = { fase: 'curso', ids: ceds.flatMap(c => c.preguntas.map(o => o.id)), i: 0, min: op.min, asistida: op.asistida, usado: 0, desde: Date.now(), pausa: false, ini: Date.now(), tiempos: {}, vistas: 1, notas: {}, avisado: false };
    A.guardar('simulacro');
    pintar(); GC.entrar();
  });

  // ---------- En la sala ----------
  let marcaPregunta = 0, ayuda = '';
  function anotarTiempo() { const s = S(); if (!s || !marcaPregunta) return; const id = s.ids[s.i]; s.tiempos[id] = (s.tiempos[id] || 0) + Math.round((usado(s) - marcaPregunta) / 1000); marcaPregunta = usado(s); }
  function sala(host) {
    const s = S(), o = GC.porId.get(s.ids[s.i]), sig = s.ids[s.i + 1] && GC.porId.get(s.ids[s.i + 1]), cambia = sig && sig.ced !== o.ced;
    marcaPregunta = usado(s) || 1;
    document.body.classList.add('en-sala');
    GC.poner(host, h`<div class="sala" data-m="${o.m}"><div class="sala-cab"><p>${GC.materias.get(o.m).name}. ${o.ced.t}</p><p class="sala-reloj" id="sala-reloj" role="timer" aria-live="off"></p></div>
<div class="sala-pregunta">${s.pausa ? h`<h1 tabindex="-1">En pausa</h1><p>Respira. El tiempo está detenido y la pregunta te espera.</p>` : h`<p class="menor">${o.i ? 'Repregunta ' + o.i : 'Pregunta base'}</p><h1 id="sala-q" tabindex="-1">${o.q.q}</h1>${ayuda === 'pista' ? h`<p class="pista" id="sala-ayuda" tabindex="-1"><b>Pista</b> ${o.q.h}</p>` : ''}${ayuda === 'modelo' ? h`<div id="sala-ayuda" tabindex="-1">${GC.modelo(o)}</div>` : ''}`}</div>
<div class="sala-pie">${s.pausa ? h`<button type="button" class="boton" data-a="sala-pausa">Reanudar</button>` : h`<button type="button" class="boton" data-a="sala-sigue">${sig ? (cambia ? 'Pasar a ' + GC.materias.get(sig.m).corto : 'Respondí, siguiente repregunta') : 'Respondí, terminar'}</button><button type="button" class="boton suave" data-a="sala-pausa">Pausar</button>${s.asistida && !ayuda ? h`<button type="button" class="boton suave" data-a="sala-ayuda" data-t="pista">Pista</button>` : ''}${s.asistida && ayuda !== 'modelo' ? h`<button type="button" class="boton suave" data-a="sala-ayuda" data-t="modelo">Ver modelo</button>` : ''}`}
${s.min ? h`<button type="button" class="enlace" data-a="sala-mas">Sumar 5 minutos</button>` : ''}<button type="button" class="enlace" data-a="sala-fin">Terminar el interrogatorio</button></div></div>`);
    marcar();
  }
  function marcar() {
    const s = S(), r = $('sala-reloj');
    if (!s || !r) return;
    const q = resta(s);
    r.textContent = q === null ? GC.reloj(usado(s)) : q > 0 ? 'Quedan ' + GC.reloj(q) : 'Tiempo cumplido';
    if (q !== null && q <= 0 && !s.avisado) {
      s.avisado = true; A.guardar('simulacro');
      GC.avisar('Se cumplió el tiempo. Termina tu idea: puedes cerrar aquí o sumar 5 minutos.', [['Terminar', terminar], ['Sumar 5 minutos', mas]], 'sala');
    }
  }
  function mas() { const s = S(); s.min += Math.max(5, Math.ceil((usado(s) - s.min * 6e4) / 6e4) + 5); s.avisado = false; A.guardar('simulacro'); GC.cerrarAviso('sala'); marcar(); GC.decir('Sumaste 5 minutos.'); }
  function terminar() { const s = S(); if (!s) return; anotarTiempo(); s.usado = usado(s); s.desde = 0; s.fase = 'revision'; s.vistas = s.i + 1; A.guardar('simulacro'); GC.cerrarAviso('sala'); pintar(); GC.entrar(); }
  accion('sala-mas', mas);
  accion('sala-pausa', () => { const s = S(); if (s.pausa) { s.desde = Date.now(); s.pausa = false; } else { anotarTiempo(); s.usado = usado(s); s.pausa = true; } A.guardar('simulacro'); pintar(); GC.enfocar('.sala h1'); GC.decir(s.pausa ? 'En pausa.' : 'Tiempo en marcha.'); });
  accion('sala-sigue', () => { const s = S(); if (s.i === s.ids.length - 1) { terminar(); return; } anotarTiempo(); s.i++; s.vistas = s.i + 1; ayuda = ''; s.usado = usado(s); s.desde = Date.now(); A.guardar('simulacro'); pintar(); GC.entrar(); });
  accion('sala-ayuda', b => { ayuda = b.dataset.t; pintar(); GC.enfocar('#sala-ayuda'); });
  accion('sala-fin', async () => { if (await GC.confirmar('¿Terminar el interrogatorio?', 'Pasarás a las respuestas modelo de lo que alcanzaste a ver.', 'Terminar', 'Seguir')) terminar(); });

  // ---------- Revisión ----------
  function resumen() {
    const s = S(), l = s.ids.slice(0, s.vistas).map(id => GC.porId.get(id)), hechas = l.filter(o => s.notas[o.id] !== undefined);
    const por = [...new Set(l.map(o => o.ced))].map(c => { const q = l.filter(o => o.ced === c && s.notas[o.id] !== undefined); return { c, n: q.length, p: q.length ? q.reduce((a, o) => a + s.notas[o.id], 0) / (2 * q.length) : 0, flojas: q.filter(o => s.notas[o.id] < 2) }; }).filter(x => x.n);
    const falta = l.length - hechas.length, fuertes = l.filter(o => s.notas[o.id] === 2), flojas = l.filter(o => s.notas[o.id] < 2);
    return h`<h2 id="com-res-t" tabindex="-1">Tu balance</h2>${GC.balance(l, o => s.notas[o.id])}
${falta ? h`<p class="menor">Te ${falta === 1 ? 'falta 1 respuesta' : 'faltan ' + falta + ' respuestas'} por evaluar.</p>` : ''}
${hechas.length ? h`<div class="dos"><div><h3>Fortalezas</h3>${fuertes.length ? h`<ul>${por.filter(x => x.p >= .7).map(x => h`<li><b>${x.c.t}</b>: respondiste bien la mayor parte.</li>`)}${fuertes.slice(0, 4).map(o => h`<li>${o.q.q}</li>`)}</ul>` : h`<p>Todavía no marcas ninguna como «La sabía».</p>`}</div><div><h3>Por reforzar</h3>${flojas.length ? h`<ul>${flojas.slice(0, 6).map(o => h`<li><a href="${'#biblioteca/' + o.ced.id + '/' + (o.i + 1)}">${o.q.q}</a></li>`)}</ul>` : h`<p>Nada por ahora.</p>`}</div></div>` : h`<p>Compara lo que dijiste con cada respuesta modelo y marca cómo te fue. Aquí se arma tu balance.</p>`}`;
  }
  function revision(host) {
    const s = S(), l = s.ids.slice(0, s.vistas).map(id => GC.porId.get(id)), flojas = l.some(o => s.notas[o.id] < 2);
    GC.poner(host, h`<div class="ancho pagina estrecha"><h1>Terminó el interrogatorio</h1><p class="entrada">${uno(l.length, 'pregunta', 'preguntas')} en ${GC.minutos(s.usado / 1000)}. Ahora compara con las respuestas modelo.</p>
<section id="com-res" class="resumen-sala">${resumen()}</section>
<ol class="revision-sala">${l.map((o, i) => h`<li data-m="${o.m}"><p class="articulo-cab"><span class="emblema">${o.ced.t}</span>${GC.puntos(o.q.n)}${s.tiempos[o.id] ? h`<span>${GC.reloj(s.tiempos[o.id] * 1000)} min</span>` : ''}</p><h2>${o.q.q}</h2>${GC.modelo(o)}${GC.autoevaluar(o.id, 's')}</li>`)}</ol>
<div class="fila"><button type="button" class="boton" data-a="com-otra">Preparar otro simulacro</button><button type="button" class="boton suave" id="com-flojas" data-a="com-flojas" ${flojas ? '' : GC.crudo('hidden')}>Practicar las que no salieron</button><a class="enlace" href="#progreso">Ver mi progreso</a></div>
<p class="menor">Es tu propia evaluación. No equivale a la calificación de una comisión.</p></div>`);
    // Solo se muestran como marcadas las que se evaluaron en este simulacro.
    l.forEach(o => document.querySelectorAll(`[data-a=marcar][data-id="${o.id}"]`).forEach(b => b.setAttribute('aria-pressed', String(s.notas[o.id] === +b.dataset.g))));
  }
  GC.al('simulacro-marca', () => {
    const s = S();
    document.querySelectorAll('.revision-sala .notas').forEach(n => { const b = n.querySelector('[aria-pressed=true]'), id = n.firstElementChild.dataset.id; if (b) s.notas[id] = +b.dataset.g; else delete s.notas[id]; });
    A.guardar('simulacro');
    GC.poner($('com-res'), resumen());
    $('com-flojas').hidden = !Object.values(s.notas).some(v => v < 2);
  });
  accion('com-otra', () => { E.simulacro = null; A.guardar('simulacro'); ayuda = ''; pintar(); GC.entrar(); });
  accion('com-flojas', () => { const s = S(), ids = s.ids.filter(id => s.notas[id] < 2); GC.ronda.iniciar(ids, 'Después del simulacro'); });

  function pintar() {
    const host = $('vista'), s = S();
    document.body.classList.remove('en-sala');
    if (!s) preparar(host); else if (s.fase === 'curso') sala(host); else revision(host);
  }
  GC.vistas.comision = {
    titulo: 'Ante la comisión',
    dibujar() {
      const s = S();
      // Al volver de una recarga, el simulacro queda en pausa: el tiempo fuera no cuenta.
      if (s?.fase === 'curso' && !s.pausa && !tic) { s.usado = Math.min(usado(s), s.usado + 36e5); s.pausa = s.usado > 3000; if (!s.pausa) s.desde = Date.now(); }
      pintar();
      clearInterval(tic);
      tic = setInterval(() => { if (corre()) marcar(); }, 500);
    },
    alSalir() {
      const s = S();
      if (corre()) { anotarTiempo(); s.usado = usado(s); s.pausa = true; A.guardar('simulacro'); }
      clearInterval(tic); tic = null;
      document.body.classList.remove('en-sala');
    }
  };
  // Cerrar la pestaña también pausa.
  window.addEventListener('pagehide', () => { const s = S(); if (corre()) { s.usado = usado(s); s.pausa = true; A.guardar('simulacro'); } });
  window.addEventListener('pageshow', e => { if (e.persisted && GC.ruta?.vista === 'comision') pintar(); });
})();
