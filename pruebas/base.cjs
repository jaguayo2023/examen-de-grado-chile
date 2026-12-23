const base = require('@playwright/test'), { AxeBuilder } = require('@axe-core/playwright'), path = require('path');
const { servir } = require('./servidor.cjs');
// GC_RAIZ permite correr las pruebas contra otra versión extraída, para confirmar que detectan sus errores.
const RAIZ = process.env.GC_RAIZ ? path.resolve(process.env.GC_RAIZ) : path.join(__dirname, '..'), V8 = path.join(__dirname, 'resultados', 'v8'), V200 = path.join(__dirname, 'resultados', 'v200');
const fs = require('fs'), hay = d => fs.existsSync(path.join(d, 'index.html')), VERSION = /VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8'))[1];
// Datos sintéticos con el formato exacto de la versión 8. Nunca se usa un progreso real.
function datosV8(ahora = Date.now()) {
  const dia = n => { const d = new Date(ahora + n * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const p = { on: true, g: {}, s: {}, b: {}, t: {} };
  ['jurisdiccion-0:2', 'jurisdiccion-1:2', 'jurisdiccion-2:1', 'competencia-0:0', 'competencia-1:1', 'nulidad-0:0', 'nulidad-1:1', 'nulidad-2:0', 'ajconcepto-0:2', 'basesinst-0:2']
    .forEach((x, i) => { const [id, v] = x.split(':'); p.g[id] = +v; p.b[id] = +v; p.t[id] = ahora - (200 - i * 14) * 36e5; });
  p.s['jurisdiccion-0'] = 72;
  p.cfg = { mats: { pro: true, civ: true, con: true }, areas: { org: true, ord: true, rec: true, esp: true, aj: true, obl: true, bie: true, cbas: true, cder: true, corg: true }, lv: { B: true, M: true, D: true }, mode: 'ced', n: 10 };
  const f = {};
  ['jurisdiccion-0', 'jurisdiccion-1', 'nulidad-0', 'derechos-1', 'bienesclas-0', 'tc-0'].forEach((id, i) => { f[id] = { step: i % 3, due: dia(i < 4 ? -i : i), last: dia(-6), rating: 1 + i % 3 }; });
  return { 'grado-chile-v1': p, 'grado-chile-flashcards-v1': f, 'grado-chile-actividad-v1': { [dia(-1)]: ['jurisdiccion-0', 'fc:tc-0'], [dia(-2)]: ['nulidad-0'], [dia(-3)]: ['competencia-0', 'competencia-1'] }, 'grado-chile-sesion-v1': { c: 'jurisdiccion', i: 2 } };
}
const sembrar = (page, d = datosV8()) => page.addInitScript(d => { if (sessionStorage.getItem('sembrado')) return; sessionStorage.setItem('sembrado', '1'); for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); }, d);
const leer = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
// Cada prueba falla también si hubo errores de consola o recursos que no existen.
const test = base.test.extend({
  sitio: [async ({}, use) => { const s = await servir(RAIZ); await use('http://127.0.0.1:' + s.puerto + '/'); s.cerrar(); }, { scope: 'worker' }],
  serviceWorkers: 'block',
  page: async ({ page }, use) => {
    const e = [];
    page.on('pageerror', x => e.push('pageerror: ' + x.message));
    page.on('console', m => { if (m.type() === 'error') e.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400) e.push(r.status() + ' ' + r.url()); });
    await use(page);
    base.expect(e, 'errores de consola o recursos').toEqual([]);
  }
});
const axe = async page => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => v.id + ': ' + v.nodes.slice(0, 4).map(n => n.target + ' ' + (n.any[0]?.message || '')).join(' | '));
module.exports = { test, expect: base.expect, datosV8, sembrar, leer, axe, servir, RAIZ, V8, V200, hay, VERSION };
