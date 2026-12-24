// Seguridad: cabeceras, código ajeno, archivos armados a propósito y promesas de la página de privacidad.
const { test, expect, sembrar, leer, RAIZ } = require('./base.cjs'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const subir = (page, datos) => page.setInputFiles('#importar', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(typeof datos === 'string' ? datos : JSON.stringify({ app: 'grado-chile', formato: 1, esquema: 2, version: '2.0.2', creado: '2026-12-24T10:00:00Z', datos })) });
const NADA = { progreso: { on: true, g: {}, s: {}, b: {}, t: {} }, fichas: {}, dias: {}, favoritas: { q: [], c: [] }, historial: [] };
const MALO = '<img src=x onerror="window.pwn=1"><script>window.pwn=1</script>';

test('La política de seguridad autoriza exactamente el script de index.html', async ({ page, sitio }) => {
  const r = await page.goto(sitio), csp = r.headers()['content-security-policy'];
  const s = [...fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8').replace(/\r\n/g, '\n').matchAll(/<script>([\s\S]*?)<\/script>/g)];
  expect(s).toHaveLength(1);
  expect(csp).toContain(`script-src 'self' 'sha256-${crypto.createHash('sha256').update(s[0][1]).digest('base64')}';`);
  expect(csp).toContain("frame-ancestors 'none'");
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/);
});
test('El navegador bloquea código inyectado, eval y envíos a otros sitios', async ({ browser, sitio }) => {
  const page = await (await browser.newContext()).newPage(); await page.goto(sitio);
  const r = await page.evaluate(async malo => {
    const d = document.createElement('div'); d.innerHTML = malo; document.body.append(d);
    const s = document.createElement('script'); s.textContent = 'window.pwn=2'; document.body.append(s);
    // Un temporizador con texto equivale a eval y no hereda los permisos de Playwright.
    setTimeout('window.pwn=3', 0);
    const envio = await fetch('https://example.com/').then(() => 'salió', () => 'bloqueado');
    await new Promise(ok => setTimeout(ok, 300));
    return { pwn: window.pwn, envio };
  }, MALO);
  expect(r).toEqual({ pwn: undefined, envio: 'bloqueado' });
  await page.context().close();
});
test('Otro sitio no puede meter la página en un marco', async ({ browser, sitio }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto(sitio + 'robots.txt'); await page.goto('about:blank');
  await page.setContent(`<iframe src="${sitio}"></iframe>`); await page.waitForTimeout(500);
  expect(await page.frames()[1]?.locator('#contenido').count().catch(() => 0) || 0).toBe(0);
  await page.context().close();
});
test('Un respaldo con código no ejecuta nada ni rompe las vistas', async ({ page, sitio }) => {
  await page.goto(sitio + '#preferencias');
  await subir(page, { ...NADA, progreso: { ...NADA.progreso, g: { 'tc-0': 1, [MALO]: 2 }, [MALO]: MALO, cfg: { n: MALO, mats: { [MALO]: true } } }, mixta: { ids: ['tc-0', 'tc-1'], i: 0, hechas: {}, nombre: MALO },
    plan: { examen: '2027-03-01', dias: [1], min: 30, items: [{ f: '2027-01-04', t: MALO }], desde: MALO }, favoritas: { q: [MALO], c: [MALO] }, sesion: { c: MALO, i: 0 } });
  await page.click('#importar-si');
  for (const v of ['ronda', 'inicio', 'practica', 'progreso', 'plan', 'flashcards', 'comision', 'biblioteca?q=' + encodeURIComponent(MALO), 'practica/' + encodeURIComponent(MALO)]) {
    await page.goto(sitio + '#' + v); await expect(page.locator('#contenido h1:visible').first()).toBeVisible();
  }
  expect(await page.evaluate(() => [window.pwn, document.querySelectorAll('#contenido img[src=x], #contenido script').length])).toEqual([undefined, 0]);
});
test('Una ronda manipulada no deja la página pegada', async ({ page, sitio }) => {
  await page.goto(sitio + '#preferencias');
  const r = await page.evaluate(() => { const mil = Array(5000).fill('tc-0'), b = { progreso: { on: true, g: {}, s: {}, b: {}, t: {} } };
    const f = d => GC.almacen.revisar(JSON.stringify({ app: 'grado-chile', formato: 1, esquema: 2, datos: { ...b, ...d } })).datos;
    return [f({ mixta: { ids: mil, i: 0 } }).mixta, f({ simulacro: { ids: mil, i: 0, fase: 'curso' } }).simulacro, f({ ronda: { day: '2026-12-24', queue: mil, seen: [], marks: [] } }).ronda, f({ mixta: { ids: ['tc-0'], i: 0 } }).mixta?.ids]; });
  expect(r).toEqual([null, null, null, ['tc-0']]);
});
test('Un archivo gigante se rechaza sin leerlo', async ({ page, sitio }) => {
  await sembrar(page); await page.goto(sitio + '#preferencias'); const antes = await leer(page, 'grado-chile-v1');
  await subir(page, ' '.repeat(2.1e7)); await expect(page.locator('#error-importar')).toContainText('demasiado grande');
  expect(await leer(page, 'grado-chile-v1')).toEqual(antes);
});
test('Privacidad: se llega desde el pie y el sitio cumple lo que dice', async ({ page, sitio }) => {
  const fuera = []; page.on('request', q => { if (!q.url().startsWith(sitio) && !/^(blob|data):/.test(q.url())) fuera.push(q.url()); });
  await sembrar(page); await page.goto(sitio + '#inicio'); await page.click('.pie a[href="#privacidad"]');
  await expect(page.locator('#vista h1')).toBeFocused(); await expect(page.locator('#vista h1')).toHaveText('Privacidad y condiciones');
  for (const v of ['biblioteca', 'practica/jurisdiccion', 'flashcards', 'progreso', 'preferencias']) await page.goto(sitio + '#' + v);
  await page.goto(sitio + '#practica/jurisdiccion'); await page.fill('textarea', 'mi respuesta privada'); await page.waitForTimeout(700);
  expect(fuera).toEqual([]); expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('mi respuesta privada');
});
