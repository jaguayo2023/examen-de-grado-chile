// Respaldos, importación todo o nada y recuperación. Nada de esto necesita el historial de git.
const { test, expect, leer } = require('./base.cjs'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const fx = n => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8')), fxt = n => fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8');
const L8 = fx('localstorage-8.2.2.json'), L2 = fx('localstorage-2.0.0.json'), VACIO = fxt('respaldo-2.0.0-sin-actividad.json'), LLENO = fxt('respaldo-2.0.0-completo.json');
const BASE = { 'grado-chile-v1': '{"on":true,"g":{},"s":{},"b":{},"t":{}}', 'grado-chile-esquema': '{"v":2,"desde":1796925600042}' };
const poner = (page, d) => page.addInitScript(d => { if (sessionStorage.getItem('sembrado')) return; sessionStorage.setItem('sembrado', '1'); localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, d);
const disco = page => page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('grado-chile')).sort()));
const subir = (page, t) => page.setInputFiles('#importar', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(typeof t === 'string' ? t : JSON.stringify(t)) });
const aceptar = async (page, modo) => { await page.check(`[value=${modo}]`); await page.click('#importar-si'); };
/* Sabotea el almacenamiento desde la operación n: 'una' falla una sola vez; 'escribir' ya no deja escribir;
   'todo' no deja escribir ni borrar, como si la pestaña se cerrara ahí; 'callado' no escribe ni avisa. */
const sabotear = (n, modo) => {
  const P = Storage.prototype, s = P.setItem, r = P.removeItem; let i = 0;
  const cae = borra => { i++; if (modo === 'una' || modo === 'callado') return i === n; return i >= n && (modo === 'todo' || !borra); };
  const falla = () => { throw new DOMException('sin espacio', 'QuotaExceededError'); };
  P.setItem = function (k, v) { if (cae(false)) return modo === 'callado' ? undefined : falla(); return s.call(this, k, v); };
  P.removeItem = function (k) { if (cae(true)) return modo === 'callado' ? undefined : falla(); return r.call(this, k); };
  return () => { P.setItem = s; P.removeItem = r; return i; };
};
const importarCon = (page, texto, modo, n, falla) => page.evaluate(([t, modo, n, falla, fn]) => {
  const r = GC.almacen.revisar(t), antes = JSON.stringify(GC.E), soltar = (0, eval)('(' + fn + ')')(n, falla), res = GC.almacen.importar(r, modo), ops = soltar();
  return { ...res, ops, memoria: JSON.stringify(GC.E) === antes };
}, [texto, modo, n, falla, sabotear.toString()]);

// importarCon usa eval dentro de la página, que la política de seguridad bloquea. Solo este archivo la omite.
test.use({ bypassCSP: true });

// ---------- Copia previa: cualquier dato cuenta ----------
test('Respaldo exclusivamente con una cédula favorita: la copia se crea y se restaura', async ({ page, sitio }) => {
  await poner(page, BASE);
  await page.goto(sitio + '#biblioteca/jurisdiccion'); await page.click('.lectura-acc [data-a=favorita]');
  await page.goto(sitio + '#preferencias'); await subir(page, VACIO);
  await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('copia');
  expect(await leer(page, 'grado-chile-favoritas-v1')).toEqual({ q: [], c: [] });
  await page.reload(); await page.click('[data-id=previa]'); await aceptar(page, 'reemplazar');
  expect(await leer(page, 'grado-chile-favoritas-v1')).toEqual({ q: [], c: ['jurisdiccion'] });
});
const UNO = { 'pregunta favorita': { 'grado-chile-favoritas-v1': '{"q":["tc-0"],"c":[]}' }, 'plan de estudio': { 'grado-chile-plan-v1': L2['grado-chile-plan-v1'] }, historial: { 'grado-chile-historial-v1': L2['grado-chile-historial-v1'] },
  simulacro: { 'grado-chile-simulacro-v1': L2['grado-chile-simulacro-v1'] }, 'última cédula': { 'grado-chile-sesion-v1': L2['grado-chile-sesion-v1'] }, 'ronda de flashcards': { 'grado-chile-ronda-v1': L2['grado-chile-ronda-v1'] },
  flashcards: { 'grado-chile-flashcards-v1': L8['grado-chile-flashcards-v1'] }, actividad: { 'grado-chile-actividad-v1': L8['grado-chile-actividad-v1'] }, 'ronda mixta': { 'grado-chile-mixta-v1': '{"ids":["tc-0","tc-1"],"i":1,"hechas":{"tc-0":2},"nombre":""}' },
  'ajustes del temporizador': { 'grado-chile-bloques-ajustes-v1': '{"modo":"leer","min":50,"sonido":false}' }, 'coincidencia sin marcar': { 'grado-chile-v1': '{"on":true,"g":{},"s":{"tc-0":40},"b":{},"t":{}}' },
  'alcance elegido': { 'grado-chile-v1': '{"on":true,"g":{},"s":{},"b":{},"t":{},"cfg":{"mats":{"pro":false,"civ":true,"con":true},"areas":{"org":true},"lv":{"B":true,"M":true,"D":false},"mode":"ced","n":20}}' } };
for (const [nombre, d] of Object.entries(UNO)) test(`Respaldo exclusivamente con ${nombre}: la copia lo conserva entero`, async ({ page, sitio }) => {
  await poner(page, { ...BASE, ...d }); await page.goto(sitio + '#preferencias');
  const k = Object.keys(d)[0], antes = await leer(page, k);
  await subir(page, VACIO); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('copia');
  expect(await leer(page, k)).not.toEqual(antes);
  await page.reload(); await page.click('[data-id=previa]'); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('Progreso importado');
  expect(await leer(page, k)).toMatchObject(antes);
});
test('Lo exportado con una sola categoría se revisa sin descartes', async ({ page, sitio }) => {
  await page.goto(sitio);
  for (const [n, d] of Object.entries(UNO)) {
    await page.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, { ...BASE, ...d }); await page.reload();
    expect(await page.evaluate(() => { const r = GC.almacen.revisar(JSON.stringify(GC.almacen.exportar())); return [r.error, r.descartes, r.faltan, r.vacio]; }), n).toEqual([undefined, [], [], false]);
  }
});
test('Un respaldo legítimo sin actividad se acepta y se avisa que está vacío', async ({ page, sitio }) => {
  await poner(page, L2); await page.goto(sitio + '#preferencias'); await subir(page, VACIO);
  await expect(page.locator('#importar-vacio')).toContainText('válido, pero no tiene actividad'); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('quedó como copia en Preferencias');
});
test('Sin datos anteriores no se anuncia una copia', async ({ page, sitio }) => {
  await poner(page, BASE); await page.goto(sitio + '#preferencias'); await subir(page, LLENO); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('no había datos anteriores que copiar');
  expect(await leer(page, 'grado-chile-copia-previa')).toBeNull();
});

// ---------- Todo o nada ----------
const esperar = (page, sitio) => page.goto(sitio + '#preferencias');
for (const [falla, que] of [['una', 'falla una vez'], ['callado', 'no guarda y no avisa']]) test(`Error en cada escritura (${que}): lo guardado queda idéntico`, async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio);
  const antes = await disco(page); let n = 1;
  for (; ; n++) {
    const r = await importarCon(page, VACIO, 'reemplazar', n, falla);
    if (r.ops < n) { expect(r.estado).toBe('hecho'); break; }
    if (r.estado === 'hecho') { expect(await page.evaluate(() => localStorage.getItem('grado-chile-transaccion')), 'operación ' + n).toBeNull(); await page.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, antes); await page.reload(); continue; }
    expect(r, 'operación ' + n).toMatchObject({ estado: 'intacto', copia: false, memoria: true });
    expect(await disco(page), 'operación ' + n).toEqual(antes);
  }
  expect(n).toBeGreaterThan(10);
});
for (const [falla, que] of [['escribir', 'el espacio se acaba y tampoco se puede reponer'], ['todo', 'la importación se interrumpe']]) test(`Desde cada escritura ${que}: al recargar vuelve lo anterior`, async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio);
  const antes = await disco(page); let n = 1, dudosas = 0;
  for (; ; n++) {
    const r = await importarCon(page, VACIO, 'reemplazar', n, falla);
    if (r.estado === 'hecho') { expect(r.ops).toBeLessThan(n + 1); break; }
    expect(r, 'operación ' + n).toMatchObject({ copia: false, memoria: true });
    if (r.estado === 'dudoso') dudosas++;
    await page.reload();
    expect(await disco(page), 'operación ' + n).toEqual(antes);
    expect(await page.evaluate(() => [Object.keys(GC.E.progreso.g).length, GC.E.favoritas.c, !!GC.E.plan]), 'operación ' + n).toEqual([3, ['jurisdiccion'], true]);
  }
  expect(n).toBeGreaterThan(10); expect(dudosas).toBeGreaterThan(5);
});
test('El caso reportado: falla la clave de flashcards y al recargar no se pierde nada', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio); const antes = await disco(page);
  await page.evaluate(() => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'grado-chile-flashcards-v1') throw new DOMException('x', 'QuotaExceededError'); return s.call(this, k, v); }; });
  await subir(page, VACIO); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toBeVisible(); const dicho = await page.locator('.aviso').textContent();
  await page.reload(); expect(await disco(page)).toEqual(antes);
  expect(dicho).toMatch(/Comprobamos que lo guardado sigue como antes|no pudimos comprobar/);
});
test('Cuota real agotada: no importa, lo dice y nada cambia', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio);
  await page.evaluate(() => { let t = 'x'.repeat(2 ** 20), i = 0; while (t.length > 200) try { localStorage.setItem('relleno-' + i++, t); } catch { t = t.slice(0, t.length / 2); } });
  const antes = await disco(page);
  await subir(page, LLENO); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('Comprobamos que lo guardado sigue como antes');
  expect(await disco(page)).toEqual(antes);
  // Con el navegador lleno también se avisa al estudiar, y se guarda al liberar espacio.
  await page.goto(sitio + '#practica/ley/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('relleno')).forEach(k => localStorage.removeItem(k)));
  await page.goto(sitio + '#practica/ley/2'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="1"]');
  expect((await leer(page, 'grado-chile-v1')).g).toMatchObject({ 'ley-0': 2, 'ley-1': 1 });
  expect((await leer(page, 'grado-chile-historial-v1')).slice(-2).map(e => e[1])).toEqual(['ley-0', 'ley-1']);
});
test('Si la recuperación también falla, se ve lo anterior, se avisa y no se pierde', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio); const antes = await disco(page);
  const r = await importarCon(page, VACIO, 'reemplazar', 8, 'todo'); expect(r.estado).toBe('dudoso');
  // La página se abre en un navegador que sigue sin dejar escribir.
  await page.addInitScript(() => { if (sessionStorage.getItem('arreglado')) return; window.__s = Storage.prototype.setItem; window.__r = Storage.prototype.removeItem; Storage.prototype.setItem = Storage.prototype.removeItem = function () { throw new DOMException('x', 'QuotaExceededError'); }; });
  await page.goto(sitio + '#progreso'); await page.reload();
  await expect(page.locator('.aviso')).toContainText('no nos deja terminar de deshacerlo');
  expect(await page.evaluate(() => [Object.keys(GC.E.progreso.g).length, GC.E.favoritas.c, !!GC.E.plan, GC.almacen.pendiente()])).toEqual([3, ['jurisdiccion'], true, true]);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.aviso .fila .boton')]);
  expect(Object.keys(JSON.parse(fs.readFileSync(await d.path(), 'utf8')).datos.progreso.g).length).toBe(3);
  // Lo nuevo no se escribe encima de datos a medias.
  await page.goto(sitio + '#practica/ley/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  await expect(page.locator('.aviso[data-tipo=guardado]')).toContainText('No se pudo guardar');
  // Vuelve a funcionar en la misma visita: primero repone y luego guarda todo, incluido lo nuevo.
  await page.evaluate(() => { Storage.prototype.setItem = window.__s; Storage.prototype.removeItem = window.__r; sessionStorage.setItem('arreglado', '1'); });
  await page.goto(sitio + '#practica/ley/2'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="1"]');
  await page.reload();
  expect(Object.keys((await leer(page, 'grado-chile-v1')).g).sort()).toEqual(['ley-0', 'ley-1', 'nulidad-0', 'nulidad-1', 'tc-0']);
  const fin = await disco(page); expect(fin['grado-chile-transaccion']).toBeUndefined(); expect(fin['grado-chile-plan-v1']).toBe(antes['grado-chile-plan-v1']); expect(fin['grado-chile-favoritas-v1']).toBe(antes['grado-chile-favoritas-v1']);
});
test('Importación interrumpida: al volver se repone y se explica', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio); const antes = await disco(page);
  expect((await importarCon(page, VACIO, 'reemplazar', 6, 'todo')).estado).toBe('dudoso'); await page.reload();
  await expect(page.locator('.aviso')).toContainText('comprobamos que todo quedó como estaba antes');
  expect(await disco(page)).toEqual(antes);
  await page.reload(); await expect(page.locator('.aviso')).toHaveCount(0);
});
test('Un diario ilegible o ajeno no borra ni agrega nada', async ({ page, sitio }) => {
  for (const mal of ['{cortado', '{"v":9}', '{"v":1,"antes":{"otra-clave":"x","grado-chile-v1":7}}']) {
    await page.goto(sitio); await page.evaluate(([d, m]) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); localStorage.setItem('grado-chile-transaccion', m); }, [L2, mal]);
    await page.reload(); expect(await disco(page), mal).toEqual(L2); expect(await page.evaluate(() => localStorage.getItem('otra-clave'))).toBeNull();
  }
});
test('Deshacer un borrado solo se anuncia si se comprobó, y se puede reintentar', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio); const antes = await disco(page);
  await page.click('[data-a=borrar-progreso]'); await page.click('dialog [data-v=si]'); await expect(page.locator('.aviso')).toContainText('Progreso borrado');
  await page.evaluate(() => { window.__s = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('x', 'QuotaExceededError'); }; });
  await page.click('.aviso .fila .boton'); await expect(page.locator('.aviso')).toContainText('No se pudo recuperar');
  await page.evaluate(() => { Storage.prototype.setItem = window.__s; });
  await page.click('.aviso .fila .boton'); await expect(page.locator('#estado')).toHaveText('Progreso recuperado.');
  expect(await disco(page)).toEqual(antes);
});

test('Borrar funciona con el navegador lleno, y si no se puede, lo dice', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio);
  await page.evaluate(() => { let t = 'x'.repeat(2 ** 20), i = 0; while (t.length) try { localStorage.setItem('relleno-' + i++, t); } catch { t = t.slice(0, t.length / 2); } });
  await page.click('[data-a=borrar-progreso]'); await page.click('dialog [data-v=si]'); await expect(page.locator('.aviso')).toContainText('Progreso borrado');
  expect((await leer(page, 'grado-chile-v1')).g).toEqual({}); expect(await leer(page, 'grado-chile-plan-v1')).toBeNull();
  await page.click('.aviso .fila .boton'); await expect(page.locator('#estado')).toHaveText('Progreso recuperado.');
  await page.evaluate(() => { Storage.prototype.setItem = Storage.prototype.removeItem = function () { throw new DOMException('x'); }; });
  await page.click('[data-a=borrar-progreso]'); await page.click('dialog [data-v=si]'); await expect(page.locator('.aviso[data-tipo=borrado]')).toContainText('no dejó borrar todo');
});

// ---------- Archivos ----------
const con = f => { const r = JSON.parse(LLENO); f(r); return r; };
const MALOS = { 'vacío': ['', 'vacio'], 'que no es JSON': ['hola', 'ilegible'], cortado: [LLENO.slice(0, 900), 'danado'], 'de otra aplicación': ['{"app":"otra","datos":{}}', 'ajeno'], 'que es una lista': ['[]', 'ajeno'], 'sin datos (el caso reportado)': ['{"app":"grado-chile","formato":1,"esquema":2,"datos":{}}', 'incompleto'],
  'sin la parte de datos': ['{"app":"grado-chile","formato":1,"esquema":2}', 'incompleto'], 'sin esquema': [con(r => { delete r.esquema; }), 'incompleto'], 'solo con partes desconocidas': ['{"app":"grado-chile","formato":1,"esquema":2,"datos":{"x":1}}', 'incompleto'], 'de un esquema futuro': [con(r => { r.esquema = 3; }), 'incompatible'], 'de un formato futuro': [con(r => { r.formato = 2; }), 'incompatible'],
  'con tipos incorrectos arriba': [con(r => { r.formato = '1'; }), 'tipos'], 'con datos que son una lista': [con(r => { r.datos = []; }), 'tipos'], 'con todas las partes de otro tipo': ['{"app":"grado-chile","formato":1,"esquema":2,"datos":{"progreso":[],"fichas":"x","historial":{}}}', 'tipos'] };
test('Archivos que no sirven: cada caso tiene su explicación y no cambia nada', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio); const antes = await disco(page), textos = {};
  for (const [n, [t, tipo]] of Object.entries(MALOS)) {
    const s = typeof t === 'string' ? t : JSON.stringify(t), r = await page.evaluate(s => GC.almacen.revisar(s), s);
    expect(r.tipo, n).toBe(tipo); expect(r.datos, n).toBeUndefined(); textos[tipo] = r.error;
    await subir(page, s); await expect(page.locator('#error-importar'), n).toHaveText(r.error); await expect(page.locator('dialog')).toHaveCount(0);
  }
  expect(new Set(Object.values(textos)).size).toBe(Object.keys(textos).length);
  expect(await disco(page)).toEqual(antes);
});
test('Respaldo recuperable en parte: dice qué queda fuera y no toca lo que no trae', async ({ page, sitio }) => {
  await poner(page, L2); await esperar(page, sitio);
  const r = con(r => { const d = r.datos; delete d.fichas; d.plan = { examen: 'nunca' }; d.favoritas = { q: ['tc-0', 'noexiste-1'], c: 'x' }; d.progreso.g['noexiste-9'] = 2; d.progreso.g['ley-0'] = 7; d.historial.push([1, 'noexiste', 'c', 1], 'x'); d.rara = 1; });
  await subir(page, r);
  const t = await page.locator('#importar-descartes li').allTextContents();
  expect(t).toEqual(['Preguntas marcadas: 2 datos no válidos o que no están en el banco.', 'Flashcards: no viene en el archivo.', 'Favoritas: no se puede leer.', 'Historial: 2 datos no válidos o que no están en el banco.', 'Plan de estudio: no se puede leer.', '1 parte desconocida del archivo.'].sort((a, b) => t.indexOf(a) - t.indexOf(b)));
  await expect(page.locator('dialog')).toContainText('Lo que el archivo no trae se conserva como está aquí');
  await aceptar(page, 'reemplazar');
  for (const k of ['flashcards', 'plan', 'favoritas']) expect(await leer(page, `grado-chile-${k}-v1`), k).toEqual(JSON.parse(L2[`grado-chile-${k}-v1`]));
});
test('Un simulacro importado sin sus tiempos ni notas no rompe la revisión', async ({ page, sitio }) => {
  await poner(page, BASE); await esperar(page, sitio);
  await subir(page, con(r => { r.datos.simulacro = { fase: 'revision', ids: ['tc-0', 'tc-1'], i: 1, vistas: 99 }; })); await aceptar(page, 'reemplazar');
  await page.goto(sitio + '#comision'); await expect(page.locator('.revision-sala > li')).toHaveCount(2);
  await page.locator('.revision-sala [data-g="2"]').first().click(); await expect(page.locator('#com-res')).toContainText('Fortalezas');
});

// ---------- Compatibilidad con datos y respaldos reales de versiones anteriores ----------
test('Progreso real de la 8.2.2: se abre completo sin cambiar sus claves', async ({ page, sitio }) => {
  await poner(page, L8); await page.goto(sitio);
  const d = await disco(page); for (const k in L8) expect(d[k], k).toBe(L8[k]);
  expect(await page.evaluate(() => [Object.keys(GC.E.progreso.g).length, Object.keys(GC.E.fichas).length, GC.E.historial.length])).toEqual([4, 3, 4]);
  await expect(page.locator('.volumen')).toContainText('La jurisdicción');
});
test('La copia de antes de la 2.0 se restaura con su historial y sin borrar favoritas ni plan', async ({ page, sitio }) => {
  await poner(page, L8); await page.goto(sitio + '#biblioteca/tc'); await page.click('.lectura-acc [data-a=favorita]');
  await page.goto(sitio + '#practica/tc/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  await page.goto(sitio + '#preferencias'); await page.click('[data-id=migra]'); await aceptar(page, 'reemplazar');
  expect((await leer(page, 'grado-chile-v1')).g).toEqual(JSON.parse(L8['grado-chile-v1']).g);
  expect((await leer(page, 'grado-chile-historial-v1')).length).toBe(4);
  expect((await leer(page, 'grado-chile-favoritas-v1')).c).toEqual(['tc']);
});
test('Progreso real de la 2.0.0: se abre idéntico', async ({ page, sitio }) => { await poner(page, L2); await page.goto(sitio); expect(await disco(page)).toEqual(L2); });
for (const n of ['completo', 'sin-actividad', 'solo-cedula-favorita']) test(`Respaldo real de la 2.0.0 (${n}): se importa sin descartes`, async ({ page, sitio }) => {
  await poner(page, BASE); await esperar(page, sitio); const t = fxt(`respaldo-2.0.0-${n}.json`), o = JSON.parse(t).datos;
  expect(await page.evaluate(t => { const r = GC.almacen.revisar(t); return [r.descartes, r.faltan, r.vacio]; }, t)).toEqual([[], [], n === 'sin-actividad']);
  await subir(page, t); await expect(page.locator('#importar-descartes')).toHaveCount(0); await aceptar(page, 'reemplazar');
  const e = await page.evaluate(() => GC.almacen.exportar().datos); for (const k in o) expect(e[k], k).toEqual(o[k]);
});
test('Combinar conserva lo de ambos lados', async ({ page, sitio }) => {
  await poner(page, L8); await esperar(page, sitio); await subir(page, LLENO); await aceptar(page, 'combinar');
  await expect(page.locator('.aviso')).toContainText('Progreso importado');
  const e = await page.evaluate(() => GC.E);
  expect(Object.keys(e.progreso.g).length).toBe(7); expect(Object.keys(e.fichas).length).toBe(4); expect(e.historial.length).toBe(8); expect(e.favoritas.c).toEqual(['jurisdiccion']); expect(e.plan).toBeTruthy();
  expect(Object.keys(e.progreso.s).length).toBe(4);
});
test('El banco conserva las 30 cédulas y 206 preguntas con sus identificadores', async ({ page, sitio }) => {
  const b = fx('banco-8.2.2.json'); await page.goto(sitio);
  for (const [f, h] of Object.entries(b.huellas)) expect(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n')).digest('hex'), f).toBe(h);
  expect(await page.evaluate(() => Object.fromEntries(CEDULAS.map(c => [c.id, c.qs.length])))).toEqual(b.cedulas);
  expect([Object.keys(b.cedulas).length, Object.values(b.cedulas).reduce((x, y) => x + y)]).toEqual([30, 206]);
  expect(await page.evaluate(() => GC.preguntas.map(o => o.id))).toEqual(Object.entries(b.cedulas).flatMap(([c, n]) => [...Array(n)].map((_, i) => c + '-' + i)));
  // La respuesta habla de la jurisdicción: ahí no pierde puntaje frente a la 8.2.2, y en otras preguntas no gana.
  const hoy = await page.evaluate(([l, t]) => Object.fromEntries(l.map(id => [id, GradoCercania.evaluar(GC.porId.get(id), t).score])), [Object.keys(b.coincidencia), b.dicho]);
  for (const id in b.coincidencia) { const e = expect(hoy[id], id); id.startsWith('jurisdiccion') ? e.toBeGreaterThanOrEqual(b.coincidencia[id]) : e.toBeLessThanOrEqual(b.coincidencia[id]); }
});

// ---------- Guardado desactivado y datos ilegibles ----------
test('Con el guardado apagado: importar avisa y lo activa; si falla, sigue apagado', async ({ page, sitio }) => {
  await poner(page, { 'grado-chile-sin-guardar': '1' }); await esperar(page, sitio);
  await page.evaluate(() => { window.__s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'grado-chile-plan-v1') throw new DOMException('x', 'QuotaExceededError'); return window.__s.call(this, k, v); }; });
  await subir(page, LLENO); await expect(page.locator('dialog')).toContainText('Al importar se vuelve a activar'); await aceptar(page, 'combinar');
  await expect(page.locator('.aviso')).toContainText('Comprobamos que lo guardado sigue como antes');
  expect(await disco(page)).toEqual({ 'grado-chile-sin-guardar': '1' }); expect(await page.evaluate(() => GC.E.progreso.on)).toBe(false);
  await page.evaluate(() => { Storage.prototype.setItem = window.__s; });
  await subir(page, LLENO); await aceptar(page, 'combinar'); await expect(page.locator('#guardado')).toBeChecked();
  const d = await disco(page); expect(d['grado-chile-sin-guardar']).toBeUndefined(); expect(Object.keys(JSON.parse(d['grado-chile-v1']).g).length).toBe(3);
});
test('Con el guardado apagado, lo hecho en la visita entra en la copia previa', async ({ page, sitio }) => {
  await poner(page, { 'grado-chile-sin-guardar': '1' }); await page.goto(sitio + '#biblioteca/tc'); await page.click('.lectura-acc [data-a=favorita]');
  await page.goto(sitio + '#preferencias'); await subir(page, VACIO); await aceptar(page, 'reemplazar');
  await expect(page.locator('.aviso')).toContainText('quedó como copia'); expect((await leer(page, 'grado-chile-copia-previa')).datos.favoritas.c).toEqual(['tc']);
});
test('Activar el guardado con un error a mitad de camino no deja nada a medias', async ({ page, sitio }) => {
  await poner(page, { 'grado-chile-sin-guardar': '1' }); await page.goto(sitio + '#practica/tc/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  expect(await page.evaluate(f => { const s = (0, eval)('(' + f + ')')(4, 'una'), r = GC.almacen.encender(); s(); return [r, GC.E.progreso.on, Object.keys(GC.E.progreso.g).length]; }, sabotear.toString())).toEqual([false, false, 1]);
  expect(await disco(page)).toEqual({ 'grado-chile-sin-guardar': '1' });
});
test('Lo que no se puede leer se aparta tal cual, no se borra', async ({ page, sitio }) => {
  await poner(page, { ...L2, 'grado-chile-flashcards-v1': '{"tc-0":{"step"', 'grado-chile-v1': '{roto' }); await page.goto(sitio);
  await expect(page.locator('.aviso')).toContainText('preguntas marcadas y flashcards');
  expect(await leer(page, 'grado-chile-ilegible')).toEqual({ 'grado-chile-v1': '{roto', 'grado-chile-flashcards-v1': '{"tc-0":{"step"' });
  expect((await leer(page, 'grado-chile-v1')).on).toBe(true); expect(await page.evaluate(() => GC.E.favoritas.c)).toEqual(['jurisdiccion']);
  await page.reload(); await expect(page.locator('.aviso')).toHaveCount(0);
});
