const { test, expect, datosV8, sembrar, leer, servir, RAIZ, V8, V200, hay, VERSION } = require('./base.cjs'), base = require('@playwright/test'), fs = require('fs'), path = require('path'), http = require('http');
const VIEJAS = ['grado-chile-v1', 'grado-chile-flashcards-v1', 'grado-chile-actividad-v1', 'grado-chile-sesion-v1'];

test('El banco y la pauta de repaso son idénticos a la 8.2.2', () => {
  base.test.skip(!hay(V8), 'Requiere el historial de git');
  for (const f of ['js/datos.js', 'js/repaso.js']) { const n = d => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n/g, '\n'); expect(n(RAIZ)).toBe(n(V8)); }
});
// El cálculo de la 2.0.0 es el mismo de la 8.2.2. Desde la 2.0.3 cambia a propósito: negaciones y «facultad».
const calculo = raiz => { const w = {}; for (const f of ['js/datos.js', 'js/cercania.js']) new Function('window', fs.readFileSync(path.join(raiz, f), 'utf8'))(w); return { w, puntaje: (id, t) => { const k = id.lastIndexOf('-'), c = w.CEDULAS.find(c => c.id === id.slice(0, k)), i = +id.slice(k + 1); return w.GradoCercania.evaluar({ id, c, i, q: c.qs[i] }, t); } }; };
test('Las 206 respuestas modelo puntúan igual que en la 8.2.2 y ninguna aparece como negada', () => {
  base.test.skip(!hay(V200), 'Requiere el historial de git');
  const antes = calculo(V200), ahora = calculo(RAIZ); let n = 0;
  for (const c of ahora.w.CEDULAS) c.qs.forEach((q, i) => { n++; for (const t of [q.a, q.r]) { const id = c.id + '-' + i, e = ahora.puntaje(id, t); expect(e.score, id).toBe(antes.puntaje(id, t).score); expect(e.niega, id).toEqual([]); } });
  expect(n).toBe(206);
});
test('Negar los conceptos del modelo no suma puntaje, y una negación correcta no lo quita', () => {
  const { puntaje } = calculo(RAIZ);
  for (const [id, t] of [
    ['jurisdiccion-0', 'No es la facultad de los tribunales de resolver conflictos ni tiene cosa juzgada ni ejecución, artículo 76'],
    ['competencia-0', 'No es la facultad del juez para conocer negocios dentro de sus atribuciones, art. 108'],
    ['absoluta-5', 'La incompetencia absoluta no es de orden público ni se declara de oficio']
  ]) { const e = puntaje(id, t); expect(e.score, t).toBeLessThan(15); expect(e.niega.length, t).toBeGreaterThan(1); }
  for (const [id, t] of [
    ['jurisdiccion-0', 'No es una simple facultad, sino un poder deber de los tribunales de resolver conflictos con cosa juzgada y hacerlos ejecutar mediante un proceso, art. 76'],
    ['jurisdiccion-0', 'No está definida en la ley. Es la función pública que ejercen los tribunales para resolver conflictos mediante un proceso, con cosa juzgada y ejecución. Art. 76 y 1'],
    ['absoluta-5', 'La incompetencia absoluta es de orden público, no se sanea y se declara de oficio; la relativa admite prórroga tácita'],
    ['recursos-1', 'Se pide al mismo tribunal que modifique o deje sin efecto autos y decretos, en un plazo no superior a cinco días'],
    ['oblclas-2', 'Son las que no confieren derecho para exigir su cumplimiento, pero cumplidas autorizan a retener lo pagado. Como las de los relativamente incapaces, prescritas, sin solemnidades o no reconocidas por falta de prueba']
  ]) { const e = puntaje(id, t); expect(e.score, t).toBeGreaterThan(80); expect(e.niega, t).toEqual([]); }
  // Lo que la pauta pide negado no cuenta si se afirma.
  expect(puntaje('absoluta-5', 'Es de orden público y se sanea').miss).toContain('no se sanea');
});
test('«Facultad» no cuenta como «poder-deber», pero sí donde el modelo dice facultad', () => {
  const { puntaje } = calculo(RAIZ);
  expect(puntaje('jurisdiccion-0', 'Es la facultad de los tribunales').miss).toContain('poder deber');
  for (const t of ['poder-deber', 'poder deber', 'función pública', 'potestad']) expect(puntaje('jurisdiccion-0', 'Es el ' + t + ' de los tribunales').hit, t).toContain('poder deber');
  expect(puntaje('competencia-0', 'La facultad de cada juez').hit).toContain('facultad');
  expect(puntaje('capacidad-1', 'Actuar a nombre de otro con poder para ello').hit).toContain('facultada');
});
test('20. Migrar conserva las claves antiguas, es idempotente y se puede revertir', async ({ page, sitio }) => {
  const d = datosV8();
  await sembrar(page, d);
  await page.goto(sitio);
  for (const k of VIEJAS) expect(await leer(page, k), k).toEqual(d[k]);
  const h = await leer(page, 'grado-chile-historial-v1');
  expect(h.length).toBe(10);
  expect(h.every(e => d['grado-chile-v1'].t[e[1]] === e[0])).toBe(true);
  await page.reload();
  expect(await leer(page, 'grado-chile-historial-v1')).toEqual(h);
  expect(await page.evaluate(() => GC.almacen.migrar())).toBe(false);
  await page.goto(sitio + '#practica/tc/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  await page.evaluate(() => GC.almacen.revertir());
  for (const k of VIEJAS) expect(await leer(page, k), k).toEqual(d[k]);
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /historial|favoritas|esquema|copia|plan|mixta|simulacro/.test(k)))).toEqual([]);
});
test('Datos dañados no rompen la página ni se propagan', async ({ page, sitio }) => {
  await page.addInitScript(() => { localStorage.setItem('grado-chile-v1', '{"on":true,"g":{"jurisdiccion-0":2,"noexiste-9":7},"s":null,"t":{}}'); localStorage.setItem('grado-chile-flashcards-v1', '{mal'); localStorage.setItem('grado-chile-plan-v1', '{"examen":"x"}'); localStorage.setItem('grado-chile-preferencias-v1', 'null'); });
  for (const v of ['inicio', 'progreso', 'plan', 'flashcards']) { await page.goto(sitio + '#' + v); await expect(page.locator('h1:visible').first()).toBeVisible(); }
});

// Mismo origen que cambia de versión, como al publicar en Vercel. Con service worker real.
base.test('21. De la 8.2.2 a la 2.0 y de vuelta: progreso intacto, sin conexión y sin mezclar versiones', async ({ browser }) => {
  base.test.skip(!hay(V8), 'Requiere el historial de git');
  let raiz = V8;
  const srv = http.createServer((q, r) => { let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (q.url.split('?')[0].endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } const t = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream'; r.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-cache' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/', c = await browser.newContext(), p = await c.newPage(), d = datosV8(), { expect } = base;
  const cachés = () => p.evaluate(async () => (await caches.keys()).map(k => k.split(':').pop()));
  await sembrar(p, d);
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await expect(p.locator('#puertas button')).toHaveCount(3);
  raiz = RAIZ;
  await p.reload();
  await expect(p.locator('h1:visible')).toHaveText('Continuemos donde quedaste.');
  await expect.poll(cachés, { timeout: 15000 }).toEqual(['v' + VERSION]);
  expect(await leer(p, 'grado-chile-flashcards-v1')).toEqual(d['grado-chile-flashcards-v1']);
  await c.setOffline(true); srv.closeAllConnections();
  const errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.reload();
  await expect(p.locator('h1:visible')).toHaveText('Continuemos donde quedaste.');
  for (const v of ['biblioteca/nulidad', 'flashcards', 'practica/tc/1', 'comision', 'plan', 'progreso', 'portada']) { await p.goto(url + '#' + v); await expect(p.locator('h1:visible').first()).toBeVisible(); }
  expect(await p.evaluate(() => document.querySelector('.portada-arte img').decode().then(() => true, () => false))).toBe(true);
  await p.goto(url + '#practica/tc/1'); await p.click('[data-a=ver]'); await p.click('.notas [data-g="2"]');
  await p.goto(url + '#preferencias'); await expect(p.locator('#s-conexion [data-offline]')).toHaveText('Lista para estudiar sin conexión en este navegador.');
  expect(errores).toEqual([]);
  // De vuelta: la 8.2.2 abre el mismo progreso, con lo agregado en la 2.0.
  await c.setOffline(false); raiz = V8;
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.goto(url + '?v8#progreso');
  await expect(p.locator('#pg .kpis b').first()).toHaveText('11');
  await c.close(); srv.close();
});
base.test('Una actualización 2.x espera el permiso del estudiante y no borra datos', async ({ browser }) => {
  let v = VERSION;
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; let f = path.join(RAIZ, u.endsWith('/') ? u + 'index.html' : u); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } let b = fs.readFileSync(f); if (/sw\.js$|nucleo\.js$/.test(u)) b = b.toString().replace("'" + VERSION + "'", "'" + v + "'"); r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(b); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/', c = await browser.newContext(), p = await c.newPage(), { expect } = base;
  await sembrar(p); await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
  v = '9.9.9';
  await p.reload();
  await expect(p.locator('.aviso')).toContainText('Hay una versión nueva', { timeout: 15000 });
  expect(await p.evaluate(() => GC.version)).toBe(VERSION);
  await p.click('.aviso .boton');
  await expect.poll(() => p.evaluate(() => window.GC?.version).catch(() => ''), { timeout: 10000 }).toBe('9.9.9');
  expect(Object.keys((await leer(p, 'grado-chile-v1')).g).length).toBe(10);
  await c.close(); srv.close();
});
base.test('Volver a publicar la 8.2.2 reemplaza a la 2.0 al aceptar el aviso y conserva el progreso', async ({ browser }) => {
  base.test.skip(!hay(V8), 'Requiere el historial de git');
  let raiz = RAIZ;
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(raiz, u.endsWith('/') ? u + 'index.html' : u); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/', c = await browser.newContext(), p = await c.newPage(), { expect } = base;
  await sembrar(p); await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
  raiz = V8;
  await p.reload();
  await expect(p.locator('.aviso')).toContainText('Hay una versión nueva', { timeout: 15000 });
  await p.click('.aviso .boton');
  await expect(p.locator('#puertas button')).toHaveCount(3, { timeout: 15000 });
  // El service worker de la 8 queda instalado y sirve desde ahora.
  await p.evaluate(() => navigator.serviceWorker.ready);
  expect(Object.keys((await leer(p, 'grado-chile-v1')).g).length).toBe(10);
  await c.close(); srv.close();
});
base.test('Funciona con doble clic, sin servidor', async ({ page }) => {
  const e = []; page.on('pageerror', x => e.push(x.message));
  await page.goto(require('url').pathToFileURL(path.join(RAIZ, 'index.html')).href);
  await base.expect(page.locator('h1:visible')).toContainText('Sabes más de');
  await page.locator('#cubierta .boton').first().click();
  await base.expect(page.locator('#pregunta')).toBeFocused();
  base.expect(e).toEqual([]);
});
base.test('De la 2.0.0 publicada a esta versión: el aviso actualiza y no cambia los datos', async ({ browser }) => {
  base.test.skip(!hay(V200), 'Requiere el historial de git');
  let raiz = V200;
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(raiz, u.endsWith('/') ? u + 'index.html' : u); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/', c = await browser.newContext(), p = await c.newPage(), { expect } = base, L2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/localstorage-2.0.0.json')));
  await p.addInitScript(d => { if (!localStorage.getItem('grado-chile-esquema')) for (const k in d) localStorage.setItem(k, d[k]); }, L2);
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); expect(await p.evaluate(() => GC.version)).toBe('2.0.0');
  raiz = RAIZ; await p.reload();
  await p.locator('.aviso .boton').click({ timeout: 15000 });
  await expect.poll(() => p.evaluate(() => window.GC?.version).catch(() => ''), { timeout: 10000 }).toBe(VERSION);
  for (const k in L2) expect(await p.evaluate(k => localStorage.getItem(k), k), k).toBe(L2[k]);
  await c.close(); srv.close();
});
