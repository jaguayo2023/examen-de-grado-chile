/* Grado Chile · Biblioteca · CC BY-NC 4.0
   Consulta y lectura. Nada de lo que se haga aquí cambia marcas, dominio ni fechas de repaso. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E;
  const estados = { '': 'Todas', favoritas: 'Favoritas', pendientes: 'Sin responder', falladas: 'Falladas o a medias', cuestan: 'Las que más me cuestan' };
  let F = { q: '', m: '', n: '', e: '' };
  const dir = () => { const p = new URLSearchParams(Object.entries(F).filter(([, v]) => v)); return '#biblioteca' + (p.size ? '?' + p : ''); };
  const estado = o => { const g = E.progreso.g[o.id]; return g === undefined ? ['', 'Sin responder'] : [['no', 'No la sabía'], ['medio', 'A medias'], ['listo', 'La sabía']][g]; };
  const sello = o => { const [k, t] = estado(o); return k ? h`<span class="sello" data-g="${k}">${GC.icono(k)}${t}</span>` : ''; };
  const favorita = GC.botonFavorita = (tipo, id, nombre) => { const si = E.favoritas[tipo].includes(id); return h`<button type="button" class="fav" data-a="favorita" data-tipo="${tipo}" data-id="${id}" aria-pressed="${si}">${GC.icono('marca')}<span class="fav-t">${si ? 'Guardada' : 'Guardar'}</span><span class="solo-voz"> ${nombre}</span></button>`; };
  accion('favorita', b => {
    const si = GC.almacen.favorita(b.dataset.tipo, b.dataset.id);
    document.querySelectorAll(`[data-a=favorita][data-tipo="${b.dataset.tipo}"][data-id="${b.dataset.id}"]`).forEach(x => { x.setAttribute('aria-pressed', String(si)); x.querySelector('.fav-t').textContent = si ? 'Guardada' : 'Guardar'; });
    GC.animar(b.querySelector('svg'), [{ transform: 'scale(.7)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 240 });
    GC.decir(si ? 'Guardada en favoritas.' : 'Quitada de favoritas.');
  });

  // Árbol de materias, temas y cédulas. Sirve para la Biblioteca y para Practicar.
  GC.arbol = (actual, ruta, ceds = [...GC.cedulas.values()]) => [...GC.materias.values()].map(m => {
    const de = ceds.filter(c => c.m === m.id);
    return de.length ? h`<div class="arbol" data-m="${m.id}"><h3 class="emblema">${m.name}</h3>${[...GC.areas.values()].filter(a => a.m === m.id && de.some(c => c.area === a)).map(a => h`<p class="arbol-tema" id="tema-${ruta}-${a.id}">${a.name}</p><ul aria-labelledby="tema-${ruta}-${a.id}">${de.filter(c => c.area === a).map(c => { const x = GC.medir(c.preguntas); return h`<li><a href="#${ruta}/${c.id}" ${c.id === actual ? GC.crudo('aria-current="page"') : ''}><span>${c.t}</span>${x.hechas ? h`<span class="menor" title="Respondidas">${x.hechas}/${x.total}<span class="solo-voz"> respondidas</span></span>` : ''}</a></li>`; })}</ul>`)}</div>` : '';
  });

  // ---------- Índice y resultados ----------
  const filtra = l => {
    const cuesta = F.e === 'cuestan' && GC.cuestan();
    return l.filter(o => (!F.m || o.m === F.m) && (!F.n || o.q.n === F.n) &&
      (!F.e || (F.e === 'favoritas' ? E.favoritas.q.includes(o.id) : F.e === 'pendientes' ? E.progreso.g[o.id] === undefined : F.e === 'falladas' ? E.progreso.g[o.id] < 2 : cuesta.has(o.id))));
  };
  function indice() {
    const mats = [...GC.materias.values()].filter(m => !F.m || m.id === F.m);
    return h`<div class="codigo">${mats.map(m => h`<section data-m="${m.id}" aria-labelledby="ind-${m.id}"><div class="codigo-tapa tapa"><h2 id="ind-${m.id}" class="emblema">${m.name}</h2><p>${m.codes}</p></div>
${[...GC.areas.values()].filter(a => a.m === m.id).map(a => h`<h3>${a.name}</h3><ul class="guia-puntos">${[...GC.cedulas.values()].filter(c => c.area === a).map(c => { const x = GC.medir(c.preguntas); return h`<li><a href="#biblioteca/${c.id}"><span class="guia-t">${E.favoritas.c.includes(c.id) ? h`${GC.icono('marca', 'llena')}<span class="solo-voz">Favorita: </span>` : ''}${c.t}</span><span class="guia-n">${x.hechas ? h`<span class="menor">${x.hechas} de </span>` : ''}${x.total}<span class="solo-voz"> ${x.hechas ? 'respondidas' : 'preguntas'}</span></span></a></li>`; })}</ul>`)}</section>`)}</div>`;
  }
  const porPagina = 40;
  let tope = porPagina;
  function resultados() {
    const b = GC.buscar(F.q), activo = b || F.n || F.e;
    const favCed = F.e === 'favoritas' && !F.q && !F.n ? E.favoritas.c.map(id => GC.cedulas.get(id)).filter(c => !F.m || c.m === F.m) : [];
    if (!activo) return { html: indice(), texto: '' };
    const l = filtra(b ? b.lista : GC.preguntas), citan = b?.articulo ? filtra(b.lista.slice(0, b.citan)).length : 0;
    let texto = l.length ? uno(l.length, 'pregunta', 'preguntas') : 'Ninguna pregunta coincide.';
    if (b?.articulo && l.length && citan === l.length) texto = `${uno(citan, 'pregunta cita', 'preguntas citan')} el ${b.articulo}.`;
    else if (b?.articulo && l.length) texto += citan ? `. ${uno(citan, 'cita', 'citan')} el ${b.articulo}${l.length > citan ? ' y el resto lo menciona' : ''}` : `. Mencionan ese número, pero no citan el ${b.articulo}`;
    if (favCed.length) texto = uno(favCed.length, 'cédula', 'cédulas') + ' y ' + uno(l.length, 'pregunta', 'preguntas');
    const vacio = { favoritas: 'Aún no guardas favoritas. Usa «Guardar» en una pregunta o cédula y aparecerá aquí.', falladas: 'No tienes preguntas falladas con estos filtros.', cuestan: 'Aquí aparecen las preguntas que has fallado dos veces o más.', pendientes: 'Ya respondiste todas las preguntas de esta selección.' };
    const html = !l.length && !favCed.length ? h`<div class="vacio"><p>${F.e && !F.q ? vacio[F.e] : 'Prueba con otra palabra, con el número de un artículo o quitando un filtro.'}</p><button type="button" class="boton suave" data-a="bib-limpiar">Quitar filtros</button></div>`
      : h`${favCed.length ? h`<h2 class="res-tit">Cédulas guardadas</h2><ul class="guia-puntos">${favCed.map(c => h`<li><a href="#biblioteca/${c.id}"><span class="guia-t">${c.t}</span><span class="guia-n">${c.preguntas.length}</span></a></li>`)}</ul>` : ''}
${l.length ? h`${favCed.length ? h`<h2 class="res-tit">Preguntas guardadas</h2>` : ''}<div class="fila res-acc"><button type="button" class="boton suave" data-a="bib-practicar">Practicar ${l.length > 30 ? 'las primeras 30' : l.length === 1 ? 'esta pregunta' : 'estas ' + l.length}</button></div>
<ul class="resultados">${l.slice(0, tope).map(o => h`<li data-m="${o.m}"><a href="#biblioteca/${o.ced.id}/${o.i + 1}"><span class="res-q">${GC.resaltar(o.q.q, b?.palabras)}</span></a><p class="res-r">${GC.resaltar(o.q.r, b?.palabras)}</p><p class="res-pie"><span class="emblema">${o.ced.t}</span>${GC.puntos(o.q.n)}<span class="normas">${o.q.art}</span>${sello(o)}</p></li>`)}</ul>
${l.length > tope ? h`<button type="button" class="boton suave" data-a="bib-mas">Mostrar ${Math.min(porPagina, l.length - tope)} más</button>` : ''}` : ''}`;
    return { html, texto, l };
  }
  function pintar(avisa) {
    const r = resultados();
    GC.poner($('bib-res'), r.html);
    $('bib-n').textContent = r.texto;
    $('bib-limpiar').hidden = !(F.q || F.m || F.n || F.e);
    history.replaceState(null, '', dir());
    if (avisa) GC.decir(r.texto || 'Índice completo.');
  }
  const elegir = (k, etiqueta, ops) => h`<label class="campo"><span>${etiqueta}</span><select name="bib-${k}">${ops.map(([v, t]) => h`<option value="${v}" ${F[k] === v ? GC.crudo('selected') : ''}>${t}</option>`)}</select></label>`;
  function catalogo(host) {
    GC.poner(host, h`<div class="ancho pagina biblioteca">
<div class="cab"><h1>Biblioteca</h1><p class="entrada">Lee las cédulas con sus respuestas y normas. Leer aquí no cambia tu progreso.</p></div>
<form class="buscador" role="search" data-form="bib"><label class="campo ancha"><span>Buscar por palabra o artículo</span><span class="con-icono">${GC.icono('buscar')}<input type="search" name="bib-q" value="${F.q}" placeholder="Ej.: nulidad absoluta, art. 1489 CC…" autocomplete="off" spellcheck="false" enterkeyhint="search"></span></label>
${elegir('m', 'Materia', [['', 'Todas'], ...[...GC.materias.values()].map(m => [m.id, m.corto])])}
${elegir('n', 'Dificultad', [['', 'Todas'], ...Object.entries(GC.nivel)])}
${elegir('e', 'Mi progreso', Object.entries(estados))}</form>
<div class="fila bib-info"><p id="bib-n" class="menor"></p><button type="button" class="enlace" id="bib-limpiar" data-a="bib-limpiar" hidden>Quitar filtros</button></div>
<div id="bib-res"></div></div>`);
    pintar();
  }
  let espera;
  document.addEventListener('input', e => {
    if (e.target.name !== 'bib-q') return;
    F.q = e.target.value; tope = porPagina;
    clearTimeout(espera);
    espera = setTimeout(() => $('bib-res') && pintar(true), 160);
  });
  document.addEventListener('change', e => { const k = /^bib-([mne])$/.exec(e.target.name || ''); if (k) { F[k[1]] = e.target.value; tope = porPagina; pintar(true); } });
  document.addEventListener('submit', e => { if (e.target.dataset.form === 'bib') { e.preventDefault(); clearTimeout(espera); pintar(true); } });
  accion('bib-limpiar', () => { F = { q: '', m: '', n: '', e: '' }; catalogo($('vista')); GC.enfocar('[name=bib-q]'); GC.decir('Filtros quitados.'); });
  accion('bib-mas', () => { const n = tope; tope += porPagina; pintar(); GC.enfocar($('bib-res').querySelectorAll('.resultados a')[n]); });
  accion('bib-practicar', () => GC.ronda.iniciar(resultados().l.slice(0, 30).map(o => o.id), 'Selección de la Biblioteca'));

  // ---------- Lectura de una cédula ----------
  let tapar = false;
  function lectura(host, c) {
    const todas = [...GC.cedulas.values()], i = todas.indexOf(c), ant = todas[i - 1], sig = todas[i + 1];
    GC.poner(host, h`<div class="ancho pagina con-indice" data-indice="${GC.pref.indice ? 'si' : 'no'}">
${GC.indiceLateral('biblioteca', c.id)}
<article class="lectura" data-m="${c.m}">
<p class="migas"><a href="#biblioteca">Biblioteca</a> <a href="#biblioteca?m=${c.m}">${GC.materias.get(c.m).name}</a> <span>${c.area.name}</span></p>
<header class="tapa lectura-tapa"><h1 class="emblema">${c.t}</h1><p>${uno(c.preguntas.length, 'pregunta', 'preguntas')}, de la base a las repreguntas</p></header>
<div class="fila lectura-acc"><a class="boton" href="#practica/${c.id}">Practicar esta cédula</a>${favorita('c', c.id, 'la cédula ' + c.t)}<button type="button" class="enlace" data-a="tapar" aria-pressed="${tapar}">${tapar ? 'Mostrar respuestas' : 'Ocultar respuestas'}</button></div>
<details class="plegado sumario"><summary>Preguntas de esta cédula</summary><ol>${c.preguntas.map(o => h`<li><a href="#biblioteca/${c.id}/${o.i + 1}">${o.q.q}</a></li>`)}</ol></details>
${c.preguntas.map(o => h`<section class="articulo" id="p-${o.i + 1}" aria-labelledby="pt-${o.i + 1}"><p class="articulo-cab"><span>Pregunta ${o.i + 1}</span>${GC.puntos(o.q.n)}${sello(o)}</p>
<h2 id="pt-${o.i + 1}">${o.q.q}</h2>
<div class="articulo-r" id="r-${o.id}" ${tapar ? GC.crudo('hidden') : ''}><p class="clave">${o.q.r}</p><p class="cuerpo">${o.q.a}</p><p class="normas">${o.q.art}</p></div>
<div class="fila articulo-acc">${tapar ? h`<button type="button" class="boton suave" data-a="destapar" data-id="${o.id}">Ver respuesta</button>` : ''}${favorita('q', o.id, 'la pregunta ' + (o.i + 1))}${GC.escuchar('r-' + o.id)}<a class="enlace" href="${GC.rutaPregunta(o)}">Practicarla<span class="solo-voz">: pregunta ${o.i + 1}</span></a></div></section>`)}
<nav class="vecinas" aria-label="Otras cédulas">${ant ? h`<a href="#biblioteca/${ant.id}">${GC.icono('anterior')}<span><span class="menor">Anterior</span>${ant.t}</span></a>` : h`<span></span>`}${sig ? h`<a href="#biblioteca/${sig.id}"><span><span class="menor">Siguiente</span>${sig.t}</span>${GC.icono('siguiente')}</a>` : ''}</nav>
</article></div>`);
  }
  accion('tapar', () => { tapar = !tapar; lectura($('vista'), GC.cedulas.get(GC.ruta.partes[0])); GC.enfocar('[data-a=tapar]'); GC.decir(tapar ? 'Respuestas ocultas.' : 'Respuestas a la vista.'); });
  accion('destapar', b => { const r = $('r-' + b.dataset.id); r.hidden = false; b.remove(); GC.enfocar(r); GC.animar(r, [{ opacity: 0 }, { opacity: 1 }]); });

  // Índice lateral plegable; en pantallas angostas es un desplegable sobre el contenido.
  GC.indiceLateral = (ruta, actual) => h`<aside class="indice" data-abierto="no" aria-label="Índice de cédulas"><button type="button" class="indice-abre" data-a="indice" aria-controls="indice-cuerpo" aria-expanded="${GC.pref.indice && matchMedia('(min-width: 1000px)').matches}">${GC.icono('lista')}<span>Índice de cédulas</span>${GC.icono('abajo', 'flecha')}</button>
<div id="indice-cuerpo"><label class="campo"><span class="solo-voz">Buscar en el índice</span><span class="con-icono">${GC.icono('buscar')}<input type="search" data-indice-q="${ruta}" data-actual="${actual || ''}" placeholder="Tema o artículo…" autocomplete="off" spellcheck="false"></span></label><nav aria-label="Cédulas" id="indice-lista">${GC.arbol(actual, ruta)}</nav></div></aside>`;
  accion('indice', b => {
    const caja = b.closest('.con-indice'), lado = b.closest('.indice');
    let abre;
    if (matchMedia('(min-width: 1000px)').matches) { abre = caja.dataset.indice !== 'si'; caja.dataset.indice = abre ? 'si' : 'no'; GC.preferir('indice', abre); }
    else { abre = lado.dataset.abierto !== 'si'; lado.dataset.abierto = abre ? 'si' : 'no'; }
    b.setAttribute('aria-expanded', String(abre));
  });
  document.addEventListener('input', e => {
    const ruta = e.target.dataset?.indiceQ;
    if (!ruta) return;
    const r = GC.buscar(e.target.value), ids = r && new Set(r.lista.map(o => o.ced.id));
    const ceds = [...GC.cedulas.values()].filter(c => !ids || ids.has(c.id));
    GC.poner($('indice-lista'), ceds.length ? GC.arbol(e.target.dataset.actual, ruta, ceds) : h`<p class="menor">Ninguna cédula coincide.</p>`);
    GC.decir(ids ? uno(ceds.length, 'cédula coincide', 'cédulas coinciden') : '');
  });

  GC.vistas.biblioteca = {
    titulo: 'Biblioteca',
    dibujar(host, [id], consulta) {
      const c = GC.cedulas.get(id);
      if (c) { this.titulo = c.t; lectura(host, c); return; }
      this.titulo = 'Biblioteca';
      const v = k => consulta.get(k) || '';
      F = { q: v('q'), m: GC.materias.has(v('m')) ? v('m') : '', n: GC.nivel[v('n')] ? v('n') : '', e: v('e') in estados ? v('e') : '' };
      tope = porPagina;
      catalogo(host);
    },
    alEntrar(host, [id, n]) {
      const s = n && $('p-' + n);
      if (!s) return false;
      s.scrollIntoView({ block: 'start' });
      GC.enfocar(s.querySelector('h2'));
      return true;
    }
  };
})();
