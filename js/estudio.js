/* Grado Chile · Cálculos de estudio · CC BY-NC 4.0
   Alcance, indicadores, sesiones, recomendación y búsqueda. Aquí no se dibuja nada.
   Los criterios se explican al estudiante en Progreso: si cambian, hay que cambiar ese texto. */
(() => {
  'use strict';
  const GC = window.GC, E = GC.E;
  const { split } = window.GradoRepaso, { normalizar } = window.GradoCercania;

  // ---------- Alcance: qué entra en la práctica ----------
  const cfg = GC.cfg = { mats: Object.fromEntries([...GC.materias.keys()].map(m => [m, true])), areas: Object.fromEntries([...GC.areas.keys()].map(a => [a, true])), lv: { B: true, M: true, D: true }, mode: 'ced', n: 10 };
  const leerCfg = () => { for (const k of ['mats', 'areas', 'lv']) Object.assign(cfg[k], E.progreso.cfg?.[k]); if ([10, 20, 30, 0].includes(E.progreso.cfg?.n)) cfg.n = E.progreso.cfg.n; };
  leerCfg();
  GC.al('datos', leerCfg);
  GC.guardarCfg = () => { E.progreso.cfg = structuredClone(cfg); GC.almacen.guardar('progreso'); };
  const dentro = o => !!(cfg.mats[o.m] && cfg.areas[o.area] && cfg.lv[o.q.n]);
  GC.alcance = {
    dentro, lista: () => GC.preguntas.filter(dentro),
    todo: () => GC.preguntas.every(dentro),
    abrir() { for (const k of ['mats', 'areas', 'lv']) for (const x in cfg[k]) cfg[k][x] = true; GC.guardarCfg(); },
    texto() {
      const n = GC.alcance.lista().length, partes = [];
      const mats = [...GC.materias.values()].filter(m => cfg.mats[m.id]), lv = 'BMD'.split('').filter(l => cfg.lv[l]);
      if (mats.length < 3 && mats.length) partes.push('solo ' + GC.lista.format(mats.map(m => m.corto)));
      if ([...GC.areas.values()].some(a => cfg.mats[a.m] && !cfg.areas[a.id])) partes.push('algunos temas');
      if (lv.length < 3 && lv.length) partes.push('nivel ' + GC.lista.format(lv.map(l => GC.nivel[l].toLowerCase())));
      return GC.uno(n, 'pregunta', 'preguntas') + (partes.length ? ': ' + partes.join(', ') : ' de todas las materias');
    }
  };

  // ---------- Indicadores ----------
  const MIN_DOMINIO = GC.MIN_DOMINIO = 5;
  // Cobertura: cuánto se ha respondido. Dominio: qué tan bien, solo sobre lo respondido.
  GC.medir = lista => {
    const n = [0, 0, 0];
    for (const o of lista) { const g = E.progreso.g[o.id]; if (g !== undefined) n[g]++; }
    const hechas = n[0] + n[1] + n[2];
    return { total: lista.length, no: n[0], medias: n[1], sabe: n[2], hechas, cobertura: lista.length ? hechas / lista.length : 0, dominio: hechas >= Math.min(MIN_DOMINIO, lista.length) && hechas ? (2 * n[2] + n[1]) / (2 * hechas) : null };
  };
  GC.pendientes = (lista = GC.preguntas) => split(lista, E.fichas).due;
  GC.falladas = (lista = GC.preguntas) => lista.filter(o => E.progreso.g[o.id] === 0 || E.progreso.g[o.id] === 1);
  // Las que cuestan: dos o más fallas registradas, en preguntas o en flashcards.
  GC.cuestan = () => { const n = {}; for (const e of E.historial) if (e[3] === 0) n[e[1]] = (n[e[1]] || 0) + 1; return new Set(Object.keys(n).filter(id => n[id] > 1)); };
  const nivel = { B: 0, M: 1, D: 2 };
  GC.porNivel = l => l.slice().sort((a, b) => nivel[a.q.n] - nivel[b.q.n]);
  GC.reforzar = (lista = GC.preguntas, max = 3) => [...GC.areas.values()].map(a => ({ a, ...GC.medir(lista.filter(o => o.area === a.id)) }))
    .filter(r => r.hechas >= 2 && (2 * r.sabe + r.medias) / (2 * r.hechas) < .8)
    .sort((x, y) => (2 * x.sabe + x.medias) / x.hechas - (2 * y.sabe + y.medias) / y.hechas).slice(0, max);

  // ---------- Sesiones ----------
  // Una sesión es una seguidilla de respuestas con menos de 30 minutos entre una y otra.
  GC.sesiones = (filtro = () => true) => {
    const r = [];
    for (const e of E.historial) {
      if (!filtro(GC.porId.get(e[1]))) continue;
      let s = r[r.length - 1];
      if (!s || e[0] - s.fin > 18e5) r.push(s = { ini: e[0], fin: e[0], entradas: [] });
      s.fin = e[0];
      s.entradas.push(e);
    }
    return r.reverse();
  };
  GC.racha = () => {
    const d = new Date();
    let i = E.dias[GC.dia(d)] ? 0 : -1, n = 0;
    while (E.dias[GC.dia(d, i--)]) n++;
    return n;
  };

  // ---------- Dónde quedé ----------
  GC.ultima = () => {
    const s = E.sesion;
    if (!s) return null;
    const ced = GC.cedulas.get(s.c), l = ced.preguntas;
    // La pendiente es la primera sin responder desde donde quedó; si no hay, la primera de la cédula.
    const o = l.slice(s.i).find(x => E.progreso.g[x.id] === undefined) || l.find(x => E.progreso.g[x.id] === undefined) || null;
    return { ced, o: o || l[s.i], completa: !o };
  };
  GC.rutaPregunta = o => '#practica/' + o.ced.id + '/' + (o.i + 1);

  // ---------- Recomendación ----------
  /* Orden fijo y explicable: 1) repasos vencidos, 2) cédula a medio terminar, 3) preguntas falladas,
     4) materia con menos cobertura. El tiempo disponible define cuántas caben. */
  GC.recomendar = (min = 20) => {
    const seg = min * 60, vence = GC.pendientes(), u = GC.ultima(), fallas = GC.falladas();
    const l = [];
    if (vence.length) {
      const n = Math.min(vence.length, Math.max(1, Math.floor(seg / GC.costo.ficha)), 20);
      l.push({ tipo: 'fichas', titulo: 'Repasa ' + GC.uno(n, 'flashcard pendiente', 'flashcards pendientes'), porque: vence.length === 1 ? 'Su fecha de repaso ya llegó. Repasarla a tiempo cuesta menos que volver a aprenderla.' : 'La fecha de repaso de ' + vence.length + ' ya llegó. Repasarlas a tiempo cuesta menos que volver a aprenderlas.', seg: n * GC.costo.ficha, boton: 'Repasar lo pendiente', n });
    }
    const caben = lista => { const r = []; let t = 0; for (const o of lista) { if (r.length && t + GC.costo[o.q.n] > seg) break; r.push(o); t += GC.costo[o.q.n]; } return [r, t]; };
    if (u && !u.completa) {
      const [r, t] = caben(u.ced.preguntas.filter(o => E.progreso.g[o.id] === undefined));
      l.push({ tipo: 'cedula', titulo: 'Sigue con ' + u.ced.t, porque: 'La dejaste en la pregunta ' + (u.o.i + 1) + ' de ' + u.ced.preguntas.length + '.', seg: t, ruta: GC.rutaPregunta(u.o), boton: 'Continuar la cédula', m: u.ced.m, n: r.length });
    }
    if (fallas.length > 2 || (fallas.length && !l.length)) {
      const [r, t] = caben(GC.porNivel(fallas));
      l.push({ tipo: 'falladas', titulo: 'Vuelve sobre ' + GC.uno(r.length, 'pregunta que no salió', 'preguntas que no salieron') + ' del todo', porque: 'Marcaste ' + fallas.length + ' como «a medias» o «no la sabía». Van de la más básica a la más difícil.', seg: t, ids: r.map(o => o.id), boton: 'Repasar las falladas' });
    }
    const mats = [...GC.materias.values()].map(m => ({ m, x: GC.medir(GC.preguntas.filter(o => o.m === m.id)) })).sort((a, b) => a.x.cobertura - b.x.cobertura);
    for (const { m, x } of mats) {
      const c = [...GC.cedulas.values()].find(c => c.m === m.id && c !== (u && !u.completa ? u.ced : null) && c.preguntas.some(o => E.progreso.g[o.id] === undefined));
      if (!c) continue;
      const faltan = c.preguntas.filter(o => E.progreso.g[o.id] === undefined), [r, t] = caben(faltan);
      l.push({ tipo: 'nueva', titulo: (faltan.length < c.preguntas.length ? 'Completa ' : 'Empieza ') + c.t, porque: x.hechas ? m.name + ' es la materia que menos has cubierto: ' + x.hechas + ' de ' + x.total + ' preguntas.' : 'Todavía no respondes nada de ' + m.name + '.', seg: t, ruta: GC.rutaPregunta(faltan[0]), boton: 'Practicar la cédula', m: m.id, n: r.length });
      break;
    }
    if (!l.length) l.push({ tipo: 'comision', titulo: 'Haz un simulacro ante la comisión', porque: 'Ya respondiste todo el banco. Toca juntar las materias y decirlas en voz alta.', seg, ruta: '#comision', boton: 'Ir al simulacro' });
    return l;
  };
  GC.accion('seguir-recomendacion', b => {
    const r = GC.recomendar(+b.dataset.min || 20).find(x => x.tipo === b.dataset.tipo);
    if (!r) return;
    if (r.tipo === 'fichas') GC.fichas.iniciar({ order: 'due', subject: 'all', size: r.n });
    else if (r.ids) GC.ronda.iniciar(r.ids, 'Repaso de falladas');
    else location.hash = r.ruta;
  });

  // ---------- Búsqueda ----------
  // Sin distinguir tildes ni mayúsculas. Los números se buscan primero en las normas citadas.
  const cuerpos = { cc: 'cc', 'codigo civil': 'cc', cpc: 'cpc', cot: 'cot', cpr: 'cpr', constitucion: 'cpr', 'constitucion politica': 'cpr' };
  const fichero = GC.preguntas.map(o => {
    const normas = [];
    for (const trozo of o.q.art.split(';')) {
      const cod = (normalizar(trozo).match(/\b(cc|cpc|cot|cpr|cpp|cp)\b/g) || []).pop();
      const limpio = normalizar(trozo).replace(/\bley\s+(n°\s*)?[\d.]+/g, '').replace(/n°\s*\d+(\s*(,|y)\s*\d+(?=\s*(,|y|cpr|$)))*/g, ' ').replace(/inc(isos?|\.)?\s*\d+/g, ' ').replace(/letra\s+\w/g, ' ');
      for (const m of limpio.matchAll(/(\d+)(?:\s*(?:a|al|-)\s*(\d+))?/g)) {
        const a = +m[1], b = m[2] ? +m[2] : a;
        normas.push([a, b >= a && b - a < 400 ? b : a, cod]);
      }
    }
    return { o, normas, p: normalizar(o.q.q), t: normalizar(o.ced.t + ' ' + o.ced.area.name), todo: normalizar([o.ced.t, o.ced.area.name, o.q.q, o.q.r, o.q.a, o.q.art].join(' ')) };
  });
  GC.buscar = consulta => {
    let q = normalizar(consulta).replace(/(\d)\.(?=\d{3}\b)/g, '$1').trim();
    if (!q) return null;
    const art = q.match(/^(?:articulos?|arts?\.?)?\s*(\d{1,4})(?:\s*(?:del?|de la)?\s*(?:el\s+|la\s+)?(.+))?$/);
    const cod = art?.[2] ? cuerpos[art[2].trim()] : null;
    if (art && (!art[2] || cod)) {
      const n = +art[1], palabra = new RegExp('\\b' + n + '\\b');
      const en = fichero.filter(f => f.normas.some(([a, b, c]) => n >= a && n <= b && (!cod || c === cod)));
      const ya = new Set(en);
      const menciona = cod ? [] : fichero.filter(f => !ya.has(f) && palabra.test(f.todo));
      return { articulo: 'artículo ' + n + (cod ? ' ' + cod.toUpperCase() : ''), lista: [...en, ...menciona].map(f => f.o), citan: en.length };
    }
    const palabras = q.replace(/\b(articulos?|arts?)\b\.?/g, ' ').split(/[^a-z0-9ñ]+/).filter(Boolean);
    if (!palabras.length) return { lista: [] };
    const puntos = f => palabras.reduce((s, w) => s + (f.t.includes(w) ? 4 : 0) + (f.p.includes(w) ? 2 : 0), 0);
    return { palabras, lista: fichero.filter(f => palabras.every(w => f.todo.includes(w))).map(f => [f, puntos(f)]).sort((a, b) => b[1] - a[1]).map(([f]) => f.o) };
  };
  // Resalta las coincidencias respetando las tildes del original.
  GC.resaltar = (texto, palabras) => {
    if (!palabras?.length) return GC.h`${texto}`;
    const plano = [...texto].map(c => normalizar(c) || c);
    let liso = '';
    const pos = [];
    plano.forEach((c, i) => { for (const x of c) { liso += x; pos.push(i); } });
    const marcas = new Set();
    for (const w of palabras) for (let i = liso.indexOf(w); i >= 0; i = liso.indexOf(w, i + 1)) for (let j = i; j < i + w.length; j++) marcas.add(pos[j]);
    let r = '', abierto = false;
    [...texto].forEach((c, i) => {
      if (marcas.has(i) !== abierto) { r += abierto ? '</mark>' : '<mark>'; abierto = !abierto; }
      r += GC.esc(c);
    });
    return GC.crudo(r + (abierto ? '</mark>' : ''));
  };
})();
