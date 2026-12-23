/* Grado Chile · Plan de estudio · CC BY-NC 4.0
   Reparte las cédulas entre hoy y el examen. Se calcula en el navegador y con fechas locales.
   Regenerar el plan nunca toca el progreso. */
(() => {
  'use strict';
  const GC = window.GC, { h, $, uno, accion } = GC, E = GC.E, A = GC.almacen;
  const DIAS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mié'], [4, 'Jue'], [5, 'Vie'], [6, 'Sáb'], [0, 'Dom']];
  const falta = c => c.preguntas.filter(o => E.progreso.g[o.id] !== 2);
  const costo = c => falta(c).reduce((a, o) => a + GC.costo[o.q.n], 0) / 60;
  const listo = (x, desde) => x.t === 'ced' && GC.cedulas.get(x.c).preguntas.every(o => E.progreso.t[o.id] >= desde || E.progreso.g[o.id] === 2);

  /* Criterio: cada día reserva un quinto del tiempo para flashcards; el resto son cédulas.
     El último 15 % de los días (máximo 7) queda para repaso general y simulacros.
     Van primero las materias prioritarias y, dentro de ellas, se alternan las materias. */
  function calcular({ examen, dias, min, prio, libres }) {
    const f = [], hoy = GC.dia();
    for (let i = 0; i < 400; i++) { const d = GC.dia(new Date(), i); if (d >= examen) break; if (dias.includes(new Date(d + 'T12:00:00').getDay()) && !libres.includes(d)) f.push(d); }
    const cierre = f.length > 4 ? Math.min(7, Math.max(1, Math.round(f.length * .15))) : 0;
    const estudio = f.slice(0, f.length - cierre), final = f.slice(f.length - cierre), util = min * .8;
    const grupos = [...GC.materias.keys()].map(m => ({ m, p: prio.includes(m) ? 0 : 1, l: [...GC.cedulas.values()].filter(c => c.m === m && costo(c) > 0) }));
    const cola = [];
    for (const p of [0, 1]) { const g = grupos.filter(x => x.p === p).map(x => x.l.slice()); while (g.some(l => l.length)) for (const l of g) if (l.length) cola.push(l.shift()); }
    const total = cola.reduce((a, c) => a + costo(c), 0), hay = estudio.length * util, items = [], fuera = [];
    // Con tiempo de sobra se reparte en todos los días; si falta, se llena cada día y lo demás queda fuera.
    const ritmo = Math.min(util, Math.max(total / Math.max(1, estudio.length), 1));
    let i = 0, usado = 0, acum = 0;
    for (const c of cola) {
      const k = costo(c);
      if (acum + k > hay + util * .25) { fuera.push(c.id); continue; }
      while (i < estudio.length - 1 && usado > 0 && usado + k / 2 > ritmo) { usado -= ritmo; i++; }
      if (!estudio.length) { fuera.push(c.id); continue; }
      items.push({ f: estudio[i], t: 'ced', c: c.id });
      usado += k; acum += k;
    }
    final.forEach((d, j) => items.push({ f: d, t: j % 2 ? 'comision' : 'general' }));
    return { examen, dias, min, prio, libres, items, fuera, hecho: Date.now(), necesita: Math.round(total), hay: Math.round(hay), habiles: f.length, desde: hoy };
  }

  function formulario(p) {
    const manana = GC.dia(new Date(), 2), v = p || { examen: '', dias: [1, 2, 3, 4, 5], min: 60, prio: [], libres: [] };
    return h`<form data-form="plan" class="plan-form" novalidate>
<label class="campo"><span>Fecha del examen</span><input type="date" name="examen" min="${manana}" value="${v.examen}" required aria-describedby="plan-error"></label>
<p id="plan-error" class="error" role="alert"></p>
<fieldset class="ajuste"><legend>Días en que estudias</legend><p class="menor">Los que no marques quedan como descanso.</p><div class="temas">${DIAS.map(([d, t]) => h`<label class="chip"><input type="checkbox" name="dia" value="${d}" ${v.dias.includes(d) ? GC.crudo('checked') : ''}><span>${t}</span></label>`)}</div></fieldset>
<label class="campo"><span>Tiempo por día</span><select name="min">${[[15, '15 minutos'], [30, '30 minutos'], [45, '45 minutos'], [60, '1 hora'], [90, '1 hora y media'], [120, '2 horas'], [180, '3 horas']].map(([n, t]) => h`<option value="${n}" ${v.min === n ? GC.crudo('selected') : ''}>${t}</option>`)}</select></label>
<fieldset class="ajuste"><legend>Materias prioritarias</legend><p class="menor">Van primero. Si el tiempo no alcanza, son las que quedan dentro.</p><div class="temas">${[...GC.materias.values()].map(m => h`<label class="chip"><input type="checkbox" name="prio" value="${m.id}" ${v.prio.includes(m.id) ? GC.crudo('checked') : ''}><span>${m.corto}</span></label>`)}</div></fieldset>
<fieldset class="ajuste"><legend>Descansos puntuales</legend><div class="fila"><label class="campo"><span class="solo-voz">Fecha de descanso</span><input type="date" id="plan-libre" min="${GC.dia()}"></label><button type="button" class="boton suave" data-a="plan-libre">Agregar</button></div><ul class="fila libres" id="plan-libres">${v.libres.map(libre)}</ul></fieldset>
<div class="fila"><button type="submit" class="boton">${p ? 'Regenerar plan' : 'Crear plan'}</button>${p ? h`<button type="button" class="enlace" data-a="plan-borrar">Eliminar plan</button>` : ''}</div></form>`;
  }
  const libre = d => h`<li><button type="button" class="chip-x" data-a="plan-libre-no" data-d="${d}">${GC.fechaCorta(d)}${GC.icono('no')}<span class="solo-voz">Quitar descanso</span></button></li>`;
  const nombre = x => x.t === 'general' ? 'Repaso general' : x.t === 'comision' ? 'Simulacro ante la comisión' : GC.cedulas.get(x.c).t;
  const ruta = x => x.t === 'general' ? '#ronda' : x.t === 'comision' ? '#comision' : '#practica/' + x.c;
  function tarea(x, i) {
    const c = x.t === 'ced' && GC.cedulas.get(x.c), ok = listo(x, E.plan.hecho);
    return h`<li class="tarea" ${c ? h`data-m="${c.m}"` : ''} data-listo="${ok}"><div>${x.t === 'general' ? h`<button type="button" class="enlace emblema" data-a="ronda-nueva">Repaso general, ronda mixta</button>` : h`<a class="${c ? 'emblema' : ''}" href="${ruta(x)}">${nombre(x)}</a>`}<span class="menor">${ok ? 'Lista' : c ? 'Unos ' + GC.minutos(costo(c) * 60) : ''}</span></div>
<details class="mover"><summary aria-label="Cambiar ${nombre(x)}">Cambiar</summary><div class="fila"><label class="campo"><span>Mover a</span><input type="date" data-plan-mover="${i}" value="${x.f}" min="${GC.dia()}" max="${E.plan.examen}"></label><button type="button" class="enlace" data-a="plan-quitar" data-i="${i}">Quitar del plan</button></div></details></li>`;
  }
  function pintar(host) {
    const p = E.plan;
    if (!p) { GC.poner(host, h`<div class="ancho pagina estrecha"><h1>Plan de estudio</h1><p class="entrada">Dinos cuándo rindes y cuánto puedes estudiar. Repartimos las cédulas que te faltan, dejamos espacio para los repasos y reservamos los últimos días para simulacros.</p>${formulario()}</div>`); return; }
    const hoy = GC.dia(), quedan = Math.round((new Date(p.examen + 'T12:00:00') - new Date(hoy + 'T12:00:00')) / 864e5);
    const por = {}; p.items.forEach((x, i) => { (por[x.f] ||= []).push([x, i]); });
    const atras = p.items.map((x, i) => [x, i]).filter(([x]) => x.f < hoy && x.t === 'ced' && !listo(x, p.hecho));
    const fechas = Object.keys(por).filter(f => f >= hoy).sort(), sem = {};
    for (const f of fechas) { const d = new Date(f + 'T12:00:00'), l = GC.dia(d, -((d.getDay() + 6) % 7)); (sem[l] ||= []).push(f); }
    const due = GC.pendientes().length, ceds = p.items.filter(x => x.t === 'ced'), ya = ceds.filter(x => listo(x, p.hecho)).length;
    GC.poner(host, h`<div class="ancho pagina plan"><div class="cab"><h1>Plan de estudio</h1><p class="entrada">${quedan > 0 ? 'Rindes el ' + GC.fechaCompleta(p.examen) + '. ' + (quedan === 1 ? 'Falta 1 día.' : 'Faltan ' + quedan + ' días.') : quedan === 0 ? 'Hoy es tu examen. Que te vaya muy bien.' : 'La fecha de tu examen ya pasó. Puedes poner una nueva.'}</p></div>
${ceds.length ? h`<p>${ya} de ${uno(ceds.length, 'cédula lista', 'cédulas listas')} desde que creaste el plan.</p>${GC.barra([['listo', ya / ceds.length]], ya + ' de ' + ceds.length + ' cédulas listas')}` : ''}
${p.fuera.length ? h`<div class="franja"><p><b>El tiempo no alcanza para todo.</b> Entraron primero ${p.prio.length ? 'tus materias prioritarias' : 'las cédulas en orden, alternando materias'}. ${p.fuera.length === 1 ? 'Quedó fuera 1 cédula' : 'Quedaron fuera ' + p.fuera.length + ' cédulas'}. Puedes sumar días o minutos, o repasarlas solo con flashcards.</p><details class="plegado"><summary>Ver lo que quedó fuera</summary><ul>${p.fuera.map(c => h`<li><a href="#biblioteca/${c}">${GC.cedulas.get(c).t}</a></li>`)}</ul></details></div>` : ''}
${atras.length ? h`<section class="bloque"><h2>Quedaron de días anteriores</h2><ul class="tareas">${atras.map(([x, i]) => tarea(x, i))}</ul><button type="button" class="boton suave" data-a="plan-regenerar">Reacomodar desde hoy</button></section>` : ''}
${Object.entries(sem).map(([l, fs], n) => h`<details class="semana" ${n < 2 ? GC.crudo('open') : ''}><summary><h2>Semana del ${GC.fechaCorta(l)}</h2><span class="menor">${uno(fs.reduce((a, f) => a + por[f].length, 0), 'tarea', 'tareas')}</span></summary>${fs.map(f => h`<div class="dia-plan"><h3>${f === hoy ? 'Hoy' : GC.fechaLarga(f)}</h3><ul class="tareas">${f === hoy && due ? h`<li class="tarea"><div><button type="button" class="enlace" data-a="fichas-pendientes">Repasar ${uno(due, 'flashcard pendiente', 'flashcards pendientes')}</button></div></li>` : ''}${por[f].map(([x, i]) => tarea(x, i))}</ul></div>`)}</details>`)}
<p class="menor">Además, deja cada día unos ${Math.round(p.min * .2)} minutos para las flashcards que toquen.</p>
<details class="plegado" id="plan-editar" ${quedan < 0 ? GC.crudo('open') : ''}><summary>Cambiar fechas, días o prioridades</summary>${formulario(p)}<p class="menor">Regenerar rehace el calendario desde hoy con lo que te falta. Tus marcas y repasos no cambian.</p></details></div>`);
  }
  const leer = f => ({ examen: f.elements.examen.value, dias: [...f.querySelectorAll('[name=dia]:checked')].map(x => +x.value), min: +f.elements.min.value, prio: [...f.querySelectorAll('[name=prio]:checked')].map(x => x.value), libres: [...f.querySelectorAll('[data-a=plan-libre-no]')].map(b => b.dataset.d) });
  function crear(d) { const r = calcular(d); E.plan = r; A.guardar('plan'); pintar($('vista')); scrollTo(0, 0); GC.enfocar('#vista h1'); GC.decir('Plan listo: ' + uno(r.items.length, 'tarea', 'tareas') + (r.fuera.length ? ' y ' + r.fuera.length + ' cédulas fuera por falta de tiempo' : '') + '.'); }
  document.addEventListener('submit', e => {
    if (e.target.dataset.form !== 'plan') return;
    e.preventDefault();
    const d = leer(e.target), mal = t => { $('plan-error').textContent = t; };
    mal('');
    if (!d.examen || d.examen <= GC.dia()) { mal('Elige una fecha de examen desde mañana en adelante.'); e.target.elements.examen.focus(); return; }
    if (d.examen > GC.dia(new Date(), 400)) { mal('Elige una fecha dentro de los próximos 13 meses.'); e.target.elements.examen.focus(); return; }
    if (!d.dias.length) { mal('Marca al menos un día de estudio.'); e.target.querySelector('[name=dia]').focus(); return; }
    crear(d);
  });
  accion('plan-libre', () => { const c = $('plan-libre'), ya = [...$('plan-libres').querySelectorAll('button')].map(b => b.dataset.d); if (!c.value || ya.includes(c.value)) { c.focus(); return; } $('plan-libres').insertAdjacentHTML('beforeend', libre(c.value).toString()); GC.decir('Descanso agregado.'); c.value = ''; });
  accion('plan-libre-no', b => { b.closest('li').remove(); GC.enfocar('#plan-libre'); });
  accion('plan-regenerar', () => { const { examen, dias, min, prio, libres } = E.plan; if (examen <= GC.dia()) { $('plan-editar').open = true; GC.enfocar('[name=examen]', true); } else crear({ examen, dias, min, prio, libres }); });
  accion('plan-borrar', async () => { if (!await GC.confirmar('¿Eliminar el plan?', 'Se borra solo el calendario. Tu progreso queda igual.', 'Eliminar')) return; E.plan = null; A.guardar('plan'); pintar($('vista')); GC.enfocar('#vista h1'); });
  accion('plan-quitar', b => { const [x] = E.plan.items.splice(+b.dataset.i, 1); A.guardar('plan'); pintar($('vista')); GC.enfocar('#vista h1'); GC.avisar('Quitaste «' + nombre(x) + '» del plan.', [['Deshacer', () => { E.plan.items.push(x); A.guardar('plan'); if (GC.ruta.vista === 'plan') pintar($('vista')); }]], 'plan'); });
  document.addEventListener('change', e => { const i = e.target.dataset?.planMover; if (i === undefined) return; const x = E.plan.items[+i], f = e.target.value; if (!f || f < GC.dia() || f > E.plan.examen) { e.target.value = x.f; return; } x.f = f; A.guardar('plan'); pintar($('vista')); GC.enfocar('#vista h1'); GC.decir(nombre(x) + ' pasó al ' + GC.fechaLarga(f) + '.'); });
  GC.plan = { calcular, hoy() { const p = E.plan; if (!p || p.examen < GC.dia()) return null; const l = p.items.filter(x => x.f === GC.dia() && !listo(x, p.hecho)); return l.length ? h`<ul class="renglones">${l.map(x => h`<li><a class="renglon" ${x.t === 'ced' ? h`data-m="${GC.cedulas.get(x.c).m}"` : ''} href="${x.t === 'general' ? '#plan' : ruta(x)}"><span class="${x.t === 'ced' ? 'emblema' : ''}">${nombre(x)}</span></a></li>`)}</ul>` : h`<p>Nada pendiente hoy. <a href="#plan">Ver el plan</a></p>`; } };
  GC.vistas.plan = { titulo: 'Plan de estudio', dibujar: pintar };
})();
