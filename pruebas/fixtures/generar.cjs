// Genera los datos de prueba usando de verdad las versiones 8.2.2 y 2.0.0, con clics en su interfaz.
// Solo hace falta correrlo si se agrega una versión. Uso: node fixtures/generar.cjs (requiere el historial de git)
const { chromium } = require('@playwright/test'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { servir } = require('../servidor.cjs'), V = n => path.join(__dirname, '../resultados', n), G = (n, v) => fs.writeFileSync(path.join(__dirname, n), JSON.stringify(v, null, 1) + '\n');
(async () => {
  await require('../preparar.cjs')();
  const b = await chromium.launch(), todo = p => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('grado-chile')).sort()));
  const abrir = async (v, dia) => { const s = await servir(V(v)), c = await b.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'es-CL', timezoneId: 'America/Santiago', acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(5000); await p.clock.install({ time: new Date(dia) }); return { p, url: 'http://127.0.0.1:' + s.puerto + '/', fin: async () => { await c.close(); s.cerrar(); } }; };
  const parche = p => p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });

  // 8.2.2: cédulas y flashcards
  let x = await abrir('v8', '2026-11-20T15:00:00-03:00'), p = x.p;
  await p.goto(x.url + '#practica'); await parche(p);
  const clic = async sel => { await p.clock.runFor(900); await p.locator(sel).first().click({ force: true }); await p.clock.runFor(900); };
  for (const [i, g] of [[0, 2], [1, 1], [2, 0], [3, 2]]) {
    await p.clock.runFor(900);
    await p.locator('#t-jurisdiccion-' + i).fill('función pública de los tribunales, artículo 76');
    await clic(`[data-eval="jurisdiccion-${i}"]`); await clic(`[data-gq="jurisdiccion-${i}"][data-g="${g}"]`);
    if (i < 3) await clic('main button:visible:has-text("iguiente")');
  }
  await p.goto(x.url + '?f#flashcards'); await p.clock.runFor(1500);
  for (const r of [2, 1, 3]) for (const b of ['[data-fc=flip]', `[data-rate="${r}"]`]) { await p.evaluate(b => document.querySelector(b).click(), b); await p.clock.runFor(1500); }
  await p.clock.runFor(1500);
  G('localstorage-8.2.2.json', await todo(p)); await x.fin();

  // 2.0.0: respaldo descargado con el botón y localStorage tal como quedó
  x = await abrir('v200', '2026-12-10T15:00:00-03:00'); p = x.p;
  const marcar = async (r, g) => { await p.goto(x.url + '#' + r); await p.click('[data-a=ver]'); await p.click(`.notas [data-g="${g}"]`); await p.clock.runFor(6e4); };
  const bajar = async n => { await p.goto(x.url + '#preferencias'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=exportar]')]); G(n, JSON.parse(fs.readFileSync(await d.path(), 'utf8'))); };
  await p.goto(x.url); await bajar('respaldo-2.0.0-sin-actividad.json');
  await p.goto(x.url + '#biblioteca/jurisdiccion'); await p.click('.lectura-acc [data-a=favorita]');
  await bajar('respaldo-2.0.0-solo-cedula-favorita.json');
  await marcar('practica/nulidad/1', 0); await marcar('practica/nulidad/2', 2); await marcar('practica/tc/1', 1);
  await p.goto(x.url + '#flashcards'); await p.click('.frente [data-a=girar]'); await p.click('.valores [data-n="2"]');
  await p.goto(x.url + '#plan'); await p.fill('[name=examen]', '2027-04-15'); await p.click('[data-form=plan] [type=submit]');
  await p.goto(x.url + '#comision'); await p.selectOption('[name=c-ced][data-m=civ]', 'nulidad'); await p.selectOption('[name=c-ced][data-m=pro]', 'jurisdiccion'); await p.click('[data-form=comision] [type=submit]'); await p.click('[data-a=sala-pausa]');
  await p.clock.runFor(1000);
  G('localstorage-2.0.0.json', await todo(p)); await bajar('respaldo-2.0.0-completo.json'); await x.fin();

  // Banco de la 8.2.2: identificadores y huella de los archivos que no deben cambiar
  x = await abrir('v200', '2026-12-10T15:00:00-03:00'); p = x.p; await p.goto(x.url);
  const huella = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(V('v8'), f), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
  const dicho = 'función pública de los tribunales para conocer, resolver conflictos y hacer ejecutar lo juzgado, artículo 76';
  G('banco-8.2.2.json', { huellas: { 'js/datos.js': huella('js/datos.js'), 'js/repaso.js': huella('js/repaso.js') }, cedulas: await p.evaluate(() => Object.fromEntries(CEDULAS.map(c => [c.id, c.qs.length]))), dicho,
    coincidencia: await p.evaluate(t => Object.fromEntries(['jurisdiccion-0', 'jurisdiccion-2', 'demanda-0', 'prueba-0'].map(id => [id, GradoCercania.evaluar(GC.porId.get(id), t).score])), dicho) });
  await x.fin(); await b.close();
})();
