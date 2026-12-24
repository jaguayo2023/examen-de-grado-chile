/* Grado Chile · Preferencias, accesibilidad, voz y respaldos · CC BY-NC 4.0
   Se aplican como atributos de <html>. index.html los pone antes del primer pintado. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, accion } = GC, raiz = document.documentElement, A = GC.almacen;
  const kTema = 'grado-chile-tema', kPref = 'grado-chile-preferencias-v1';
  const base = { texto: 100, aire: 'normal', contraste: false, mov: 'sistema', letra: 'editorial', voz: false, atajos: true, enfoque: false, indice: true, modo: 'escribir' };
  const valores = { texto: [100, 112, 125, 140], aire: ['normal', 'amplio'], mov: ['sistema', 'reducido'], letra: ['editorial', 'simple', 'sistema'], modo: ['escribir', 'oral', 'leer'] };
  const P = GC.pref = { ...base };
  try {
    const g = JSON.parse(localStorage.getItem(kPref)) || {};
    for (const k in base) if (valores[k] ? valores[k].includes(g[k]) : typeof g[k] === 'boolean') P[k] = g[k];
  } catch {}
  function aplicar() {
    raiz.style.fontSize = P.texto === 100 ? '' : P.texto + '%';
    for (const k of ['aire', 'mov', 'letra']) raiz.dataset[k] = P[k];
    raiz.dataset.contraste = P.contraste ? 'alto' : 'normal';
  }
  GC.preferir = (k, v) => {
    P[k] = v;
    aplicar();
    try { localStorage.setItem(kPref, JSON.stringify(P)); } catch {}
    GC.emitir('preferencia', k);
  };
  aplicar();

  // ---------- Tema ----------
  const oscuro = matchMedia('(prefers-color-scheme: dark)');
  let tema = null;
  try { tema = localStorage.getItem(kTema); } catch {}
  function pintarTema() {
    const d = tema ? tema === 'dark' : oscuro.matches;
    raiz.dataset.theme = d ? 'dark' : 'light';
    $('tema').setAttribute('aria-pressed', String(d));
    document.querySelector('meta[name="theme-color"]').content = d ? '#101923' : '#faf9f6';
  }
  oscuro.addEventListener('change', pintarTema);
  accion('tema', () => {
    tema = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(kTema, tema); } catch {}
    pintarTema();
  });

  // ---------- Lectura en voz alta ----------
  // Solo voces instaladas en el dispositivo: las remotas enviarían el texto a otro servidor.
  const habla = window.speechSynthesis;
  const voces = () => (habla?.getVoices() || []).filter(v => v.localService && /^es/i.test(v.lang)).sort((a, b) => /CL/i.test(b.lang) - /CL/i.test(a.lang) || /(419|MX|US)/i.test(b.lang) - /(419|MX|US)/i.test(a.lang));
  let leyendo = null;
  GC.callar = () => { habla?.cancel(); if (leyendo?.isConnected) { leyendo.setAttribute('aria-pressed', 'false'); leyendo.querySelector('span').textContent = 'Escuchar'; } leyendo = null; };
  GC.escuchar = id => P.voz && voces().length ? h`<button type="button" class="enlace" data-a="escuchar" data-lee="${id}" aria-pressed="false">${GC.icono('escuchar')}<span>Escuchar</span></button>` : '';
  accion('escuchar', b => {
    const estaba = leyendo === b;
    GC.callar();
    if (estaba) return;
    const u = new SpeechSynthesisUtterance($(b.dataset.lee).innerText);
    u.voice = voces()[0];
    u.lang = u.voice.lang;
    u.rate = .95;
    u.onend = u.onerror = () => { if (leyendo === b) GC.callar(); };
    leyendo = b;
    b.setAttribute('aria-pressed', 'true');
    b.querySelector('span').textContent = 'Detener';
    habla.speak(u);
  });
  window.addEventListener('pagehide', GC.callar);
  habla?.addEventListener?.('voiceschanged', () => { const n = $('nota-voz'); if (n) n.textContent = notaVoz(); });
  const notaVoz = () => !habla || !voces().length ? 'Este dispositivo no tiene una voz en español instalada, así que el botón no aparecerá.' : 'Agrega un botón «Escuchar» junto a las preguntas y respuestas. Usa una voz de tu dispositivo: el texto no se envía a ningún servidor.';

  // ---------- Vista ----------
  const opcion = (k, titulo, ops, nota) => h`<fieldset class="ajuste"><legend>${titulo}</legend>${nota ? h`<p class="menor">${nota}</p>` : ''}<div class="segmento">${ops.map(([v, t]) => h`<label><input type="radio" name="p-${k}" value="${v}" ${P[k] === v ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div></fieldset>`;
  const tilde = (k, titulo, nota, id = '') => h`<label class="ajuste casilla"><input type="checkbox" name="p-${k}" ${P[k] ? GC.crudo('checked') : ''}><span><b>${titulo}</b><span class="menor" id="${id || 'n-' + k}">${nota}</span></span></label>`;
  GC.vistas.preferencias = {
    titulo: 'Preferencias',
    dibujar(host) {
      const on = GC.E.progreso.on, copias = A.copias();
      GC.poner(host, h`<div class="ancho pagina estrecha">
<h1>Preferencias</h1>
<nav class="saltos" aria-label="Secciones de preferencias"><a href="#preferencias/lectura">Lectura y accesibilidad</a><a href="#preferencias/progreso">Tu progreso</a><a href="#preferencias/respaldo">Respaldo</a><a href="#preferencias/conexion">Sin conexión</a></nav>
<section id="s-lectura" class="bloque"><h2>Lectura y accesibilidad</h2>
<p class="muestra" aria-hidden="true">La jurisdicción es un poder y un deber del Estado.</p>
${opcion('texto', 'Tamaño del texto', [[100, 'Normal'], [112, 'Grande'], [125, 'Mayor'], [140, 'Máximo']])}
${opcion('aire', 'Interlineado', [['normal', 'Normal'], ['amplio', 'Amplio']])}
${opcion('letra', 'Tipografía', [['editorial', 'Editorial'], ['simple', 'Sin adornos'], ['sistema', 'Del dispositivo']], 'La editorial usa letra de imprenta en títulos y preguntas. Las otras dos usan letra de palo seco en todo.')}
${opcion('mov', 'Movimiento', [['sistema', 'Según mi dispositivo'], ['reducido', 'Reducido']])}
${tilde('contraste', 'Alto contraste', 'Oscurece los textos secundarios y refuerza los bordes.')}
${tilde('voz', 'Lectura en voz alta', notaVoz(), 'nota-voz')}
${tilde('atajos', 'Atajos de teclado', 'En flashcards: espacio gira, 1 a 4 valoran y Z deshace. Desactívalos si interfieren con tu lector de pantalla.')}
</section>
<section id="s-progreso" class="bloque"><h2>Tu progreso</h2>
<label class="ajuste casilla"><input type="checkbox" id="guardado" ${on ? GC.crudo('checked') : ''}><span><b>Guardar mi progreso en este navegador</b><span class="menor">Incluye tus marcas, fechas de repaso, favoritas, plan y días de estudio. Queda solo aquí y no se envía a nadie. Si lo apagas, se borra lo guardado.</span></span></label>
<p class="menor"><a href="#privacidad">Privacidad y condiciones</a></p>
<div class="fila"><button type="button" class="boton suave" data-a="borrar-progreso">Borrar mi progreso</button></div></section>
<section id="s-respaldo" class="bloque"><h2>Respaldo</h2>
<p>Descarga tu progreso como archivo para llevarlo a otro dispositivo o por si limpias el navegador. No necesitas una cuenta.</p>
<div class="fila"><button type="button" class="boton" data-a="exportar">Descargar mi progreso</button>
<label class="boton suave archivo"><input type="file" id="importar" accept=".json,application/json" aria-describedby="error-importar"><span>Importar un archivo</span></label></div>
<p id="error-importar" class="error" role="alert"></p>
${copias.length ? h`<h3>Copias en este navegador</h3><ul class="copias">${copias.map(c => h`<li><span>${c.nombre}<span class="menor">${c.creado ? GC.fechaCompleta(new Date(c.creado)) + ', ' + GC.hora(new Date(c.creado)) : 'Sin fecha'}</span></span><button type="button" class="enlace" data-a="ver-copia" data-id="${c.id}">Revisar y restaurar</button></li>`)}</ul>` : ''}</section>
<section id="s-conexion" class="bloque"><h2>Estudiar sin conexión</h2>
<p data-offline role="status">${GC.offline?.texto() || ''}</p>
<div class="fila"><button type="button" class="boton suave" data-a="instalar" id="instalar" hidden>Instalar Grado Chile</button></div>
<details class="plegado"><summary>Cómo instalarla en este dispositivo</summary><p>En iPhone o iPad, abre el sitio en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio». En Android o computador, busca «Instalar» o «Añadir a pantalla de inicio» en el menú de tu navegador, si está disponible.</p></details>
<p class="menor">Versión ${GC.version}</p></section></div>`);
      GC.emitir('offline');
    },
    alEntrar(host, [seccion]) {
      if (!seccion || !$('s-' + seccion)) return false;
      $('s-' + seccion).scrollIntoView({ block: 'start' });
      GC.enfocar($('s-' + seccion).querySelector('h2'));
      return true;
    }
  };
  const recuperar = volver => volver() ? GC.decir('Progreso recuperado.') : GC.avisar('No se pudo recuperar el progreso: puede faltar espacio en este navegador. No cierres la página.', [['Intentar de nuevo', () => recuperar(volver)]], 'borrado');
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.name?.startsWith('p-')) {
      const k = t.name.slice(2);
      GC.preferir(k, t.type === 'checkbox' ? t.checked : typeof base[k] === 'number' ? +t.value : t.value);
      return;
    }
    if (t.id === 'guardado') {
      if (t.checked) {
        const ok = A.encender();
        t.checked = ok;
        GC.decir(ok ? 'Tu progreso queda guardado en este navegador.' : 'Este navegador no permite guardar. Sal del modo privado y vuelve a intentarlo.');
        if (!ok) GC.avisar('Este navegador no permite guardar. Sal del modo privado o permite el almacenamiento del sitio.', [], 'guardado');
        return;
      }
      t.checked = true;
      if (!await GC.confirmar('¿Dejar de guardar?', 'Se borrará lo guardado en este navegador. Lo que hiciste en esta visita seguirá a la vista hasta que cierres la página.', 'Apagar y borrar')) return;
      const volver = A.apagar();
      if ($('guardado')) $('guardado').checked = false;
      GC.avisar(volver.hecho ? 'Guardado apagado. Se borró lo guardado en este navegador.' : 'Guardado apagado, pero este navegador no dejó borrar todo. Puedes hacerlo desde su configuración, en los datos del sitio.', [['Deshacer', () => recuperar(volver)]], 'borrado');
    }
    if (t.id === 'importar' && t.files[0]) {
      // Un archivo enorme se rechaza sin leerlo, para no agotar la memoria.
      const f = t.files[0], texto = f.size > 2e7 ? null : await f.text().catch(() => '');
      t.value = '';
      if (texto === null) $('error-importar').textContent = 'El archivo es demasiado grande para ser un respaldo de Grado Chile.'; else previa(texto);
    }
  });
  accion('borrar-progreso', async () => {
    if (!await GC.confirmar('¿Borrar tu progreso?', 'Se borran tus marcas, porcentajes, flashcards programadas, favoritas, plan e historial. Si dudas, descarga antes un respaldo.', 'Borrar todo')) return;
    const volver = A.borrar();
    GC.avisar(volver.hecho ? 'Progreso borrado.' : 'Este navegador no dejó borrar todo tu progreso. Inténtalo de nuevo.', [['Deshacer', () => recuperar(volver)]], 'borrado');
    GC.emitir('datos');
  });
  GC.descargarRespaldo = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(A.exportar(), null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grado-chile-' + GC.dia() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    GC.decir('Descarga iniciada.');
  };
  accion('exportar', () => GC.descargarRespaldo());
  accion('ver-copia', b => previa(A.copias().find(c => c.id === b.dataset.id)?.texto || ''));
  function previa(texto) {
    const r = A.revisar(texto), error = $('error-importar');
    if (error) error.textContent = r.error || '';
    if (r.error) return;
    const n = A.resumen(r.datos), a = A.resumen();
    const filas = [['Preguntas marcadas', 'marcadas'], ['Marcadas «La sabía»', 'sabidas'], ['Flashcards programadas', 'fichas'], ['Días de estudio', 'dias'], ['Favoritas', 'favoritas'], ['Respuestas en el historial', 'historial'], ['Rondas y simulacros en curso', 'curso'], ['Plan de estudio', 'plan']];
    const conserva = r.faltan.length;
    const d = GC.dialogo({ titulo: 'Revisa antes de importar', cuerpo: h`<p>${r.creado ? 'Respaldo del ' + GC.fechaCompleta(new Date(r.creado)) + ' a las ' + GC.hora(new Date(r.creado)) + '.' : 'El respaldo no indica su fecha.'}</p>
${r.vacio ? h`<p class="franja" id="importar-vacio">Es un respaldo válido, pero no tiene actividad de estudio.</p>` : ''}
${r.descartes.length ? h`<div class="franja" id="importar-descartes"><p><b>El archivo no se puede usar completo.</b> Queda fuera:</p><ul>${r.descartes.map(t => h`<li>${t}</li>`)}</ul></div>` : ''}
<table class="tabla"><thead><tr><th scope="col">Datos</th><th scope="col">En el archivo</th><th scope="col">Ahora aquí</th></tr></thead><tbody>${filas.map(([t, k]) => h`<tr><th scope="row">${t}</th><td>${n[k]}</td><td>${a[k]}</td></tr>`)}</tbody></table>
<fieldset class="ajuste"><legend>¿Qué hacemos con lo que tienes aquí?</legend>
<label class="casilla"><input type="radio" name="modo-importar" value="combinar" checked><span><b>Combinar</b><span class="menor">Junta ambos. Si una pregunta está en los dos, queda la marca más reciente.</span></span></label>
<label class="casilla"><input type="radio" name="modo-importar" value="reemplazar"><span><b>Reemplazar</b><span class="menor">${conserva ? 'Deja lo del archivo. Lo que el archivo no trae se conserva como está aquí.' : 'Deja solo lo del archivo.'} ${A.hayDatos() ? 'Antes guardamos una copia de lo de ahora; si no se puede, no importamos nada.' : ''}</span></span></label></fieldset>
${GC.E.progreso.on ? '' : h`<p>Tienes el guardado apagado. Al importar se vuelve a activar.</p>`}
<div class="fila"><button type="button" class="boton" id="importar-si">Importar</button><button type="button" class="boton suave" id="importar-no">Cancelar</button></div>` });
    d.querySelector('#importar-no').onclick = () => d.close();
    d.querySelector('#importar-si').onclick = () => {
      const { estado, copia } = A.importar(r, d.querySelector('[name=modo-importar]:checked').value);
      d.close();
      if (estado === 'hecho') GC.avisar('Progreso importado. ' + (copia ? 'Lo que tenías quedó como copia en Preferencias.' : 'Aquí no había datos anteriores que copiar.'), [], 'importar');
      else if (estado === 'intacto') GC.avisar('No se pudo importar: puede faltar espacio o este navegador no permite guardar. Comprobamos que lo guardado sigue como antes.', [], 'importar');
      else GC.avisar('La importación falló y no pudimos comprobar que lo guardado quedara completo. Lo que ves en pantalla es tu progreso anterior: descárgalo antes de cerrar. Al volver a abrir la página intentaremos recuperarlo.', [['Descargar respaldo', () => GC.descargarRespaldo()]], 'importar');
    };
  }
  GC.al('datos', () => { if (location.hash.startsWith('#preferencias')) GC.vistas.preferencias.dibujar($('vista')); });

  document.addEventListener('DOMContentLoaded', pintarTema);
  GC.pintarTema = pintarTema;
})();
