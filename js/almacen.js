/* Grado Chile · Almacén del progreso · CC BY-NC 4.0
   Único lugar que lee y escribe el progreso. Las claves de la versión 8 siguen siendo la fuente
   de verdad y conservan su formato; lo nuevo va en claves nuevas. Ver docs/ALMACENAMIENTO.md. */
(() => {
  'use strict';
  const GC = window.GC;
  const { schedule } = window.GradoRepaso;
  const ESQUEMA = 2;
  const K = {
    progreso: 'grado-chile-v1', fichas: 'grado-chile-flashcards-v1', dias: 'grado-chile-actividad-v1',
    ronda: 'grado-chile-ronda-v1', sesion: 'grado-chile-sesion-v1', bloques: 'grado-chile-bloques-v1', gustoBloque: 'grado-chile-bloques-ajustes-v1',
    favoritas: 'grado-chile-favoritas-v1', historial: 'grado-chile-historial-v1', mixta: 'grado-chile-mixta-v1',
    plan: 'grado-chile-plan-v1', simulacro: 'grado-chile-simulacro-v1'
  };
  const NUEVAS = ['favoritas', 'historial', 'mixta', 'plan', 'simulacro'];
  const kEsquema = 'grado-chile-esquema', kSin = 'grado-chile-sin-guardar', kMigra = 'grado-chile-copia-v1', kPrevia = 'grado-chile-copia-previa';
  const TOPE = 3000;

  // ---------- Validación ----------
  // Lo mismo sirve para leer del navegador y para importar: nada entra sin revisar.
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const filtra = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => ok(k, v)));
  const pregunta = id => GC.porId.has(id);
  const esDia = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s));
  const entero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const actividad = id => typeof id === 'string' && pregunta(id.replace(/^fc:/, ''));
  const sanear = {
    progreso(v) {
      v = obj(v);
      const p = { ...v, on: v.on === true,
        g: filtra(v.g, (k, x) => pregunta(k) && entero(x, 0, 2)), s: filtra(v.s, (k, x) => pregunta(k) && Number.isFinite(x) && x >= 0 && x <= 100),
        b: filtra(v.b, (k, x) => pregunta(k) && entero(x, 0, 3)), t: filtra(v.t, (k, x) => pregunta(k) && Number.isFinite(x)) };
      if (v.cfg) p.cfg = v.cfg;
      return p;
    },
    fichas: v => filtra(v, (k, r) => pregunta(k) && r && esDia(r.due) && esDia(r.last) && entero(r.step, -1, 6) && entero(r.rating, 0, 3)),
    dias: v => Object.fromEntries(Object.entries(obj(v)).filter(([d, ids]) => esDia(d) && Array.isArray(ids)).map(([d, ids]) => [d, [...new Set(ids.filter(actividad))]]).filter(([, ids]) => ids.length)),
    ronda: v => v && esDia(v.day) && ['queue', 'seen', 'marks'].every(k => Array.isArray(v[k])) ? v : null,
    sesion: v => { const c = GC.cedulas.get(v?.c); return c && entero(v.i, 0, c.preguntas.length - 1) ? { c: v.c, i: v.i } : null; },
    bloques: v => v && esDia(v.dia) && Number.isFinite(v.n) && Number.isFinite(v.min) ? { dia: v.dia, n: v.n, min: v.min } : null,
    gustoBloque: v => v && ['responder', 'leer', 'flash', 'seguir'].includes(v.modo) && [15, 25, 50].includes(v.min) ? { modo: v.modo, min: v.min, sonido: v.sonido !== false } : null,
    favoritas: v => ({ q: [...new Set((Array.isArray(v?.q) ? v.q : []).filter(pregunta))], c: [...new Set((Array.isArray(v?.c) ? v.c : []).filter(c => GC.cedulas.has(c)))] }),
    historial: v => (Array.isArray(v) ? v : []).filter(e => Array.isArray(e) && Number.isFinite(e[0]) && pregunta(e[1]) && ['c', 'r', 'f', 's'].includes(e[2]) && entero(e[3], 0, 3))
      .map(e => Number.isFinite(e[4]) ? e.slice(0, 5) : e.slice(0, 4)).sort((a, b) => a[0] - b[0]).slice(-TOPE),
    mixta: v => v && Array.isArray(v.ids) && v.ids.length && v.ids.every(pregunta) && entero(v.i, 0, v.ids.length - 1) ? { ids: v.ids, i: v.i, hechas: filtra(v.hechas, (k, x) => pregunta(k) && entero(x, 0, 2)), nombre: typeof v.nombre === 'string' ? v.nombre.slice(0, 80) : '' } : null,
    plan: v => v && esDia(v.examen) && Array.isArray(v.dias) && Array.isArray(v.items) && [15, 30, 45, 60, 90, 120, 180].includes(v.min) ? {
      examen: v.examen, dias: v.dias.filter(d => entero(d, 0, 6)), min: v.min, prio: (Array.isArray(v.prio) ? v.prio : []).filter(m => GC.materias.has(m)),
      libres: (Array.isArray(v.libres) ? v.libres : []).filter(esDia), items: v.items.filter(x => x && esDia(x.f) && (['general', 'comision'].includes(x.t) || (x.t === 'ced' && GC.cedulas.has(x.c)))).map(x => x.t === 'ced' ? { f: x.f, t: 'ced', c: x.c } : { f: x.f, t: x.t }),
      fuera: (Array.isArray(v.fuera) ? v.fuera : []).filter(c => GC.cedulas.has(c)), hecho: Number(v.hecho) || 0 } : null,
    simulacro: v => v && Array.isArray(v.ids) && v.ids.length && v.ids.every(pregunta) && ['curso', 'revision'].includes(v.fase) && entero(v.i, 0, v.ids.length - 1) ? v : null
  };
  const vacio = k => ({ progreso: { on: true, g: {}, s: {}, b: {}, t: {} }, fichas: {}, dias: {}, favoritas: { q: [], c: [] }, historial: [] }[k] ?? null);

  const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const crudo = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const E = GC.E = {};
  let error = false;

  function cargar() {
    const base = leer(K.progreso), on = !!base?.on;
    for (const k in K) E[k] = on && k in sanear ? sanear[k](leer(K[k])) ?? vacio(k) : vacio(k);
    E.progreso.on = on;
  }
  function guardar(...cuales) {
    if (!E.progreso.on) return false;
    try {
      for (const k of cuales) {
        if (E[k] === null) localStorage.removeItem(K[k]);
        else localStorage.setItem(K[k], JSON.stringify(E[k]));
      }
      error = false;
    } catch {
      if (!error) GC.avisar('No se pudo guardar en este navegador. Puede faltar espacio o estar en modo privado. Descarga un respaldo desde Preferencias.', [], 'guardado');
      error = true;
    }
    return !error;
  }

  // ---------- Migraciones ----------
  /* 1 → 2: guarda una copia textual de las claves antiguas y arma el historial con las fechas reales
     que ya existían (progreso.t). No altera ninguna clave antigua: la versión 8.2.2 puede volver a abrirlas.
     Se puede repetir sin efecto y se deshace con GC.almacen.revertir(). */
  function migrar() {
    if (!E.progreso.on || (leer(kEsquema)?.v || 1) >= ESQUEMA) return false;
    try {
      const viejas = Object.fromEntries(Object.keys(K).filter(k => !NUEVAS.includes(k)).map(k => [K[k], crudo(K[k])]).filter(([, v]) => v !== null));
      const hay = Object.keys(E.progreso.g).length || Object.keys(E.fichas).length || Object.keys(E.dias).length;
      if (hay && !crudo(kMigra)) localStorage.setItem(kMigra, JSON.stringify({ creado: Date.now(), de: 1, datos: viejas }));
      if (!E.historial.length) {
        E.historial = Object.entries(E.progreso.g).filter(([id]) => E.progreso.t[id])
          .map(([id, g]) => { const e = [E.progreso.t[id], id, 'c', g]; if (E.progreso.s[id] !== undefined) e.push(E.progreso.s[id]); return e; }).sort((a, b) => a[0] - b[0]);
        if (E.historial.length) localStorage.setItem(K.historial, JSON.stringify(E.historial));
      }
      localStorage.setItem(kEsquema, JSON.stringify({ v: ESQUEMA, desde: Date.now() }));
      return true;
    } catch { return false; }
  }
  function revertir() {
    const copia = leer(kMigra);
    for (const k of NUEVAS) localStorage.removeItem(K[k]);
    localStorage.removeItem(kEsquema);
    if (copia?.datos) {
      for (const k in K) if (!NUEVAS.includes(k)) localStorage.removeItem(K[k]);
      for (const [k, v] of Object.entries(copia.datos)) localStorage.setItem(k, v);
      localStorage.removeItem(kMigra);
    }
    cargar();
    return !!copia;
  }

  // ---------- Marcas ----------
  // Lo marcado en esta visita se puede corregir sin contar dos veces.
  const visita = new Map();
  function sumarDia(id, si = true) {
    const hoy = GC.dia(), s = new Set(E.dias[hoy] || []);
    if (si) s.add(id); else s.delete(id);
    if (s.size) E.dias[hoy] = [...s]; else delete E.dias[hoy];
  }
  function quitarHistorial(id, tipos) {
    for (let i = E.historial.length - 1; i >= 0; i--) if (E.historial[i][1] === id && tipos.includes(E.historial[i][2])) { E.historial.splice(i, 1); return; }
  }
  function marcar(id, v, tipo = 'c') {
    const p = E.progreso, antes = visita.get(id), hoy = GC.dia();
    if (antes?.dia === hoy) quitarHistorial(id, 'crs');
    else visita.set(id, { dia: hoy, g: p.g[id], b: p.b[id], t: p.t[id] });
    const caja = visita.get(id).b || 0;
    p.g[id] = v;
    p.b[id] = v === 2 ? Math.min(3, caja + 1) : v;
    p.t[id] = Date.now();
    const e = [p.t[id], id, tipo, v];
    if (p.s[id] !== undefined && tipo !== 's') e.push(p.s[id]);
    E.historial.push(e);
    if (E.historial.length > TOPE) E.historial.splice(0, E.historial.length - TOPE);
    sumarDia(id);
    guardar('progreso', 'historial', 'dias');
    GC.emitir('marca', { id });
  }
  function desmarcar(id) {
    const antes = visita.get(id), p = E.progreso;
    if (!antes) return;
    for (const k of ['g', 'b', 't']) if (antes[k] === undefined) delete p[k][id]; else p[k][id] = antes[k];
    visita.delete(id);
    quitarHistorial(id, 'crs');
    sumarDia(id, false);
    guardar('progreso', 'historial', 'dias');
    GC.emitir('marca', { id, quitar: true });
  }
  function valorarFicha(id, nota) {
    const antes = { registro: E.fichas[id], enDia: (E.dias[GC.dia()] || []).includes('fc:' + id) };
    E.fichas[id] = schedule(E.fichas[id], nota);
    E.historial.push([Date.now(), id, 'f', nota]);
    if (E.historial.length > TOPE) E.historial.shift();
    sumarDia('fc:' + id);
    guardar('fichas', 'historial', 'dias');
    GC.emitir('marca', { id: 'fc:' + id });
    return antes;
  }
  function deshacerFicha(id, antes) {
    if (antes.registro) E.fichas[id] = antes.registro; else delete E.fichas[id];
    quitarHistorial(id, 'f');
    if (!antes.enDia) { sumarDia('fc:' + id, false); GC.emitir('marca', { id: 'fc:' + id, quitar: true }); }
    guardar('fichas', 'historial', 'dias');
  }
  function favorita(tipo, id) {
    const l = E.favoritas[tipo], i = l.indexOf(id);
    if (i < 0) l.push(id); else l.splice(i, 1);
    guardar('favoritas');
    return i < 0;
  }

  // ---------- Encender, apagar y borrar ----------
  const claves = () => [...Object.values(K), kEsquema, kMigra, kPrevia];
  const foto = () => Object.fromEntries(claves().map(k => [k, crudo(k)]).filter(([, v]) => v !== null));
  function reponer(f, sin = null) {
    for (const k of claves()) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(f)) localStorage.setItem(k, v);
    if (sin) localStorage.setItem(kSin, '1'); else localStorage.removeItem(kSin);
    visita.clear();
    cargar();
    GC.emitir('datos');
  }
  function encender() {
    E.progreso.on = true;
    const ok = guardar(...Object.keys(K));
    if (ok) try { localStorage.removeItem(kSin); localStorage.setItem(kEsquema, JSON.stringify({ v: ESQUEMA, desde: Date.now() })); } catch {}
    else E.progreso.on = false;
    return ok;
  }
  // Apagar borra lo guardado, pero lo de esta visita sigue en memoria hasta cerrar la página.
  function apagar() {
    const f = foto();
    try { for (const k of claves()) localStorage.removeItem(k); localStorage.setItem(kSin, '1'); } catch {}
    E.progreso.on = false;
    return () => reponer(f);
  }
  function borrar() {
    const f = foto(), on = E.progreso.on, cfg = E.progreso.cfg, memoria = on ? null : { ...E };
    for (const k in K) if (k !== 'gustoBloque') E[k] = vacio(k);
    E.progreso.on = on;
    if (cfg) E.progreso.cfg = cfg;
    visita.clear();
    if (on) { guardar(...Object.keys(K)); try { localStorage.removeItem(kMigra); localStorage.removeItem(kPrevia); } catch {} }
    return () => { if (memoria) { Object.assign(E, memoria); GC.emitir('datos'); } else reponer(f); };
  }

  // ---------- Respaldos ----------
  function exportar() {
    return { app: 'grado-chile', formato: 1, esquema: ESQUEMA, version: GC.version, creado: new Date().toISOString(),
      datos: Object.fromEntries(Object.entries(E).filter(([, v]) => v !== null)) };
  }
  // Devuelve los datos ya revisados o explica por qué no sirven.
  function revisar(texto) {
    let v;
    if (texto.length > 8e6) return { error: 'El archivo es demasiado grande para ser un respaldo de Grado Chile.' };
    try { v = JSON.parse(texto); } catch { return { error: 'El archivo no se puede leer. Elige el .json que descargaste desde Grado Chile.' }; }
    if (v?.app !== 'grado-chile' || !v.datos || typeof v.datos !== 'object') return { error: 'Este archivo no es un respaldo de Grado Chile.' };
    if (v.formato !== 1 || v.esquema > ESQUEMA) return { error: 'El respaldo se hizo con una versión más nueva. Actualiza la página con conexión y vuelve a intentarlo.' };
    const datos = {};
    for (const k in K) datos[k] = (v.datos[k] == null ? null : sanear[k](v.datos[k])) ?? vacio(k);
    datos.progreso.on = true;
    return { datos, creado: typeof v.creado === 'string' && !isNaN(Date.parse(v.creado)) ? v.creado : null };
  }
  const resumen = (d = E) => ({ marcadas: Object.keys(d.progreso.g).length, sabidas: Object.values(d.progreso.g).filter(x => x === 2).length,
    fichas: Object.keys(d.fichas).length, dias: Object.keys(d.dias).length, favoritas: d.favoritas.q.length + d.favoritas.c.length, plan: !!d.plan });
  // Combinar: ante dos versiones de lo mismo, gana la más reciente.
  function combinar(d) {
    const p = structuredClone(E.progreso), q = d.progreso, r = { ...structuredClone(d), progreso: p };
    for (const id in q.g) if (p.g[id] === undefined || (q.t[id] || 0) > (p.t[id] || 0)) for (const k of ['g', 'b', 't', 's']) if (q[k][id] !== undefined) p[k][id] = q[k][id];
    r.fichas = structuredClone(E.fichas);
    for (const id in d.fichas) if (!r.fichas[id] || d.fichas[id].last > r.fichas[id].last) r.fichas[id] = d.fichas[id];
    r.dias = structuredClone(E.dias);
    for (const f in d.dias) r.dias[f] = [...new Set([...(r.dias[f] || []), ...d.dias[f]])];
    for (const k of ['q', 'c']) r.favoritas[k] = [...new Set([...E.favoritas[k], ...d.favoritas[k]])];
    r.historial = sanear.historial([...new Map([...E.historial, ...d.historial].map(e => [e[0] + e[1] + e[2], e])).values()]);
    for (const k of ['sesion', 'plan', 'ronda', 'mixta', 'simulacro', 'gustoBloque', 'bloques']) r[k] = E[k] ?? d[k];
    return r;
  }
  function importar(d, modo) {
    const nuevo = modo === 'combinar' ? combinar(d) : structuredClone(d);
    nuevo.progreso.on = true;
    try {
      const antes = JSON.stringify(exportar());
      if (Object.keys(E.progreso.g).length || Object.keys(E.fichas).length || E.favoritas.q.length) localStorage.setItem(kPrevia, antes);
    } catch { return false; }
    const respaldo = { ...E };
    Object.assign(E, nuevo);
    visita.clear();
    if (!encender()) { Object.assign(E, respaldo); return false; }
    GC.emitir('datos');
    return true;
  }
  // Copias que quedaron en este navegador: la de antes de importar y la de antes de la versión 2.
  function copias() {
    const l = [], previa = leer(kPrevia), migra = leer(kMigra);
    if (previa) l.push({ id: 'previa', nombre: 'Antes de tu última importación', creado: previa.creado, texto: JSON.stringify(previa) });
    if (migra?.datos) {
      const datos = {};
      for (const k in K) try { if (migra.datos[K[k]]) datos[k] = JSON.parse(migra.datos[K[k]]); } catch {}
      const creado = new Date(migra.creado).toISOString();
      l.push({ id: 'migra', nombre: 'Tu progreso al llegar a la versión 2', creado, texto: JSON.stringify({ app: 'grado-chile', formato: 1, esquema: 1, creado, datos }) });
    }
    return l;
  }

  cargar();
  const migrado = migrar();
  // Otra pestaña guardó algo: se vuelve a leer, así ninguna pisa a la otra.
  window.addEventListener('storage', e => { if (e.key === null || claves().includes(e.key)) { const on = E.progreso.on; cargar(); if (!on && !E.progreso.on) return; GC.emitir('otra-pestana'); } });

  GC.almacen = { K, ESQUEMA, guardar, marcar, desmarcar, valorarFicha, deshacerFicha, favorita, encender, apagar, borrar, exportar, revisar, resumen, importar, copias, cargar, migrar, revertir, migrado,
    tocada: id => visita.get(id)?.dia === GC.dia(), hayActividad: () => Object.keys(E.progreso.g).length + Object.keys(E.fichas).length > 0 || !!E.sesion };
})();
