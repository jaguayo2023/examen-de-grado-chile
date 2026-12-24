const { test, expect, sembrar, axe } = require('./base.cjs');
// Cada estado: [nombre, ruta, pasos]
const ver = '[data-a=ver]', cmp = async p => { await p.fill('#respuesta', 'función pública, artículo 76'); await p.click('[data-a=comparar]'); await p.click('.notas [data-g="1"]'); };
const subir = (p, datos) => p.setInputFiles('#importar', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'grado-chile', formato: 1, esquema: 2, creado: '2026-12-01T12:00:00Z', datos })) });
const ESTADOS = [
  ['portada', 'portada', async p => { await p.click('[data-a=demo-ver]'); await p.locator('.dudas summary').first().click(); }], ['escritorio', 'inicio'], ['biblioteca', 'biblioteca'], ['resultados', 'biblioteca?q=nulidad'], ['sin resultados', 'biblioteca?q=zzz'], ['lectura', 'biblioteca/nulidad', p => p.click('.sumario summary')], ['respuestas ocultas', 'biblioteca/tc', p => p.click('[data-a=tapar]')],
  ['practicar', 'practica'], ['cédula', 'practica/jurisdiccion/1', p => p.click('[data-a=pista]')], ['cédula comparada', 'practica/jurisdiccion/1', cmp], ['error al comparar', 'practica/jurisdiccion/2', p => p.click('[data-a=comparar]')],
  ['oral', 'practica/jurisdiccion/2', async p => { await p.locator('[name=modo-practica][value=oral]').check({ force: true }); await p.click(ver); }], ['leer', 'practica/jurisdiccion/2', p => p.locator('[name=modo-practica][value=leer]').check({ force: true })],
  ['concentración', 'practica/jurisdiccion/2', p => p.click('[data-a=enfoque]')], ['fin de cédula', 'practica/jurisdiccion/fin'],
  ['ficha', 'flashcards', p => p.click('[data-a=ficha-pista]')], ['ficha girada', 'flashcards', async p => { await p.click('.frente [data-a=girar]'); await p.click('[data-a=ficha-larga]'); }],
  ['cierre de ronda', 'flashcards', async p => { await p.selectOption('[name=f-order]', 'due'); for (let i = 0; i < 4; i++) { await p.click('.frente [data-a=girar]'); await p.click('.valores [data-n="2"]'); } }],
  ['progreso', 'progreso', async p => { await p.locator('.sesiones summary').first().click(); await p.locator('.plegado summary').first().click(); }],
  ['comisión', 'comision'], ['sala', 'comision', p => p.click('[type=submit]')], ['revisión', 'comision', async p => { await p.click('[type=submit]'); await p.click('[data-a=sala-sigue]'); await p.click('[data-a=sala-fin]'); await p.click('dialog [data-v=si]'); await p.locator('.revision-sala [data-g="0"]').first().click(); }],
  ['plan vacío', 'plan'], ['plan', 'plan', async p => { await p.fill('[name=examen]', await p.evaluate(() => GC.dia(new Date(), 40))); await p.click('[type=submit]'); await p.locator('.mover summary').first().click(); await p.click('#plan-editar summary'); }],
  ['preferencias', 'preferencias'], ['privacidad', 'privacidad'], ['temporizador', 'biblioteca', p => p.click('#reloj')], ['temporizador en marcha', 'biblioteca', async p => { await p.click('#reloj'); await p.click('#bloque-form [type=submit]'); await p.click('#reloj'); }],
  ['importar', 'preferencias', async p => { await p.click('[data-a=ver-copia]'); }], ['importar sin actividad', 'preferencias', p => subir(p, { progreso: { on: true, g: {}, s: {}, b: {}, t: {} }, fichas: {}, dias: {}, favoritas: { q: [], c: [] }, historial: [] })], ['importar con descartes', 'preferencias', p => subir(p, { progreso: { on: true, g: { 'tc-0': 2, 'x-1': 1 } }, plan: { mal: 1 } })],
  ['archivo que no sirve', 'preferencias', p => subir(p, {})], ['recuperación pendiente', 'progreso', async p => { await p.evaluate(() => localStorage.setItem('grado-chile-transaccion', JSON.stringify({ v: 1, antes: { 'grado-chile-v1': localStorage.getItem('grado-chile-v1') } }))); await p.reload(); await p.locator('.aviso').waitFor(); }],
  ['aviso', 'preferencias', async p => { await p.click('[data-a=borrar-progreso]'); await p.click('dialog [data-v=si]'); }]
];
const MODOS = [['claro', 1280, 'light', {}], ['oscuro', 1280, 'dark', {}], ['celular claro', 375, 'light', {}], ['celular oscuro', 320, 'dark', {}], ['alto contraste', 1024, 'light', { contraste: true }]];
for (const [modo, w, tema, pref] of MODOS) for (const [n, ruta, pasos] of ESTADOS) test(`axe, ${modo}: ${n}`, async ({ page, sitio }) => {
  await page.setViewportSize({ width: w, height: 800 }); await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
  await sembrar(page); await page.addInitScript(p => localStorage.setItem('grado-chile-preferencias-v1', JSON.stringify(p)), pref);
  await page.goto(sitio + '#' + ruta); await pasos?.(page);
  expect(await axe(page)).toEqual([]);
});
test('axe: primera visita y progreso sin datos', async ({ page, sitio }) => { for (const v of ['', '#progreso']) { await page.goto(sitio + v); await page.waitForTimeout(300); expect(await axe(page)).toEqual([]); } });

const RUTAS = ['portada', 'inicio', 'biblioteca', 'biblioteca?q=nulidad', 'biblioteca/ajconcepto', 'practica', 'practica/bienesmodos/3', 'practica/ley/fin', 'flashcards', 'progreso', 'comision', 'plan', 'preferencias', 'privacidad'];
const desborde = p => p.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth <= w ? [] : [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w + 1 && getComputedStyle(e).position !== 'absolute').slice(0, 5).map(e => e.tagName + '.' + e.className); });
for (const [w, h] of [[320, 640], [360, 740], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [740, 360]]) test(`Sin desborde horizontal a ${w} × ${h}`, async ({ page, sitio }) => {
  await page.setViewportSize({ width: w, height: h }); await sembrar(page); await page.goto(sitio);
  for (const r of RUTAS) { await page.evaluate(r => { location.hash = '#' + r; }, r); await page.waitForTimeout(60); expect(await desborde(page), r).toEqual([]);
    if (r.startsWith('practica/bienes')) { await page.click(ver); expect(await desborde(page), r + ' abierta').toEqual([]); }
    if (r === 'flashcards') { await page.click('.frente [data-a=girar]'); expect(await desborde(page), 'ficha').toEqual([]); } }
});
test('Texto al máximo a 320 px y zoom del 200 % sin desborde', async ({ page, sitio }) => {
  await sembrar(page); await page.addInitScript(() => localStorage.setItem('grado-chile-preferencias-v1', '{"texto":140,"letra":"sistema"}'));
  for (const w of [320, 640]) { await page.setViewportSize({ width: w, height: 512 }); await page.goto(sitio); for (const r of RUTAS) { await page.evaluate(r => { location.hash = '#' + r; }, r); await page.waitForTimeout(60); expect(await desborde(page), w + ' ' + r).toEqual([]); } }
});
test('Los controles táctiles miden al menos 44 px de alto', async ({ page, sitio }) => {
  await page.setViewportSize({ width: 375, height: 740 }); await sembrar(page); await page.goto(sitio);
  const chicos = new Set();
  for (const r of RUTAS) { await page.evaluate(r => { location.hash = '#' + r; }, r); await page.waitForTimeout(60);
    for (const x of await page.evaluate(() => [...document.querySelectorAll('main button, main .boton, .menu a, .herramientas > *, main select, main summary')].filter(e => e.offsetParent && e.offsetHeight < 43.5).map(e => e.tagName + '.' + e.className + ' ' + e.offsetHeight))) chicos.add(r + ' ' + x); }
  expect([...chicos]).toEqual([]);
});
test('Todas las flashcards caben sin cortarse a 320 px', async ({ page, sitio }) => {
  await page.setViewportSize({ width: 320, height: 640 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(sitio + '#flashcards');
  const l = await page.evaluate(() => [...GC.preguntas].sort((a, b) => b.q.q.length + b.q.r.length - a.q.q.length - a.q.r.length).slice(0, 8).map(o => o.id));
  for (const id of l) { await page.evaluate(id => { const o = GC.porId.get(id); document.getElementById('ficha-q').textContent = o.q.q; document.getElementById('ficha-r').textContent = o.q.r; }, id); expect(await page.evaluate(() => [...document.querySelectorAll('.cara')].every(c => c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1)), id).toBe(true); }
});
