/* Grado Chile · Continuidad y selección rápida · José Aguayo · CC BY-NC 4.0
   Recuerda la última cédula abierta y ofrece atajos en Ajustar. Usa los controles que ya
   existen; no cambia las reglas de app.js. Solo guarda si el estudiante activó el guardado. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'grado-chile-sesion-v1';
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const guarda = () => !!read('grado-chile-v1')?.on;
  const cedulas = new Map(window.CEDULAS.map(c => [c.id, c]));

  // ---------- Continuar ----------
  function valida(p) {
    const c = cedulas.get(p?.c);
    return c && Number.isInteger(p.i) && p.i >= 0 && p.i < c.qs.length ? { c: p.c, i: p.i } : null;
  }
  let ultima = guarda() ? valida(read(key)) : null;
  function anotar() {
    const abiertas = document.querySelectorAll('#ced .q[data-q]');
    if (!abiertas.length) return;
    const id = abiertas[abiertas.length - 1].dataset.q;
    const corte = id.lastIndexOf('-');
    ultima = valida({ c: id.slice(0, corte), i: Number(id.slice(corte + 1)) });
    try { if (ultima && guarda()) localStorage.setItem(key, JSON.stringify(ultima)); } catch {}
  }
  function ofrecer() {
    const caja = $('seguir');
    const id = ultima && ultima.c + '-' + ultima.i;
    const disponible = ultima && window.GradoTarjetas.disponible(id);
    caja.hidden = !disponible;
    caja.replaceChildren();
    if (!disponible) return;
    const c = cedulas.get(ultima.c);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'link';
    boton.dataset.try = id;
    boton.textContent = 'Continuar con ' + c.t;
    const detalle = document.createElement('span');
    detalle.className = 'fine';
    detalle.textContent = 'Pregunta ' + (ultima.i + 1) + ' de ' + c.qs.length;
    caja.append(boton, detalle);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a');
    if (!b) return;
    if (b.id === 'off-y' || b.id === 'rst-y') {
      ultima = null;
      try { localStorage.removeItem(key); } catch {}
      return;
    }
    const d = b.dataset;
    if (d.hint || d.eval || d.open || d.next || d.c || d.gq || b.id === 'rand' || b.id === 'rand2') queueMicrotask(anotar);
  });
  document.addEventListener('input', e => { if (e.target.dataset?.t) anotar(); });
  document.addEventListener('change', e => { if (e.target.id === 'pick') queueMicrotask(anotar); });

  // ---------- Atajos de selección ----------
  const atajos = $('atajos');
  const materias = window.MATERIAS.map(m => m.id);
  const marcado = b => b.getAttribute('aria-pressed') === 'true';
  function aplicar(tipo, valor) {
    // Cada clic redibuja la lista, así que el control se busca de nuevo en cada paso.
    if (tipo === 'mat') {
      for (const id of materias) {
        const quiere = valor === 'todas' || valor === id;
        if ($('mat-' + id).checked !== quiere) $('mat-' + id).click();
        if (!quiere) continue;
        for (const area of window.AREAS.filter(a => a.m === id)) {
          const chip = document.querySelector(`#mats [data-area="${area.id}"]`);
          if (!marcado(chip)) chip.click();
        }
      }
    }
    pintar();
  }
  function pintar() {
    if (!$('mats').children.length) return;
    const activas = materias.filter(id => $('mat-' + id).checked);
    const completas = [...$('mats').querySelectorAll('[data-area]:not(:disabled)')].every(marcado);
    for (const b of atajos.querySelectorAll('button')) {
      const v = b.dataset.atajo;
      b.setAttribute('aria-pressed', String(completas && (v === 'todas' ? activas.length === materias.length : activas.length === 1 && activas[0] === v)));
    }
  }
  const nombre = { todas: 'Todas', ...Object.fromEntries(window.MATERIAS.map(m => [m.id, 'Solo ' + m.name.replace('Derecho ', '')])) };
  for (const [id, texto] of Object.entries(nombre)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.atajo = id;
    b.textContent = texto;
    atajos.append(b);
  }
  atajos.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) aplicar('mat', b.dataset.atajo);
  });
  new MutationObserver(pintar).observe($('mats'), { childList: true });
  pintar();

  window.addEventListener('hashchange', ofrecer);
  document.addEventListener('DOMContentLoaded', ofrecer);
})();
