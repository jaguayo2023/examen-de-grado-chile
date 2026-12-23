/* Grado Chile · Progreso · CC BY-NC 4.0
   Cobertura, dominio y actividad son cosas distintas y se muestran por separado. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E;
  let filtro = '', tiempo = 20, cal = { modo: 'mes', ancla: 0 }, elegido = null, verSes = 5;
  const pasa = o => !filtro || o.m === filtro;
  const deDia = ids => ids.filter(id => pasa(GC.porId.get(id.replace(/^fc:/, ''))));
  const cuenta = d => deDia(E.dias[d] || []).length;

  function recomendacion() {
    const [r, ...otras] = GC.recomendar(tiempo);
    return h`<div class="recomienda tapa" ${r.m ? h`data-m="${r.m}"` : ''}><div><h2>${r.titulo}</h2><p>${r.porque}</p><p class="menor">Unos ${GC.minutos(r.seg)}.</p></div><button type="button" class="boton claro" data-a="seguir-recomendacion" data-tipo="${r.tipo}" data-min="${tiempo}">${r.boton}</button></div>
<div class="fila recomienda-pie"><label class="campo en-linea"><span>Tengo</span><select id="pg-tiempo">${[10, 20, 40, 60].map(n => h`<option value="${n}" ${tiempo === n ? GC.crudo('selected') : ''}>${n} minutos</option>`)}</select></label>
${otras.slice(0, 2).map(x => h`<button type="button" class="enlace" data-a="seguir-recomendacion" data-tipo="${x.tipo}" data-min="${tiempo}">${x.titulo}</button>`)}</div>
<details class="plegado"><summary>Cómo elegimos la sugerencia</summary><p>Seguimos siempre este orden: 1) flashcards con fecha vencida, 2) la cédula que dejaste a medias, 3) las preguntas que marcaste «a medias» o «no la sabía», de la más básica a la más difícil, y 4) la materia que menos has cubierto. El tiempo que indiques define cuántas caben: 45 segundos por ficha y entre 3 y 5 minutos por pregunta, según su dificultad.</p></details>`;
  }
  function materias() {
    return [...GC.materias.values()].filter(m => !filtro || m.id === filtro).map(m => {
      const x = GC.medir(GC.preguntas.filter(o => o.m === m.id)), t = x.total;
      return h`<div class="materia" data-m="${m.id}"><h3 class="emblema">${m.name}</h3>${GC.barra([['listo', x.sabe / t], ['medio', x.medias / t], ['no', x.no / t]], `${m.name}: ${x.sabe} la sabía, ${x.medias} a medias, ${x.no} no la sabía y ${t - x.hechas} sin responder`)}
<p><b>Cobertura ${Math.round(x.cobertura * 100)} %</b>: ${x.hechas} de ${t} respondidas. ${x.dominio === null ? h`<span class="menor">Dominio: faltan respuestas para estimarlo (${x.hechas} de ${GC.MIN_DOMINIO}).</span>` : h`<b>Dominio ${Math.round(x.dominio * 100)} %</b> de lo respondido.`}</p></div>`;
    });
  }
  function semanas() {
    const hoy = new Date(), l = [], lunes = -((hoy.getDay() + 6) % 7);
    for (let s = 7; s >= 0; s--) { let n = 0, dias = 0; for (let d = 0; d < 7; d++) { const c = cuenta(GC.dia(hoy, lunes - s * 7 + d)); n += c; dias += c ? 1 : 0; } l.push({ ini: GC.dia(hoy, lunes - s * 7), n, dias, esta: !s }); }
    const max = Math.max(...l.map(x => x.n)), a = l[7].n, b = l[6].n;
    if (!max) return h`<p class="menor">Sin actividad en las últimas ocho semanas.</p>`;
    return h`<p>Esta semana llevas ${uno(a, 'repaso', 'repasos')} en ${uno(l[7].dias, 'día', 'días')}. La anterior ${b ? 'fueron ' + b : 'no hubo registro'}.</p>
<ol class="semanas" style="--max:${max}">${l.map(x => h`<li ${x.esta ? GC.crudo('class="esta"') : ''} title="Semana del ${GC.fechaCorta(x.ini)}: ${uno(x.n, 'repaso', 'repasos')} en ${uno(x.dias, 'día', 'días')}"><span class="sem-n">${x.n}</span><i style="--v:${x.n}"></i><span class="sem-f">${x.esta ? 'Esta' : GC.fechaCorta(x.ini)}</span></li>`)}</ol>`;
  }
  function calendario() {
    const hoy = new Date(), mes = cal.modo === 'mes';
    let ini, n, titulo, m0;
    if (mes) {
      const p = new Date(hoy.getFullYear(), hoy.getMonth() + cal.ancla, 1, 12);
      m0 = p.getMonth(); titulo = GC.mes(p);
      ini = new Date(p); ini.setDate(1 - (p.getDay() + 6) % 7);
      const ult = new Date(p.getFullYear(), m0 + 1, 0, 12);
      n = Math.ceil(((p.getDay() + 6) % 7 + ult.getDate()) / 7) * 7;
    } else { ini = new Date(hoy); ini.setDate(hoy.getDate() - (hoy.getDay() + 6) % 7 + cal.ancla * 7); n = 7; titulo = 'Semana del ' + GC.fechaCorta(ini); }
    const k = GC.dia(), celdas = [];
    let dias = 0;
    for (let i = 0; i < n; i++) {
      const d = GC.dia(ini, i), c = cuenta(d), f = new Date(d + 'T12:00:00'), fuera = mes && f.getMonth() !== m0;
      if (c && !fuera) dias++;
      celdas.push(h`<td>${fuera ? '' : d > k ? h`<span class="dia futuro">${f.getDate()}</span>` : h`<button type="button" class="dia" data-a="cal-dia" data-d="${d}" data-c="${c > 9 ? 4 : c > 4 ? 3 : c > 1 ? 2 : c}" aria-pressed="${elegido === d}" aria-label="${GC.fechaLarga(d)}: ${uno(c, 'repaso', 'repasos')}" ${d === k ? GC.crudo('aria-current="date"') : ''}>${f.getDate()}</button>`}</td>`);
    }
    const filas = []; for (let i = 0; i < n; i += 7) filas.push(h`<tr>${celdas.slice(i, i + 7)}</tr>`);
    const r = GC.racha();
    return h`<div class="fila cal-cab"><div class="segmento" role="radiogroup" aria-label="Vista del calendario">${[['semana', 'Semana'], ['mes', 'Mes']].map(([v, t]) => h`<label><input type="radio" name="cal-modo" value="${v}" ${cal.modo === v ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div>
<div class="cal-nav"><button type="button" class="boton suave solo" data-a="cal-ir" data-v="-1" aria-label="Anterior">${GC.icono('anterior')}</button><b id="cal-t">${titulo}</b><button type="button" class="boton suave solo" data-a="cal-ir" data-v="1" aria-label="Siguiente" ${cal.ancla >= 0 ? GC.crudo('disabled') : ''}>${GC.icono('siguiente')}</button></div></div>
<table class="calendario" aria-labelledby="cal-t"><thead><tr>${[['lunes', 'L'], ['martes', 'M'], ['miércoles', 'M'], ['jueves', 'J'], ['viernes', 'V'], ['sábado', 'S'], ['domingo', 'D']].map(([l, c]) => h`<th scope="col"><abbr title="${l}">${c}</abbr></th>`)}</tr></thead><tbody>${filas}</tbody></table>
<p id="cal-detalle" role="status">${elegido ? detalle(elegido) : (mes ? 'Este mes' : 'Esta semana') + ' estudiaste ' + uno(dias, 'día', 'días') + (r > 1 ? '. Llevas ' + r + ' días seguidos' : '') + '.'}</p>
<p class="menor escala" aria-hidden="true">Menos <i data-c="0"></i><i data-c="1"></i><i data-c="2"></i><i data-c="3"></i><i data-c="4"></i> Más</p>`;
  }
  function detalle(d) {
    const ids = deDia(E.dias[d] || []), f = ids.filter(x => x.startsWith('fc:')).length, p = ids.length - f;
    const t = GC.fechaLarga(d);
    return t[0].toUpperCase() + t.slice(1) + ': ' + (ids.length ? [p && uno(p, 'pregunta', 'preguntas'), f && uno(f, 'flashcard', 'flashcards')].filter(Boolean).join(' y ') + '.' : 'sin registro.');
  }
  const TIPO = { c: 'Cédula', r: 'Ronda', f: 'Flashcards', s: 'Simulacro' };
  function historial() {
    const l = GC.sesiones(pasa);
    if (!l.length) return h`<p class="menor">Tus sesiones aparecerán aquí desde ahora. ${Object.keys(E.dias).length ? 'La actividad anterior sigue en el calendario.' : ''}</p>`;
    const nota = e => e[2] === 'f' ? ['Otra vez', 'Me costó', 'Bien', 'Fácil'][e[3]] : ['No la sabía', 'A medias', 'La sabía'][e[3]];
    return h`<ul class="sesiones">${l.slice(0, verSes).map(s => { const min = (s.fin - s.ini) / 1000, bien = s.entradas.filter(e => e[3] === (e[2] === 'f' ? 3 : 2) || (e[2] === 'f' && e[3] === 2)).length; return h`<li><details><summary><span><b>${GC.fechaLarga(new Date(s.ini))}</b>, ${GC.hora(new Date(s.ini))}</span><span class="menor">${GC.lista.format([...new Set(s.entradas.map(e => TIPO[e[2]]))])}: ${uno(s.entradas.length, 'respuesta', 'respuestas')}, ${bien} bien${min >= 60 ? ', ' + GC.minutos(min) : ''}</span></summary>
<ul class="respuestas">${s.entradas.slice(-40).map(e => { const o = GC.porId.get(e[1]); return h`<li><a href="#biblioteca/${o.ced.id}/${o.i + 1}">${o.q.q}</a><span class="menor">${nota(e)}${e[4] !== undefined ? ', coincidencia ' + e[4] + ' %' : ''}</span></li>`; })}</ul></details></li>`; })}</ul>${l.length > verSes ? h`<button type="button" class="boton suave chico" data-a="mas-sesiones">Ver más sesiones</button>` : ''}`;
  }
  function proximos() {
    const n = {}, hoy = GC.dia(), tope = GC.dia(new Date(), 14);
    let lejos = 0;
    for (const [id, r] of Object.entries(E.fichas)) if (r.due > hoy && pasa(GC.porId.get(id))) { if (r.due <= tope) n[r.due] = (n[r.due] || 0) + 1; else lejos++; }
    const l = Object.entries(n).sort();
    if (!l.length && !lejos) return h`<p class="menor">Cuando valores flashcards, aquí verás qué días vuelven.</p>`;
    return h`${l.length ? h`<ul class="guia-puntos">${l.map(([d, c]) => h`<li><span class="guia-t">${d === GC.dia(new Date(), 1) ? 'Mañana' : GC.fechaLarga(d)}</span><span class="guia-n">${uno(c, 'ficha', 'fichas')}</span></li>`)}</ul>` : ''}${lejos ? h`<p class="menor">${uno(lejos, 'ficha vuelve', 'fichas vuelven')} después de dos semanas.</p>` : ''}`;
  }
  const seccion = (id, t, c, extra = '') => h`<section class="bloque" id="pg-${id}" aria-labelledby="pgt-${id}"><h2 id="pgt-${id}" tabindex="-1">${t}</h2>${extra}<div id="pgc-${id}">${c}</div></section>`;
  function vacio(host) {
    GC.poner(host, h`<div class="ancho pagina cierre">${GC.escena('inicio-estudio')}<h1>Tu avance parte con la primera pregunta</h1><p class="entrada">Responde, compara con el modelo y marca cómo te fue. Aquí verás qué estudiar después, cuánto has cubierto y qué conviene reforzar.</p><div class="fila centro"><button type="button" class="boton" data-a="primera-pregunta">Responder una pregunta</button><a class="boton suave" href="#plan">Armar un plan de estudio</a></div><p class="menor">¿Ya estudiabas en otro dispositivo? <a href="#preferencias/respaldo">Importa tu progreso</a>.</p></div>`);
  }
  accion('primera-pregunta', () => { location.hash = GC.rutaPregunta(GC.ultima()?.o || GC.preguntas[0]); });
  function pintar(host) {
    if (!Object.keys(E.progreso.g).length && !Object.keys(E.fichas).length && !Object.keys(E.dias).length) { vacio(host); return; }
    const lista = GC.preguntas.filter(pasa), due = GC.pendientes(lista), flojos = GC.reforzar(lista), min = E.bloques?.dia === GC.dia() ? E.bloques.min : 0;
    GC.poner(host, h`<div class="ancho pagina progreso"><div class="cab cab-fila"><h1>Progreso</h1><a class="boton suave" href="#plan">${GC.icono('calendario')}${E.plan ? 'Mi plan de estudio' : 'Armar un plan'}</a></div>
${E.progreso.on ? '' : h`<p class="franja">Tu progreso no se está guardando: se pierde al cerrar la página. <a href="#preferencias/progreso">Activar guardado</a></p>`}
<section aria-label="Próxima sesión recomendada" id="pg-rec">${recomendacion()}</section>
<div class="fila pg-filtro"><label class="campo en-linea"><span>Ver</span><select id="pg-m"><option value="">Todas las materias</option>${[...GC.materias.values()].map(m => h`<option value="${m.id}" ${filtro === m.id ? GC.crudo('selected') : ''}>${m.name}</option>`)}</select></label></div>
${seccion('hoy', 'Repasos pendientes para hoy', due.length ? h`<p>${uno(due.length, 'flashcard espera', 'flashcards esperan')} tu repaso.</p><ul class="lista-corta">${due.slice(0, 4).map(o => h`<li data-m="${o.m}"><span class="emblema">${o.q.q}</span></li>`)}</ul>${due.length > 4 ? h`<p class="menor">Y ${due.length - 4} más.</p>` : ''}<button type="button" class="boton" data-a="pg-repasar">Repasar</button>` : h`<p>Estás al día${filtro ? ' en esta materia' : ''}. ${min ? 'Hoy llevas ' + uno(min, 'minuto', 'minutos') + ' con el temporizador.' : ''}</p>`)}
${seccion('materias', 'Avance por materia', materias(), h`<p class="leyenda"><span data-t="listo">La sabía</span><span data-t="medio">A medias</span><span data-t="no">No la sabía</span></p>`)}
${seccion('reforzar', 'Temas que conviene reforzar', flojos.length ? h`<ul class="renglones">${flojos.map(r => h`<li><button type="button" class="renglon" data-m="${r.a.m}" data-a="practicar-area" data-id="${r.a.id}"><span class="emblema">${r.a.name}</span><span class="menor">${r.sabe} la sabía, ${r.medias} a medias, ${r.no} no la sabía</span></button></li>`)}</ul>` : h`<p class="menor">Ningún tema aparece débil todavía. Se necesitan al menos dos preguntas marcadas en un tema para evaluarlo.</p>`)}
<div class="pg-dos">${seccion('semanas', 'Evolución semanal', semanas())}
${seccion('calendario', 'Calendario de actividad', calendario())}</div>
<div class="pg-dos ancha">${seccion('sesiones', 'Historial de sesiones', historial())}
${seccion('proximos', 'Próximos repasos', proximos())}</div>
<details class="plegado"><summary>Qué significa cada indicador</summary><ul class="ayuda"><li><b>Cobertura.</b> Cuántas preguntas del banco has respondido y marcado al menos una vez.</li><li><b>Dominio.</b> Solo sobre lo que ya respondiste: «La sabía» vale 1, «A medias» vale medio y «No la sabía», cero. Se muestra desde ${GC.MIN_DOMINIO} respuestas, porque con menos engaña.</li><li><b>Actividad.</b> Preguntas y flashcards distintas que trabajaste cada día. No mide cuánto sabes.</li><li><b>Sesión.</b> Respuestas con menos de 30 minutos entre una y otra. La duración va de la primera a la última.</li></ul></details></div>`);
  }
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'pg-m') { filtro = t.value; pintar($('vista')); GC.enfocar('#pg-m'); GC.decir('Mostrando ' + t.selectedOptions[0].text.toLowerCase() + '.'); }
    if (t.id === 'pg-tiempo') { tiempo = +t.value; GC.poner($('pg-rec'), recomendacion()); GC.enfocar('#pg-tiempo'); GC.decir('Sugerencia: ' + GC.recomendar(tiempo)[0].titulo + '.'); }
    if (t.name === 'cal-modo') { cal = { modo: t.value, ancla: 0 }; elegido = null; GC.poner($('pgc-calendario'), calendario()); GC.enfocar('[name=cal-modo]:checked'); }
  });
  accion('cal-ir', b => { cal.ancla += +b.dataset.v; elegido = null; GC.poner($('pgc-calendario'), calendario()); const x = document.querySelector(`[data-a=cal-ir][data-v="${b.dataset.v}"]`); GC.enfocar(x.disabled ? '[data-a=cal-ir][data-v="-1"]' : x); GC.decir($('cal-t').textContent); });
  accion('cal-dia', b => { elegido = b.dataset.d; document.querySelectorAll('.dia[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $('cal-detalle').textContent = detalle(elegido); });
  accion('mas-sesiones', () => { const n = verSes; verSes += 10; GC.poner($('pgc-sesiones'), historial()); GC.enfocar(document.querySelectorAll('.sesiones > li > details > summary')[n]); });
  accion('pg-repasar', () => GC.fichas.iniciar({ order: 'due', subject: filtro || 'all' }));
  GC.vistas.progreso = { titulo: 'Progreso', dibujar(host) { cal = { modo: 'mes', ancla: 0 }; elegido = null; verSes = 5; pintar(host); } };
})();
