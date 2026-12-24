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
  const kEsquema = 'grado-chile-esquema', kSin = 'grado-chile-sin-guardar', kMigra = 'grado-chile-copia-v1', kPrevia = 'grado-chile-copia-previa', kDiario = 'grado-chile-transaccion', kIlegible = 'grado-chile-ilegible';
  const TOPE = 3000;
  // Ninguna ronda ni plan legítimo se acerca a esto: evita que un archivo armado a propósito congele la página.
  const LARGO = 1000, PESO = 8e6;
  const NOMBRE = { progreso: 'Preguntas marcadas', fichas: 'Flashcards', dias: 'Días de estudio', favoritas: 'Favoritas', historial: 'Historial', plan: 'Plan de estudio', simulacro: 'Simulacro', mixta: 'Ronda mixta', ronda: 'Ronda de flashcards', sesion: 'Última cédula', bloques: 'Tiempo de hoy', gustoBloque: 'Ajustes del temporizador' };

  // ---------- Validación ----------
  // Lo mismo sirve para leer del navegador y para importar: nada entra sin revisar.
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const filtra = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => ok(k, v)));
  const pregunta = id => GC.porId.has(id);
  const esDia = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s));
  const fecha = x => Number.isFinite(x) && x > 0 && x < 4.2e12;
  const entero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const actividad = id => typeof id === 'string' && pregunta(id.replace(/^fc:/, ''));
  const cfg = v => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    const r = { ...v }, si = ok => (k, x) => ok(k) && typeof x === 'boolean';
    if (v.mats !== undefined) r.mats = filtra(v.mats, si(k => GC.materias.has(k)));
    if (v.areas !== undefined) r.areas = filtra(v.areas, si(k => GC.areas.has(k)));
    if (v.lv !== undefined) r.lv = filtra(v.lv, si(k => ['B', 'M', 'D'].includes(k)));
    return r;
  };
  const sanear = {
    progreso(v) {
      v = obj(v);
      const p = { ...v, on: v.on === true,
        g: filtra(v.g, (k, x) => pregunta(k) && entero(x, 0, 2)), s: filtra(v.s, (k, x) => pregunta(k) && Number.isFinite(x) && x >= 0 && x <= 100),
        b: filtra(v.b, (k, x) => pregunta(k) && entero(x, 0, 3)), t: filtra(v.t, (k, x) => pregunta(k) && fecha(x)) };
      if (v.cfg) p.cfg = cfg(v.cfg);
      if (!p.cfg) delete p.cfg;
      return p;
    },
    fichas: v => filtra(v, (k, r) => pregunta(k) && r && esDia(r.due) && esDia(r.last) && entero(r.step, -1, 6) && entero(r.rating, 0, 3)),
    dias: v => Object.fromEntries(Object.entries(obj(v)).filter(([d, ids]) => esDia(d) && Array.isArray(ids)).map(([d, ids]) => [d, [...new Set(ids.filter(actividad))]]).filter(([, ids]) => ids.length)),
    ronda: v => v && esDia(v.day) && ['queue', 'seen', 'marks'].every(k => Array.isArray(v[k]) && v[k].length <= LARGO) ? v : null,
    sesion: v => { const c = GC.cedulas.get(v?.c); return c && entero(v.i, 0, c.preguntas.length - 1) ? { c: v.c, i: v.i } : null; },
    bloques: v => v && esDia(v.dia) && Number.isFinite(v.n) && Number.isFinite(v.min) ? { dia: v.dia, n: v.n, min: v.min } : null,
    gustoBloque: v => v && ['responder', 'leer', 'flash', 'seguir'].includes(v.modo) && [15, 25, 50].includes(v.min) ? { modo: v.modo, min: v.min, sonido: v.sonido !== false } : null,
    favoritas: v => ({ q: [...new Set((Array.isArray(v?.q) ? v.q : []).filter(pregunta))], c: [...new Set((Array.isArray(v?.c) ? v.c : []).filter(c => GC.cedulas.has(c)))] }),
    historial: v => (Array.isArray(v) ? v : []).filter(e => Array.isArray(e) && fecha(e[0]) && pregunta(e[1]) && ['c', 'r', 'f', 's'].includes(e[2]) && entero(e[3], 0, 3))
      .map(e => Number.isFinite(e[4]) ? e.slice(0, 5) : e.slice(0, 4)).sort((a, b) => a[0] - b[0]).slice(-TOPE),
    mixta: v => v && Array.isArray(v.ids) && v.ids.length && v.ids.length <= LARGO && v.ids.every(pregunta) && entero(v.i, 0, v.ids.length - 1) ? { ids: v.ids, i: v.i, hechas: filtra(v.hechas, (k, x) => pregunta(k) && entero(x, 0, 2)), nombre: typeof v.nombre === 'string' ? v.nombre.slice(0, 80) : '' } : null,
    plan: v => v && esDia(v.examen) && Array.isArray(v.dias) && Array.isArray(v.items) && v.items.length <= LARGO && [15, 30, 45, 60, 90, 120, 180].includes(v.min) ? {
      examen: v.examen, dias: v.dias.filter(d => entero(d, 0, 6)), min: v.min, prio: (Array.isArray(v.prio) ? v.prio : []).filter(m => GC.materias.has(m)),
      libres: (Array.isArray(v.libres) ? v.libres : []).filter(esDia), items: v.items.filter(x => x && esDia(x.f) && (['general', 'comision'].includes(x.t) || (x.t === 'ced' && GC.cedulas.has(x.c)))).map(x => x.t === 'ced' ? { f: x.f, t: 'ced', c: x.c } : { f: x.f, t: x.t }),
      fuera: (Array.isArray(v.fuera) ? v.fuera : []).filter(c => GC.cedulas.has(c)), hecho: Number(v.hecho) || 0,
      ...filtra(v, (k, x) => ['necesita', 'hay', 'habiles'].includes(k) && Number.isFinite(x) || k === 'desde' && esDia(x)) } : null,
    simulacro: v => v && Array.isArray(v.ids) && v.ids.length && v.ids.length <= LARGO && v.ids.every(pregunta) && ['curso', 'revision'].includes(v.fase) && entero(v.i, 0, v.ids.length - 1) ? {
      ...v, min: entero(v.min, 0, 1000) ? v.min : 0, asistida: v.asistida === true, pausa: v.pausa === true, avisado: v.avisado === true, usado: Number.isFinite(v.usado) && v.usado >= 0 ? v.usado : 0,
      desde: fecha(v.desde) ? v.desde : 0, vistas: entero(v.vistas, 1, v.ids.length) ? v.vistas : v.i + 1, tiempos: filtra(v.tiempos, (k, x) => pregunta(k) && Number.isFinite(x) && x >= 0), notas: filtra(v.notas, (k, x) => pregunta(k) && entero(x, 0, 2)) } : null
  };
  const vacio = k => ({ progreso: { on: true, g: {}, s: {}, b: {}, t: {} }, fichas: {}, dias: {}, favoritas: { q: [], c: [] }, historial: [] }[k] ?? null);

  // ---------- Disco ----------
  const enDisco = k => { try { return localStorage.getItem(k); } catch { return null; } };
  // Si una recuperación quedó pendiente, lo anterior manda sobre lo que haya en el disco.
  let pendiente = null;
  const crudo = k => pendiente && k in pendiente ? pendiente[k] : enDisco(k);
  const leer = k => { try { return JSON.parse(crudo(k)); } catch { return null; } };
  // Escribe y vuelve a leer: solo cuenta como escrito lo que se pudo comprobar.
  function poner(k, v) {
    if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    if (localStorage.getItem(k) !== v) throw new Error('No quedó escrito: ' + k);
  }
  const iguales = m => { try { return Object.entries(m).every(([k, v]) => localStorage.getItem(k) === v); } catch { return false; } };

  /* Cambiar varias claves a la vez, todo o nada:
     1. anota en kDiario el texto anterior de cada clave y comprueba la anotación;
     2. escribe cada clave y la comprueba; al final vuelve a comprobarlas todas;
     3. borra el diario. Ese borrado confirma el cambio.
     Si algo falla, repone lo anterior. Si la página se cierra a la mitad, el diario sigue ahí y se repone al abrir.
     Devuelve 'hecho', 'intacto' (falló y se comprobó que todo quedó como antes) o 'dudoso' (falló y no se pudo comprobar). */
  function transaccion(cambios) {
    if (!asegurar()) return 'dudoso';
    const antes = {}, orden = Object.entries(cambios).sort(([, a], [, b]) => (a === null ? 0 : 1) - (b === null ? 0 : 1));
    try { for (const [k] of orden) antes[k] = localStorage.getItem(k); } catch { return 'dudoso'; }
    try { poner(kDiario, JSON.stringify({ v: 1, creado: Date.now(), antes })); } catch { return deshacer(antes); }
    try {
      for (const [k, v] of orden) if (antes[k] !== v) poner(k, v);
      if (!iguales(cambios)) throw new Error('Los datos no coinciden');
    } catch { return deshacer(antes); }
    try { localStorage.removeItem(kDiario); } catch {}
    return enDisco(kDiario) === null && iguales(cambios) ? 'hecho' : deshacer(antes);
  }
  function deshacer(antes) {
    const distintas = () => Object.entries(antes).filter(([k, v]) => localStorage.getItem(k) !== v);
    let bien = false;
    try {
      // Primero, encima. Si no cabe, se libera lo nuevo: lo anterior y el diario ya cupieron juntos.
      try { for (const [k, v] of distintas()) poner(k, v); }
      catch { const l = distintas(); for (const [k] of l) localStorage.removeItem(k); for (const [k, v] of l) poner(k, v); }
      if (iguales(antes)) { localStorage.removeItem(kDiario); bien = localStorage.getItem(kDiario) === null; }
    } catch {}
    pendiente = bien ? null : antes;
    return bien ? 'intacto' : 'dudoso';
  }
  // Antes de escribir algo nuevo hay que terminar la recuperación pendiente, si la hay.
  function asegurar() {
    if (!pendiente) return true;
    if (enDisco(kDiario) === null && iguales(pendiente)) { pendiente = null; return true; }
    return deshacer(pendiente) === 'intacto';
  }
  function recuperar() {
    const t = enDisco(kDiario);
    if (t === null) return null;
    let v; try { v = JSON.parse(t); } catch {}
    const antes = v?.v === 1 ? filtra(v.antes, (k, x) => [...claves(), kSin].includes(k) && (x === null || typeof x === 'string')) : {};
    return deshacer(antes) === 'intacto' ? (Object.keys(antes).length ? 'recuperado' : null) : 'pendiente';
  }

  const E = GC.E = {};
  const sucias = new Set();
  let error = false;

  // Lo que no se puede leer se aparta tal cual, para no escribir encima y perderlo.
  function apartar() {
    const malas = {};
    for (const k in K) { const t = crudo(K[k]); if (t !== null) try { JSON.parse(t); } catch { malas[K[k]] = t; } }
    if (!Object.keys(malas).length) return [];
    try { poner(kIlegible, JSON.stringify({ ...obj(leer(kIlegible)), ...malas })); for (const c in malas) poner(c, c === K.progreso && crudo(kSin) === null ? JSON.stringify(vacio('progreso')) : null); } catch {}
    return Object.keys(K).filter(k => K[k] in malas).map(k => NOMBRE[k]);
  }
  function cargar() {
    const base = leer(K.progreso), on = !!base?.on;
    for (const k in K) E[k] = on && k in sanear ? sanear[k](leer(K[k])) ?? vacio(k) : vacio(k);
    E.progreso.on = on;
    sucias.clear();
  }
  // Lo que no se alcanza a guardar queda anotado y se reintenta la próxima vez.
  function guardar(...cuales) {
    if (!E.progreso.on) return false;
    for (const k of cuales) sucias.add(k);
    let mal = false;
    if (pendiente) { if (asegurar()) Object.keys(K).forEach(k => sucias.add(k)); else mal = true; }
    if (!mal) for (const k of [...sucias]) try { poner(K[k], texto(E[k])); sucias.delete(k); } catch { mal = true; }
    if (mal && !error) GC.avisar('No se pudo guardar lo último en este navegador. Puede faltar espacio o estar en modo privado. Descarga un respaldo antes de cerrar la página.', [['Descargar respaldo', () => GC.descargarRespaldo()]], 'guardado');
    if (!mal && error) GC.cerrarAviso('guardado');
    error = mal;
    return !mal;
  }
  const texto = v => v === null || v === undefined ? null : JSON.stringify(v);
  const enTexto = d => Object.fromEntries(Object.keys(K).map(k => [K[k], texto(d[k])]));

  // ---------- Migraciones ----------
  /* 1 → 2: guarda una copia textual de las claves antiguas y arma el historial con las fechas reales
     que ya existían (progreso.t). No altera ninguna clave antigua: la versión 8.2.2 puede volver a abrirlas.
     Se puede repetir sin efecto y se deshace con GC.almacen.revertir(). */
  const historialDe = p => Object.entries(p.g).filter(([id]) => p.t[id])
    .map(([id, g]) => { const e = [p.t[id], id, 'c', g]; if (p.s[id] !== undefined) e.push(p.s[id]); return e; }).sort((a, b) => a[0] - b[0]);
  function migrar() {
    if (pendiente || !E.progreso.on || (leer(kEsquema)?.v || 1) >= ESQUEMA) return false;
    try {
      const viejas = Object.fromEntries(Object.keys(K).filter(k => !NUEVAS.includes(k)).map(k => [K[k], crudo(K[k])]).filter(([, v]) => v !== null));
      const hay = Object.keys(E.progreso.g).length || Object.keys(E.fichas).length || Object.keys(E.dias).length;
      if (hay && !crudo(kMigra)) poner(kMigra, JSON.stringify({ creado: Date.now(), de: 1, datos: viejas }));
      if (!E.historial.length) {
        E.historial = historialDe(E.progreso);
        if (E.historial.length) poner(K.historial, JSON.stringify(E.historial));
      }
      poner(kEsquema, JSON.stringify({ v: ESQUEMA, desde: Date.now() }));
      return true;
    } catch { return false; }
  }
  function revertir() {
    const copia = leer(kMigra), c = { [kEsquema]: null };
    for (const k of NUEVAS) c[K[k]] = null;
    if (copia?.datos) {
      for (const k in K) if (!NUEVAS.includes(k)) c[K[k]] = typeof copia.datos[K[k]] === 'string' ? copia.datos[K[k]] : null;
      c[kMigra] = null;
    }
    const ok = transaccion(c) === 'hecho';
    cargar();
    return ok && !!copia;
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
  const claves = () => [...Object.values(K), kEsquema, kMigra, kPrevia, kIlegible];
  const foto = () => Object.fromEntries(claves().map(k => [k, crudo(k)]));
  const esquema = () => JSON.stringify({ v: ESQUEMA, desde: Date.now() });
  // Devuelve true solo si se comprobó que lo anterior quedó de vuelta.
  function reponer(f) {
    const c = { ...f, [kSin]: null }, ahora = { ...foto(), [kSin]: crudo(kSin) }, estado = transaccion(c);
    if (estado === 'dudoso') return false;
    // Con el navegador lleno puede no caber el diario. Aquí se puede escribir sin él: f sigue en memoria para reintentar.
    if (estado === 'intacto') {
      const escribir = m => { for (const k in m) localStorage.removeItem(k); for (const k in m) if (m[k] !== null) localStorage.setItem(k, m[k]); };
      try { escribir(c); } catch {}
      if (!iguales(c)) { try { escribir(ahora); } catch {} return false; }
    }
    visita.clear();
    cargar();
    GC.emitir('datos');
    return true;
  }
  function encender() {
    const d = { ...E, progreso: { ...E.progreso, on: true } };
    if (transaccion({ ...enTexto(d), [kEsquema]: esquema(), [kSin]: null }) !== 'hecho') return false;
    E.progreso.on = true;
    sucias.clear();
    return true;
  }
  // Apagar borra lo guardado, pero lo de esta visita sigue en memoria hasta cerrar la página.
  function apagar() {
    const f = foto();
    // El orden importa: la elección de no guardar se anota antes de borrar.
    try { localStorage.setItem(kSin, '1'); } catch {}
    for (const k of [...claves(), kDiario]) try { localStorage.removeItem(k); } catch {}
    pendiente = null;
    sucias.clear();
    E.progreso.on = false;
    // hecho: se comprobó que en el disco no queda nada.
    return Object.assign(() => reponer(f), { hecho: claves().every(k => enDisco(k) === null) });
  }
  function borrar() {
    const f = foto(), on = E.progreso.on, cfg = E.progreso.cfg, memoria = on ? null : { ...E };
    for (const k in K) if (k !== 'gustoBloque') E[k] = vacio(k);
    E.progreso.on = on;
    if (cfg) E.progreso.cfg = cfg;
    visita.clear();
    if (on) {
      // Se quita todo antes de escribir lo vacío: así también funciona con el navegador lleno.
      for (const k of [...claves(), kDiario]) if (k !== kEsquema && k !== K.gustoBloque) try { localStorage.removeItem(k); } catch {}
      pendiente = null;
      guardar(...Object.keys(K));
    }
    return Object.assign(() => { if (!memoria) return reponer(f); Object.assign(E, memoria); GC.emitir('datos'); return true; },
      { hecho: !on || Object.keys(K).every(k => k === 'progreso' ? !Object.keys(obj(leer(K.progreso)).g || {}).length : k === 'gustoBloque' || enDisco(K[k]) === texto(E[k]) || enDisco(K[k]) === null) });
  }

  // ---------- Respaldos ----------
  function exportar() {
    return { app: 'grado-chile', formato: 1, esquema: ESQUEMA, version: GC.version, creado: new Date().toISOString(),
      datos: Object.fromEntries(Object.entries(E).filter(([, v]) => v !== null)) };
  }
  /* Revisa un respaldo sin escribir nada. Devuelve { error, tipo } si no sirve o, si sirve:
     datos      lo que se puede usar, ya saneado;
     faltan     partes que no vienen o no se pueden usar: al reemplazar se conserva lo que haya aquí;
     descartes  qué se dejó fuera, en palabras para el estudiante;
     vacio      true si es un respaldo completo y legítimo, pero sin actividad. */
  const SIEMPRE = ['progreso', 'fichas', 'dias', 'favoritas', 'historial'];
  const esObjeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const bienFormado = { progreso: v => esObjeto(v) && esObjeto(v.g) && ['s', 'b', 't', 'cfg'].every(k => v[k] === undefined || v[k] === null || esObjeto(v[k])), historial: Array.isArray,
    favoritas: v => esObjeto(v) && Array.isArray(v.q) && Array.isArray(v.c) };
  const cuenta = {
    progreso: (a, b) => new Set(['g', 's', 'b', 't'].flatMap(k => Object.keys(a[k] || {}).filter(id => !Object.hasOwn(b[k], id)))).size,
    fichas: (a, b) => Object.keys(a).length - Object.keys(b).length,
    dias: (a, b) => Object.entries(a).reduce((n, [d, l]) => n + (Array.isArray(l) ? new Set(l).size - (b[d]?.length || 0) : 1), 0),
    favoritas: (a, b) => new Set(a.q).size + new Set(a.c).size - b.q.length - b.c.length,
    historial: (a, b) => Math.min(a.length, TOPE) - b.length,
    plan: (a, b) => a.items.length - b.items.length
  };
  const FALLO = {
    grande: 'El archivo es demasiado grande para ser un respaldo de Grado Chile.',
    vacio: 'El archivo está vacío. Vuelve a descargar el respaldo.',
    danado: 'El respaldo está dañado o se cortó al descargarlo. Vuelve a descargarlo desde el otro dispositivo.',
    ilegible: 'El archivo no se puede leer. Elige el .json que descargaste desde Grado Chile.',
    ajeno: 'Este archivo no es un respaldo de Grado Chile.',
    incompatible: 'El respaldo se hizo con una versión más nueva. Actualiza la página con conexión y vuelve a intentarlo.',
    incompleto: 'El respaldo está incompleto: no trae ningún dato de estudio. No se importó nada.',
    tipos: 'Los datos del respaldo no tienen el formato esperado. No se importó nada.'
  };
  function revisar(archivo) {
    const no = tipo => ({ error: FALLO[tipo], tipo });
    let v;
    if (archivo.length > PESO) return no('grande');
    if (!archivo.trim()) return no('vacio');
    try { v = JSON.parse(archivo); } catch { return no(/"app"\s*:\s*"grado-chile"/.test(archivo) ? 'danado' : 'ilegible'); }
    if (v?.app !== 'grado-chile') return no('ajeno');
    if (v.formato === undefined || v.esquema === undefined || v.datos === undefined || v.datos === null) return no('incompleto');
    if (!entero(v.formato, 1, 1e6) || !entero(v.esquema, 1, 1e6) || !esObjeto(v.datos)) return no('tipos');
    if (v.formato !== 1 || v.esquema > ESQUEMA) return no('incompatible');
    const datos = {}, faltan = [], descartes = [], vienen = Object.keys(K).filter(k => v.datos[k] !== undefined && v.datos[k] !== null);
    if (!vienen.length) return no('incompleto');
    // La versión 1 no tenía favoritas, historial ni plan: que no vengan es normal.
    const viejo = v.esquema < 2, nueva = k => viejo && NUEVAS.includes(k);
    let utiles = 0;
    for (const k in K) {
      const a = v.datos[k];
      datos[k] = vacio(k);
      if (!vienen.includes(k)) {
        if (nueva(k)) faltan.push(k);
        else if (SIEMPRE.includes(k) && !viejo || k === 'progreso') { faltan.push(k); descartes.push(NOMBRE[k] + ': no viene en el archivo.'); }
        continue;
      }
      const limpio = (bienFormado[k] || esObjeto)(a) ? sanear[k](a) : null;
      if (limpio === null) { faltan.push(k); descartes.push(NOMBRE[k] + ': no se puede leer.'); continue; }
      datos[k] = limpio;
      utiles++;
      const n = cuenta[k]?.(a, limpio) || 0;
      if (n > 0) descartes.push(NOMBRE[k] + ': ' + GC.uno(n, 'dato no válido o que no está en el banco', 'datos no válidos o que no están en el banco') + '.');
      if (k === 'historial' && a.length > TOPE) descartes.push('Historial: se conservan las 3.000 respuestas más recientes.');
    }
    if (!utiles) return no('tipos');
    // El historial de un respaldo antiguo se arma con las fechas que trae, igual que al migrar.
    if (viejo && faltan.includes('historial') && !faltan.includes('progreso')) { datos.historial = historialDe(datos.progreso); faltan.splice(faltan.indexOf('historial'), 1); }
    const ajenas = Object.keys(v.datos).filter(k => !(k in K)).length;
    if (ajenas) descartes.push(GC.uno(ajenas, 'parte desconocida', 'partes desconocidas') + ' del archivo.');
    datos.progreso.on = true;
    return { datos, faltan, descartes, vacio: !faltan.some(k => !nueva(k)) && !hayDatos(datos), creado: typeof v.creado === 'string' && !isNaN(Date.parse(v.creado)) ? v.creado : null };
  }
  // Cualquier cosa que el estudiante haya hecho o elegido cuenta, no solo las marcas.
  const hayDatos = (d = E) => ['g', 's', 'b', 't'].some(k => Object.keys(d.progreso[k]).length) || !!d.progreso.cfg || ['fichas', 'dias'].some(k => Object.keys(d[k]).length)
    || d.favoritas.q.length + d.favoritas.c.length + d.historial.length > 0 || ['plan', 'simulacro', 'mixta', 'ronda', 'sesion', 'gustoBloque'].some(k => d[k]) || !!(d.bloques?.n || d.bloques?.min);
  const resumen = (d = E) => ({ marcadas: Object.keys(d.progreso.g).length, sabidas: Object.values(d.progreso.g).filter(x => x === 2).length,
    fichas: Object.keys(d.fichas).length, dias: Object.keys(d.dias).length, favoritas: d.favoritas.q.length + d.favoritas.c.length, historial: d.historial.length, plan: d.plan ? 'Sí' : 'No',
    curso: ['simulacro', 'mixta', 'ronda'].filter(k => d[k]).length });
  // Combinar: ante dos versiones de lo mismo, gana la más reciente.
  function combinar(d) {
    const p = structuredClone(E.progreso), q = d.progreso, r = { ...structuredClone(d), progreso: p };
    for (const id in q.g) if (p.g[id] === undefined || (q.t[id] || 0) > (p.t[id] || 0)) for (const k of ['g', 'b', 't', 's']) if (q[k][id] !== undefined) p[k][id] = q[k][id];
    // La coincidencia de lo que se comparó sin marcar también se conserva.
    for (const id in q.s) if (p.s[id] === undefined) p.s[id] = q.s[id];
    if (!p.cfg && q.cfg) p.cfg = structuredClone(q.cfg);
    r.fichas = structuredClone(E.fichas);
    for (const id in d.fichas) if (!r.fichas[id] || d.fichas[id].last > r.fichas[id].last) r.fichas[id] = d.fichas[id];
    r.dias = structuredClone(E.dias);
    for (const f in d.dias) r.dias[f] = [...new Set([...(r.dias[f] || []), ...d.dias[f]])];
    for (const k of ['q', 'c']) r.favoritas[k] = [...new Set([...E.favoritas[k], ...d.favoritas[k]])];
    r.historial = sanear.historial([...new Map([...E.historial, ...d.historial].map(e => [e[0] + e[1] + e[2], e])).values()]);
    for (const k of ['sesion', 'plan', 'ronda', 'mixta', 'simulacro', 'gustoBloque', 'bloques']) r[k] = E[k] ?? d[k];
    return r;
  }
  /* r es lo que devuelve revisar(). Nada cambia en memoria ni en el disco si no se completa todo.
     Devuelve { estado, copia }: estado como en transaccion(); copia es true solo si quedó escrita y comprobada. */
  function importar(r, modo) {
    const nuevo = modo === 'combinar' ? combinar(r.datos) : structuredClone(r.datos), habia = hayDatos();
    if (modo !== 'combinar') for (const k of r.faltan) nuevo[k] = structuredClone(E[k]);
    nuevo.progreso.on = true;
    const c = { ...enTexto(nuevo), [kEsquema]: esquema(), [kSin]: null };
    if (habia) {
      c[kPrevia] = JSON.stringify(exportar());
      // La copia tiene que poder restaurarse entera; si no, no se importa.
      const p = revisar(c[kPrevia]);
      if (p.error || p.descartes.length) return { estado: 'intacto', copia: false };
    }
    const estado = transaccion(c);
    if (estado !== 'hecho') return { estado, copia: false };
    Object.assign(E, nuevo);
    sucias.clear();
    visita.clear();
    GC.emitir('datos');
    return { estado, copia: habia };
  }
  // Copias que quedaron en este navegador: la de antes de importar y la de antes de la versión 2.
  function copias() {
    const l = [], previa = crudo(kPrevia), migra = leer(kMigra);
    const sumar = (id, nombre, t) => { const r = revisar(t); if (!r.error) l.push({ id, nombre, creado: r.creado, texto: t }); };
    if (previa) sumar('previa', 'Antes de tu última importación', previa);
    if (esObjeto(migra?.datos)) {
      const datos = {};
      for (const k in K) try { if (migra.datos[K[k]]) datos[k] = JSON.parse(migra.datos[K[k]]); } catch {}
      sumar('migra', 'Tu progreso al llegar a la versión 2', JSON.stringify({ app: 'grado-chile', formato: 1, esquema: 1, creado: fecha(migra.creado) ? new Date(migra.creado).toISOString() : undefined, datos }));
    }
    return l;
  }

  // 'recuperado': un cambio quedó a medias y se repuso lo anterior. 'pendiente': no se pudo reponer todavía.
  const arranque = recuperar(), ilegibles = pendiente ? [] : apartar();
  cargar();
  const migrado = migrar();
  // Otra pestaña guardó algo: se vuelve a leer, así ninguna pisa a la otra.
  window.addEventListener('storage', e => { if (e.key === null || [...claves(), kDiario].includes(e.key)) { if (pendiente && enDisco(kDiario) === null) pendiente = null; const on = E.progreso.on; cargar(); if (!on && !E.progreso.on) return; GC.emitir('otra-pestana'); } });

  GC.almacen = { K, ESQUEMA, guardar, marcar, desmarcar, valorarFicha, deshacerFicha, favorita, encender, apagar, borrar, exportar, revisar, resumen, importar, copias, cargar, migrar, revertir, migrado, arranque, ilegibles, hayDatos, pendiente: () => !!pendiente,
    tocada: id => visita.get(id)?.dia === GC.dia(), hayActividad: () => Object.keys(E.progreso.g).length + Object.keys(E.fichas).length > 0 || !!E.sesion };
})();
