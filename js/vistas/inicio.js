/* Grado Chile · Inicio · CC BY-NC 4.0
   La portada vive en index.html. Con actividad guardada, Inicio muestra el escritorio. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno } = GC;

  // ---------- Portada ----------
  let muestra = null;
  function demo() {
    const l = GC.preguntas.filter(o => o.q.n === 'B' && o !== muestra);
    muestra = l[Math.floor(Math.random() * l.length)];
    const o = muestra;
    $('demo').dataset.m = o.m;
    GC.poner($('demo'), h`<p class="menor">${GC.materias.get(o.m).name}, ${o.ced.t}</p>
<h3 id="demo-q">${o.q.q}</h3>
<div class="fila"><button type="button" class="boton suave" data-a="demo-ver" aria-expanded="false" aria-controls="demo-r">Ver la idea clave</button><a class="boton" href="${GC.rutaPregunta(o)}">Practicar esta cédula</a></div>
<div id="demo-r" hidden><p class="clave">${o.q.r}</p><p class="normas">${o.q.art}</p><button type="button" class="enlace" data-a="demo-otra">Probar con otra pregunta</button></div>`);
  }
  GC.accion('demo-ver', b => {
    const r = $('demo-r'), abre = r.hidden;
    r.hidden = !abre;
    b.setAttribute('aria-expanded', String(abre));
    b.textContent = abre ? 'Ocultar la idea clave' : 'Ver la idea clave';
    if (abre) GC.animar(r, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }]);
  });
  GC.accion('demo-otra', () => { demo(); GC.enfocar('#demo-q'); });
  function puertas() {
    GC.poner($('puertas'), [...GC.materias.values()].map(m => {
      const c = [...GC.cedulas.values()].filter(c => c.m === m.id), n = c.reduce((a, c) => a + c.preguntas.length, 0);
      return h`<a class="puerta" data-m="${m.id}" href="#biblioteca?m=${m.id}"><b>${m.name}</b><span>${uno(c.length, 'cédula', 'cédulas')} y ${uno(n, 'pregunta', 'preguntas')}</span><small>${GC.lista.format([...GC.areas.values()].filter(a => a.m === m.id).map(a => GC.minuscula(a.name)))}</small></a>`;
    }));
  }

  // ---------- Escritorio ----------
  function escritorio(host) {
    const E = GC.E, u = GC.ultima(), vence = GC.pendientes(), flojos = GC.reforzar();
    const recs = GC.recomendar(), sugerida = recs.find(r => r.tipo !== 'fichas');
    const plan = GC.plan?.hoy();
    const sigue = u && !u.completa;
    const volumen = sigue ? h`<article class="tapa volumen" data-m="${u.ced.m}">
<p class="tapa-materia">${GC.materias.get(u.ced.m).name}</p>
<h2>${u.ced.t}</h2>
<p class="volumen-pregunta">${u.o.q.q}</p>
${GC.pasos(u.ced.preguntas, u.o)}
<div class="volumen-pie"><a class="boton claro" href="${GC.rutaPregunta(u.o)}">Continuar mi estudio</a><span>Pregunta ${u.o.i + 1} de ${u.ced.preguntas.length}</span></div></article>`
      : h`<article class="tapa volumen" ${sugerida.m ? h`data-m="${sugerida.m}"` : ''}>
<p class="tapa-materia">${u ? 'Terminaste ' + u.ced.t : 'Para seguir'}</p>
<h2>${sugerida.titulo}</h2>
<p class="volumen-pregunta">${sugerida.porque}</p>
<div class="volumen-pie"><button type="button" class="boton claro" data-a="seguir-recomendacion" data-tipo="${sugerida.tipo}">${sugerida.boton}</button><span>Unos ${GC.minutos(sugerida.seg)}</span></div></article>`;
    const prox = Object.values(E.fichas).map(r => r.due).filter(d => d > GC.dia()).sort()[0];
    GC.poner(host, h`<div class="ancho escritorio">
<div class="escritorio-cab"><div><h1>Continuemos donde quedaste.</h1>${E.progreso.on ? '' : h`<p class="menor">El guardado está apagado: esto dura hasta que cierres la página. <a href="#preferencias/progreso">Activar guardado</a></p>`}</div>${GC.escena('inicio-estudio')}</div>
<div class="escritorio-cuerpo">${volumen}
<div class="agenda">
<section><h2>Repasos de hoy</h2>${vence.length
      ? h`<p><b class="cifra">${vence.length}</b> ${vence.length === 1 ? 'flashcard pendiente' : 'flashcards pendientes'}, unos ${GC.minutos(vence.length * GC.costo.ficha)}.</p><button type="button" class="boton" data-a="fichas-pendientes">Repasar lo pendiente</button>`
      : h`<p>No tienes flashcards pendientes.${prox ? ' Las próximas vuelven ' + GC.cuando(prox) + '.' : ''}</p>${sigue && sugerida.tipo !== 'cedula' ? h`<p class="menor">${sugerida.porque}</p><button type="button" class="boton suave" data-a="seguir-recomendacion" data-tipo="${sugerida.tipo}">${sugerida.boton}</button>` : h`<button type="button" class="boton suave" data-a="fichas-nuevas">Repasar fichas nuevas</button>`}`}</section>
${plan ? h`<section><h2>Tu plan para hoy</h2>${plan}</section>` : ''}
${flojos.length ? h`<section><h2>Conviene reforzar</h2><ul class="renglones">${flojos.map(r => h`<li><button type="button" class="renglon" data-a="practicar-area" data-id="${r.a.id}"><span>${r.a.name}</span><span class="menor">${r.sabe} de ${r.hechas} sabidas</span></button></li>`)}</ul></section>` : ''}
<section><h2>Elegir otra materia</h2><ul class="renglones">${[...GC.materias.values()].map(m => { const x = GC.medir(GC.preguntas.filter(o => o.m === m.id)); return h`<li><a class="renglon" data-m="${m.id}" href="#biblioteca?m=${m.id}"><span class="emblema">${m.name}</span><span class="menor">${x.hechas} de ${x.total}</span></a></li>`; })}</ul></section>
</div></div>
<p class="menor pie-vista">Los minutos son aproximados: 45 segundos por ficha y entre 3 y 5 minutos por pregunta. <a href="#portada">Ver la portada</a></p></div>`);
  }
  GC.accion('fichas-pendientes', () => GC.fichas.iniciar({ order: 'due', subject: 'all' }));
  GC.accion('fichas-nuevas', () => GC.fichas.iniciar({ order: 'auto', subject: 'all' }));
  GC.accion('practicar-area', b => {
    const l = GC.preguntas.filter(o => o.area === b.dataset.id), g = GC.E.progreso.g;
    GC.ronda.iniciar(l.sort((a, c) => (g[a.id] ?? 1.5) - (g[c.id] ?? 1.5)).slice(0, 10).map(o => o.id), GC.areas.get(b.dataset.id).name);
  });

  GC.vistas.inicio = {
    titulo: null,
    portada: () => !GC.almacen.hayActividad(),
    dibujar: escritorio
  };
  GC.vistas.portada = { titulo: null, portada: () => true };
  puertas();
  demo();
})();
