const { test, expect, datosV8, sembrar, leer } = require('./base.cjs'), fs = require('fs');
const foco = page => page.evaluate(() => ({ id: document.activeElement.id, enPie: !!document.activeElement.closest('.pie'), texto: document.activeElement.textContent.trim().slice(0, 60), a: document.activeElement.dataset.a }));

test('1. Primera visita: portada sin datos ficticios', async ({ page, sitio }) => {
  await page.goto(sitio);
  await expect(page.locator('h1:visible')).toHaveText(/Sabes más de\s*lo que recuerdas\./);
  await expect(page.locator('.puerta')).toHaveCount(3);
  await expect(page.locator('.puerta').first()).toContainText('14 cédulas y 91 preguntas');
  await expect(page.locator('.puerta small')).toHaveText(['Orgánico, Juicio ordinario, Recursos y Ejecutivo y sumario', 'Acto jurídico, Obligaciones y Bienes', 'Bases, nacionalidad y ciudadanía, Derechos y acciones y Órganos del Estado']);
  await expect(page.locator('[data-pend]')).toBeHidden();
  await page.goto(sitio + '#progreso');
  await expect(page.locator('h1:visible')).toHaveText('Tu avance parte con la primera pregunta');
  await expect(page.locator('.materia')).toHaveCount(0);
});
test('Una respuesta que niega el modelo lo muestra en «Negaste»', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/competencia/1');
  await page.fill('textarea', 'No es la facultad del juez para conocer negocios dentro de sus atribuciones');
  await page.click('[data-a=comparar]');
  const c = page.locator('.coincidencia');
  await expect(c.locator('h3')).toHaveText('Coincidencia de conceptos: 0 %');
  await expect(c.locator('h4')).toHaveText(['Negaste', 'No aparecen']);
  await expect(c).toContainText('El modelo afirma lo que aparece en «Negaste»');
});
test('La demostración de la portada responde y lleva a la cédula', async ({ page, sitio }) => {
  await page.goto(sitio);
  await page.click('[data-a=demo-ver]');
  await expect(page.locator('#demo-r .clave')).toBeVisible();
  await page.click('[data-a=demo-otra]');
  await expect(page.locator('#demo-r')).toBeHidden();
  await page.click('#demo a.boton');
  await expect(page.locator('#pregunta')).toBeFocused();
});
test('2. Visita recurrente: escritorio con lo último, lo pendiente y lo flojo', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio);
  await expect(page.locator('h1:visible')).toHaveText('Continuemos donde quedaste.');
  await expect(page.locator('.volumen')).toContainText('La jurisdicción');
  await expect(page.locator('.volumen-pie')).toContainText('Pregunta 4 de 8');
  await expect(page.locator('.agenda')).toContainText('4 flashcards pendientes');
  await expect(page.locator('.agenda')).toContainText('Acto jurídico');
  await page.click('text=Ver la portada');
  await expect(page.locator('h1:visible')).toContainText('Sabes más de');
});
test('3, 4, 6 y 7. Cédula: escribir, comparar, ver el modelo, autoevaluar y avanzar', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/jurisdiccion');
  await expect(page.locator('.lomo-n')).toHaveText('Pregunta 1 de 8');
  await page.click('[data-a=comparar]');
  await expect(page.locator('#falta-texto')).toContainText('Escribe tu respuesta');
  await expect(page.locator('#respuesta')).toBeFocused();
  await page.fill('#respuesta', 'Es la función pública de los tribunales de conocer, resolver conflictos y hacer ejecutar lo juzgado con cosa juzgada, artículo 76');
  await page.click('[data-a=comparar]');
  await expect(page.locator('.coincidencia h3')).toHaveText(/Coincidencia de conceptos: \d+ %/);
  await expect(page.locator('.coincidencia h3')).toBeFocused();
  await expect(page.locator('.coincidencia')).toContainText('No evalúa tu razonamiento jurídico');
  await expect(page.locator('.modelo')).toContainText('Couture');
  await page.click('.notas [data-g="2"]');
  await expect(page.locator('.notas [data-g="2"]')).toHaveAttribute('aria-pressed', 'true');
  const p = await leer(page, 'grado-chile-v1');
  expect(p.g['jurisdiccion-0']).toBe(2);
  expect(p.b['jurisdiccion-0']).toBe(1);
  // Corregir la marca en la misma visita no cuenta dos veces.
  await page.click('.notas [data-g="1"]');
  expect((await leer(page, 'grado-chile-historial-v1')).length).toBe(1);
  await page.click('.notas [data-g="1"]');
  expect((await leer(page, 'grado-chile-v1')).g).toEqual({});
  await page.click('.notas [data-g="2"]');
  await page.click('text=Siguiente repregunta');
  await expect(page).toHaveURL(/practica\/jurisdiccion\/2$/);
  await expect(page.locator('#pregunta')).toBeFocused();
});
test('Lo escrito se recupera al recargar y la pista no revela la respuesta', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/nulidad/1');
  await page.fill('#respuesta', 'Es una sanción');
  await page.click('[data-a=pista]');
  await expect(page.locator('#pista')).toBeFocused();
  await expect(page.locator('.modelo')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#respuesta')).toHaveValue('Es una sanción');
});
test('5. Respuesta oral manual, con grabación local opcional', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/jurisdiccion/1');
  await page.locator('[name=modo-practica][value=oral]').check({ force: true });
  await page.click('[data-a=hablar]');
  await expect(page.locator('#hablando')).toBeVisible();
  await page.click('[data-a=hablar]');
  await page.click('[data-a=ver]');
  await expect(page.locator('.modelo')).toBeVisible();
  await page.locator('.conceptos-marcar input').first().check();
  await expect(page.locator('.autoevaluar')).toBeVisible();
  await page.goto(sitio + '#practica/jurisdiccion/2');
  await page.check('#grabar');
  const pedidos = [];
  page.on('request', r => { if (/^https?:/.test(r.url())) pedidos.push(r.url()); });
  await page.click('[data-a=hablar]');
  await expect(page.locator('.hablando')).toContainText('Grabando en este dispositivo');
  await page.waitForTimeout(700);
  await page.click('[data-a=hablar]');
  await expect(page.locator('audio')).toBeVisible();
  expect(pedidos).toEqual([]);
});
test('Leer no cambia dominio, historial ni fechas', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#practica/jurisdiccion/4');
  const antes = await page.evaluate(() => ['v1', 'flashcards-v1', 'historial-v1', 'actividad-v1'].map(k => localStorage.getItem('grado-chile-' + k)));
  await page.locator('[name=modo-practica][value=leer]').check({ force: true });
  await expect(page.locator('.modelo')).toBeVisible();
  await expect(page.locator('.autoevaluar')).toHaveCount(0);
  await page.goto(sitio + '#biblioteca/nulidad');
  await page.click('.sumario summary'); await page.locator('.sumario a').nth(2).click();
  expect(await page.evaluate(() => ['v1', 'flashcards-v1', 'historial-v1', 'actividad-v1'].map(k => localStorage.getItem('grado-chile-' + k)))).toEqual(antes);
});
test('Terminar una cédula muestra el balance real', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#practica/jurisdiccion/8');
  await page.click('text=Terminar cédula');
  await expect(page.locator('h1:visible')).toHaveText('Terminaste la cédula');
  await expect(page.locator('.cuentas')).toContainText('Sin marcar5'.slice(0, 10));
  await page.click('[data-a=repetir-flojas]');
  await expect(page.locator('.lomo-n')).toHaveText('Pregunta 1 de 1');
});
test('8, 9 y 10. Flashcards: girar, valorar, fechas, deshacer y cierre', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#inicio');
  await page.click('[data-a=fichas-pendientes]');
  await expect(page.locator('.ronda-avance p')).toHaveText('0 de 4 listas');
  await expect(page.locator('#ficha-q')).toBeFocused();
  await expect(page.locator('.valorar')).toBeHidden();
  await page.click('.frente [data-a=girar]');
  await expect(page.locator('#ficha-r')).toBeFocused();
  await expect(page.locator('.valores button').nth(1)).toContainText('Mañana');
  await page.click('.valores [data-n="2"]');
  await expect(page.locator('.ronda-avance p')).toHaveText('1 de 4 listas');
  const f1 = await leer(page, 'grado-chile-flashcards-v1'), hoy = await page.evaluate(() => GC.dia());
  const id = Object.keys(f1).find(k => f1[k].last === hoy);
  // La fecha es la misma que calcula la pauta original.
  const esperado = await page.evaluate(([r]) => GradoRepaso.schedule(r, 2), [datosV8()['grado-chile-flashcards-v1'][id]]);
  expect(f1[id]).toEqual(esperado);
  await page.click('[data-a=deshacer]');
  expect((await leer(page, 'grado-chile-flashcards-v1'))[id]).toEqual(datosV8()['grado-chile-flashcards-v1'][id]);
  expect((await leer(page, 'grado-chile-historial-v1')).filter(e => e[2] === 'f')).toEqual([]);
  await expect(page.locator('.valorar')).toBeVisible();
  await page.keyboard.press('1');
  for (const t of ['3', '3', '3', '3']) { await page.keyboard.press('Space'); await page.keyboard.press(t); }
  await expect(page.locator('.cierre h1')).toHaveText('Por hoy, está bien.');
  await expect(page.locator('.cierre .entrada')).toContainText('4 fichas estudiadas');
  await expect(page.locator('.cuentas')).toContainText('4');
});
test('La ronda de flashcards se retoma al recargar', async ({ page, sitio }) => {
  await page.goto(sitio + '#flashcards');
  await page.keyboard.press('Tab');
  await page.click('.frente [data-a=girar]'); await page.click('.valores [data-n="3"]');
  const q = await page.locator('#ficha-q').textContent();
  await page.reload();
  await expect(page.locator('#ficha-q')).toHaveText(q);
  await expect(page.locator('.ronda-avance p')).toHaveText('1 de 10 listas');
});
test('Flashcards solo falladas y solo favoritas', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#flashcards');
  await page.selectOption('[name=f-order]', 'fav');
  await expect(page.locator('.vacio')).toContainText('Aún no guardas');
  await page.selectOption('[name=f-order]', 'fail');
  const n = await page.locator('.ronda-avance p').textContent();
  expect(n).toMatch(/0 de [1-9]/);
  await page.click('.ficha-acc [data-a=favorita]');
  await page.selectOption('[name=f-order]', 'fav');
  await expect(page.locator('.ronda-avance p')).toHaveText('0 de 1 listas');
});
test('Los atajos se pueden apagar y no interfieren al escribir', async ({ page, sitio }) => {
  await page.goto(sitio + '#flashcards');
  await page.locator('#ficha-q').focus(); await page.keyboard.press('Space');
  await expect(page.locator('.valorar')).toBeVisible();
  await page.goto(sitio + '#preferencias'); await page.uncheck('[name=p-atajos]');
  await page.goto(sitio + '#flashcards'); await page.keyboard.press('Space');
  await expect(page.locator('.valorar')).toBeHidden();
});
test('11. Favoritas de preguntas y cédulas persisten', async ({ page, sitio }) => {
  await page.goto(sitio + '#biblioteca/nulidad');
  await page.click('.lectura-acc [data-a=favorita]');
  await page.locator('.articulo [data-a=favorita]').nth(2).click();
  await page.reload();
  await expect(page.locator('.lectura-acc [data-a=favorita]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto(sitio + '#biblioteca?e=favoritas');
  await expect(page.locator('#bib-n')).toHaveText('1 cédula y 1 pregunta');
});
test('12 y 13. Biblioteca: búsqueda sin tildes, por artículo y filtros en la dirección', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#biblioteca');
  await expect(page.locator('.guia-puntos a')).toHaveCount(30);
  await page.fill('[name=bib-q]', 'JURISDICCION limites');
  await expect(page.locator('#bib-n')).toHaveText(/^\d+ pregunta/);
  await expect(page.locator('.resultados mark').first()).toBeVisible();
  await page.fill('[name=bib-q]', 'art. 1489 CC');
  await expect(page.locator('#bib-n')).toHaveText(/citan el artículo 1489 CC/);
  for (const t of await page.locator('.res-pie .normas').allTextContents()) expect(t).toContain('1489');
  await expect(page).toHaveURL(/q=art/);
  await page.fill('[name=bib-q]', '');
  await page.selectOption('[name=bib-m]', 'civ'); await page.selectOption('[name=bib-e]', 'falladas');
  await expect(page.locator('#bib-n')).toHaveText('3 preguntas');
  await page.reload();
  await expect(page.locator('#bib-n')).toHaveText('3 preguntas');
  await page.click('.resultados a');
  await expect(page.locator('.articulo h2:focus')).toHaveCount(1);
  await page.goto(sitio + '#biblioteca?q=zzzz');
  await expect(page.locator('.vacio')).toBeVisible();
  await page.click('.vacio [data-a=bib-limpiar]');
  await expect(page.locator('.guia-puntos a')).toHaveCount(30);
});
test('Buscar un artículo no confunde números de incisos ni de leyes', async ({ page, sitio }) => {
  await page.goto(sitio);
  const r = await page.evaluate(() => ({ a: GC.buscar('art 76 cpr').lista.map(o => o.q.art), b: GC.buscar('19 cpr').lista.length, c: GC.buscar('xyz') }));
  expect(r.a.length).toBeGreaterThan(0);
  for (const x of r.a) expect(x).toMatch(/76/);
  expect(r.b).toBeGreaterThan(3);
  expect(r.c.lista).toEqual([]);
});
test('14. Concentración: oculta lo secundario, sale con Escape y se recuerda', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/jurisdiccion/1');
  await page.click('[data-a=enfoque]');
  for (const s of ['.cabecera', '.indice', '.pie']) await expect(page.locator(s)).toBeHidden();
  await expect(page.locator('#pregunta')).toBeVisible();
  await expect(page.locator('[data-a=enfoque]')).toBeVisible();
  await page.goto(sitio + '#practica/jurisdiccion/2');
  await expect(page.locator('.cabecera')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('.cabecera')).toBeVisible();
  await page.goto(sitio + '#progreso');
  await expect(page.locator('.cabecera')).toBeVisible();
});
test('15. Temporizador: inicia, pausa, termina y suma minutos', async ({ page, sitio }) => {
  await page.clock.install({ time: new Date('2027-03-10T10:00:00') });
  await page.goto(sitio + '#biblioteca');
  await page.click('#reloj');
  await page.locator('[name=b-min][value="15"]').check({ force: true });
  await page.click('#bloque-form [type=submit]');
  await expect(page.locator('#reloj-t')).toHaveText(/^1[45]:\d\d$/);
  await page.click('#reloj'); await page.click('#bloque-pausa');
  const t = await page.locator('#bloque-t').textContent();
  await page.clock.runFor(60000);
  await expect(page.locator('#bloque-t')).toHaveText(t);
  await page.click('#bloque-pausa'); await page.click('dialog .cerrar');
  await page.clock.fastForward(16 * 60000);
  await expect(page.locator('.aviso')).toContainText('Terminaste un bloque de 15 minutos');
  expect(await leer(page, 'grado-chile-bloques-v1')).toEqual({ dia: '2027-03-10', n: 1, min: 15 });
});
test('16. Plan: crea, mueve, avisa si no alcanza y no toca el progreso', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#plan');
  await page.click('[data-form=plan] [type=submit]');
  await expect(page.locator('#plan-error')).toContainText('Elige una fecha');
  const antes = await page.evaluate(() => localStorage.getItem('grado-chile-v1'));
  const f = n => page.evaluate(n => GC.dia(new Date(), n), n);
  await page.fill('[name=examen]', await f(90));
  await page.locator('[name=prio][value=con]').check({ force: true });
  await page.click('[data-form=plan] [type=submit]');
  await expect(page.locator('.plan h1')).toBeFocused();
  let p = await leer(page, 'grado-chile-plan-v1');
  expect(p.fuera).toEqual([]);
  expect(p.items.filter(x => x.t === 'ced').length).toBe(30);
  expect(p.items[0].c).toBe('basesinst');
  for (const x of p.items) { expect([1, 2, 3, 4, 5]).toContain(new Date(x.f + 'T12:00').getDay()); expect(x.f < p.examen).toBe(true); }
  const mueve = await f(80);
  await page.locator('.mover summary').first().click();
  await page.locator('[data-plan-mover]').first().fill(mueve);
  await expect.poll(async () => (await leer(page, 'grado-chile-plan-v1')).items.some(x => x.f === mueve)).toBe(true);
  await page.click('#plan-editar summary');
  await page.fill('[name=examen]', await f(8)); await page.selectOption('[name=min]', '15');
  await page.click('[data-form=plan] [type=submit]');
  await expect(page.locator('.franja')).toContainText('El tiempo no alcanza para todo');
  expect(await page.evaluate(() => localStorage.getItem('grado-chile-v1'))).toBe(antes);
});
test('17. Ante la comisión: no revela respuestas, pausa, revisa y resume', async ({ page, sitio }) => {
  await page.goto(sitio + '#comision');
  await page.uncheck('[name=c-mat][value=pro]'); await page.uncheck('[name=c-mat][value=civ]');
  await page.click('[data-form=comision] [type=submit]');
  await expect(page.locator('#c-error')).toHaveText('Elige al menos una materia.');
  await page.check('[name=c-mat][value=civ]');
  await page.selectOption('[name=c-ced][data-m=civ]', 'nulidad');
  await page.click('[data-form=comision] [type=submit]');
  await expect(page.locator('#sala-q')).toBeFocused();
  await expect(page.locator('.modelo')).toHaveCount(0);
  await expect(page.locator('[data-a=sala-ayuda]')).toHaveCount(0);
  await expect(page.locator('.cabecera')).toBeHidden();
  await page.click('[data-a=sala-pausa]');
  await expect(page.locator('.sala h1')).toHaveText('En pausa');
  await page.reload();
  await expect(page.locator('.sala h1')).toHaveText('En pausa');
  await page.click('[data-a=sala-pausa]');
  await page.click('[data-a=sala-sigue]');
  await expect(page.locator('.sala .menor')).toHaveText('Repregunta 1');
  await page.click('[data-a=sala-fin]'); await page.click('dialog [data-v=si]');
  await expect(page.locator('h1:visible')).toHaveText('Terminó el interrogatorio');
  await expect(page.locator('.revision-sala > li')).toHaveCount(2);
  await page.locator('.revision-sala [data-g="2"]').first().click();
  await page.locator('.revision-sala [data-g="0"]').nth(1).click();
  await expect(page.locator('#com-res')).toContainText('Fortalezas');
  await expect(page.locator('#com-res a')).toHaveCount(1);
  await expect(page.locator('main')).not.toContainText(/aprobar|nota \d/i);
  expect((await leer(page, 'grado-chile-historial-v1')).map(e => e[2])).toEqual(['s', 's']);
});
test('Comisión sin límite, asistida y con todas las repreguntas en orden', async ({ page, sitio }) => {
  await page.goto(sitio + '#comision');
  await page.uncheck('[name=c-mat][value=pro]'); await page.selectOption('[name=c-ced][data-m=civ]', 'ajconcepto');
  await page.locator('[name=c-min][value="0"]').check({ force: true }); await page.check('[name=c-asistida]');
  await page.click('[data-form=comision] [type=submit]');
  await expect(page.locator('[data-a=sala-mas]')).toHaveCount(0);
  await page.click('[data-t=pista]'); await expect(page.locator('#sala-ayuda')).toBeFocused();
  const vistas = [];
  for (let i = 0; i < 5; i++) { vistas.push(await page.locator('#sala-q').textContent()); await page.click('[data-a=sala-sigue]'); }
  expect(vistas).toEqual(await page.evaluate(() => CEDULAS.find(c => c.id === 'ajconcepto').qs.map(q => q.q)));
  await expect(page.locator('.revision-sala > li')).toHaveCount(5);
});
test('Ronda mixta: se retoma al recargar y termina con balance', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica');
  await page.click('[data-a=ronda-nueva]');
  await page.click('[data-a=ver]'); await page.click('.notas [data-g="0"]'); await page.click('text=Siguiente pregunta');
  const q = await page.locator('#pregunta').textContent();
  await page.reload();
  await expect(page.locator('#pregunta')).toHaveText(q);
  await expect(page.locator('.lomo-n')).toHaveText('Pregunta 2 de 10');
  for (let i = 0; i < 9; i++) await page.locator('.avanzar .boton').click();
  await expect(page.locator('h1:visible')).toHaveText('Ronda terminada');
  await page.click('[data-a=ronda-flojas]');
  await expect(page.locator('.lomo-n')).toHaveText('Pregunta 1 de 1');
});
test('El alcance filtra la práctica y se conserva', async ({ page, sitio }) => {
  await page.goto(sitio + '#ajustes');
  await expect(page.locator('#alcance')).toBeInViewport();
  await page.uncheck('[name=al-mats][value=pro]'); await page.uncheck('[name=al-mats][value=con]');
  await page.locator('[name=al-lv][value=D]').uncheck({ force: true });
  await expect(page.locator('#alcance-n')).toContainText('solo Civil, nivel básico y medio');
  await page.reload();
  expect(await page.evaluate(() => GC.alcance.lista().every(o => o.m === 'civ' && o.q.n !== 'D'))).toBe(true);
  await page.uncheck('[name=al-mats][value=civ]');
  await expect(page.locator('[data-a=ronda-nueva]')).toBeDisabled();
  await page.click('[data-a=abrir-alcance]');
  await expect(page.locator('#alcance-n')).toContainText('206 preguntas de todas las materias');
});
test('18. Respaldo: exporta, valida, muestra vista previa, combina y restaura', async ({ page, sitio, browser }) => {
  await sembrar(page);
  await page.goto(sitio + '#preferencias/respaldo');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-a=exportar]')]);
  expect(d.suggestedFilename()).toMatch(/^grado-chile-\d{4}-\d\d-\d\d\.json$/);
  const texto = fs.readFileSync(await d.path(), 'utf8'), datos = JSON.parse(texto);
  expect(datos.app).toBe('grado-chile');
  const subir = (p, t) => p.setInputFiles('#importar', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(t) });
  await subir(page, 'no es json'); await expect(page.locator('#error-importar')).toContainText('no se puede leer');
  await subir(page, '{"app":"otra"}'); await expect(page.locator('#error-importar')).toContainText('no es un respaldo');
  await subir(page, JSON.stringify({ ...datos, esquema: 99 })); await expect(page.locator('#error-importar')).toContainText('versión más nueva');
  // Otro dispositivo, con algo propio que no se debe perder al combinar.
  const c = await browser.newContext(), p2 = await c.newPage();
  await p2.goto(sitio + '#practica/tc/1'); await p2.click('[data-a=ver]'); await p2.click('.notas [data-g="2"]');
  await p2.goto(sitio + '#preferencias');
  const malo = structuredClone(datos); malo.datos.progreso.g['<img src=x onerror=alert(1)>'] = 2; malo.datos.fichas['tc-0'] = { due: 'mal' };
  await subir(p2, JSON.stringify(malo));
  await expect(p2.locator('dialog tbody tr').first()).toHaveText('Preguntas marcadas101');
  await p2.click('#importar-si');
  let g = (await leer(p2, 'grado-chile-v1')).g;
  expect(Object.keys(g).length).toBe(11);
  expect((await leer(p2, 'grado-chile-flashcards-v1'))['tc-0']).toBeUndefined();
  await p2.click('[data-id=previa]'); await p2.check('[value=reemplazar]'); await p2.click('#importar-si');
  g = (await leer(p2, 'grado-chile-v1')).g;
  expect(g).toEqual({ 'tc-0': 2 });
  await c.close();
});
test('Borrar y apagar se pueden deshacer', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#preferencias');
  const n = async () => Object.keys((await leer(page, 'grado-chile-v1'))?.g || {}).length;
  await page.click('[data-a=borrar-progreso]'); await page.click('dialog [data-v=si]');
  await expect(page.locator('.aviso')).toContainText('Progreso borrado'); expect(await n()).toBe(0);
  await page.click('.aviso .boton'); expect(await n()).toBe(10);
  await page.uncheck('#guardado', { noWaitAfter: true, force: true }).catch(() => {}); await page.click('dialog [data-v=si]');
  await expect(page.locator('.aviso')).toContainText('Guardado apagado');
  expect(await page.evaluate(() => [localStorage.getItem('grado-chile-v1'), localStorage.getItem('grado-chile-sin-guardar')])).toEqual([null, '1']);
  await page.click('.aviso .boton'); expect(await n()).toBe(10);
});
test('Con el guardado apagado no se escribe progreso', async ({ page, sitio }) => {
  await page.addInitScript(() => localStorage.setItem('grado-chile-sin-guardar', '1'));
  await page.goto(sitio + '#practica/tc/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="2"]');
  await page.goto(sitio + '#progreso'); await expect(page.locator('.franja')).toContainText('no se está guardando');
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /-v1$/.test(k) && !/preferencias/.test(k)))).toEqual([]);
});
test('19. Todo persiste al recargar', async ({ page, sitio }) => {
  await page.goto(sitio + '#practica/tc/1'); await page.click('[data-a=ver]'); await page.click('.notas [data-g="1"]');
  await page.goto(sitio + '#inicio'); await page.reload();
  await expect(page.locator('.volumen')).toContainText('Tribunal Constitucional');
  await page.goto(sitio + '#progreso');
  await expect(page.locator('#pg-materias')).toContainText('1 de 52 respondidas');
  await expect(page.locator('#pg-materias')).toContainText('faltan respuestas para estimarlo');
  await expect(page.locator('.sesiones > li')).toHaveCount(1);
});
test('Progreso: recomendación transparente, filtro y calendario', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio + '#progreso');
  await expect(page.locator('.recomienda h2')).toHaveText('Repasa 4 flashcards pendientes');
  expect(await page.locator('main h2:visible').allTextContents()).toEqual(['Repasa 4 flashcards pendientes', 'Repasos pendientes para hoy', 'Avance por materia', 'Temas que conviene reforzar', 'Evolución semanal', 'Calendario de actividad', 'Historial de sesiones', 'Próximos repasos']);
  await page.selectOption('#pg-m', 'civ');
  await expect(page.locator('.materia')).toHaveCount(1);
  await page.locator('[name=cal-modo][value=semana]').check({ force: true });
  await expect(page.locator('.calendario tbody tr')).toHaveCount(1);
  await page.click('[data-a=cal-ir][data-v="-1"]');
  await page.locator('.dia').first().click();
  await expect(page.locator('#cal-detalle')).toContainText(/registro|pregunta|flashcard/);
});
test('22 y 25. Tema y preferencias de accesibilidad se aplican y se recuerdan', async ({ page, sitio }) => {
  await page.goto(sitio + '#preferencias');
  const t = () => page.evaluate(() => { const s = getComputedStyle(document.documentElement); return [document.documentElement.dataset.theme, s.fontSize, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('h1')).fontFamily.slice(0, 12)]; });
  const a = await t();
  await page.click('#tema');
  for (const [k, v] of [['texto', 125], ['letra', 'simple'], ['aire', 'amplio'], ['mov', 'reducido']]) await page.locator(`[name=p-${k}][value="${v}"]`).check({ force: true });
  await page.check('[name=p-contraste]');
  await page.reload();
  const b = await t();
  expect(b[0]).not.toBe(a[0]); expect(b[1]).toBe('20px'); expect(b[2]).toBe('rgb(6, 11, 17)'); expect(b[3]).not.toBe(a[3]);
  expect(await page.evaluate(() => GC.quieto())).toBe(true);
});
test('Regresión: desde Progreso, «Responder una pregunta» y Tab no lleva al pie', async ({ page, sitio }) => {
  await page.goto(sitio + '#progreso');
  await page.locator('[data-a=primera-pregunta]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pregunta')).toBeFocused();
  await page.keyboard.press('Tab');
  const f = await foco(page);
  expect(f.enPie).toBe(false); expect(f.id).toBe('respuesta');
});
test('Todas las vistas reciben el foco en su título', async ({ page, sitio }) => {
  await sembrar(page);
  await page.goto(sitio);
  for (const v of ['biblioteca', 'practica', 'progreso', 'plan', 'preferencias', 'comision', 'portada', 'inicio', 'practica/nulidad/fin', 'biblioteca/nulidad']) {
    await page.evaluate(v => { location.hash = '#' + v; }, v);
    await expect.poll(() => page.evaluate(() => document.activeElement.tagName), { message: v }).toBe('H1');
    await page.keyboard.press('Tab');
    expect((await foco(page)).enPie, v).toBe(false);
  }
});
test('23. Una cédula completa usando solo el teclado', async ({ page, sitio }) => {
  await page.goto(sitio);
  await page.keyboard.press('Tab'); await expect(page.locator('.saltar')).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.locator('h1:visible')).toBeFocused();
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await expect(page.locator('#pregunta')).toBeFocused();
  await page.keyboard.press('Tab'); await page.keyboard.type('poder deber del Estado');
  const hasta = async a => { for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(a => document.activeElement.matches(a), a)) return; } throw Error('No se llega a ' + a); };
  await hasta('[data-a=comparar]'); await page.keyboard.press('Enter');
  await hasta('.notas [data-g="1"]'); await page.keyboard.press('Space');
  await hasta('.avanzar .boton'); await page.keyboard.press('Enter');
  await expect(page.locator('.lomo-n')).toHaveText('Pregunta 2 de 8');
});
test('Los diálogos atrapan el foco y lo devuelven', async ({ page, sitio }) => {
  await page.goto(sitio + '#biblioteca');
  await page.locator('#reloj').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#dialogo-titulo')).toBeFocused();
  for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog'))).toBe(true); }
  await page.keyboard.press('Escape');
  await expect(page.locator('#reloj')).toBeFocused();
});
test('24. Con movimiento reducido nada se anima', async ({ page, sitio }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(sitio + '#flashcards');
  await page.click('.frente [data-a=girar]');
  expect(await page.evaluate(() => document.getAnimations().filter(a => (a.effect.getTiming().duration || 0) > 1).length)).toBe(0);
});
test('Los enlaces internos llevan a vistas que existen y los externos son conocidos', async ({ page, sitio }) => {
  await sembrar(page);
  const malos = new Set(), ext = new Set();
  await page.goto(sitio);
  for (const v of ['portada', 'inicio', 'biblioteca', 'biblioteca/tc', 'practica', 'practica/tc/1', 'progreso', 'preferencias', 'plan', 'comision', 'practica/tc/fin']) {
    await page.evaluate(v => { location.hash = '#' + v; }, v); await page.waitForTimeout(40);
    for (const h of await page.locator('a[href]').evaluateAll(l => l.map(a => a.getAttribute('href')))) {
      if (!h.startsWith('#')) { ext.add(new URL(h).host); continue; }
      const [vista, id, n] = h.slice(1).split('?')[0].split('/');
      if (vista === 'contenido') continue;
      if (!await page.evaluate(([v, id, n]) => (v === 'ajustes' || !!GC.vistas[v]) && (!id || v === 'preferencias' || (GC.cedulas.has(id) && (!n || n === 'fin' || !!GC.cedulas.get(id).preguntas[n - 1]))), [vista, id, n])) malos.add(h);
    }
  }
  expect([...malos]).toEqual([]);
  expect([...ext].sort()).toEqual(['creativecommons.org', 'www.bcn.cl']);
});
test('Un aviso que aparece con un diálogo abierto sigue ahí al cerrarlo, y los siguientes también', async ({ page, sitio }) => {
  await page.goto(sitio + '#biblioteca'); await page.click('#reloj');
  await page.evaluate(() => GC.avisar('Primero')); await expect(page.locator('dialog .aviso')).toBeVisible();
  await page.evaluate(() => GC.avisar('Otro', [], 'otro')); await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0); await expect(page.locator('.aviso')).toHaveText(['Primero', 'Otro']);
  await page.evaluate(() => GC.avisar('Después', [], 'tercero')); await expect(page.locator('.aviso')).toHaveCount(3);
  await expect(page.locator('body')).not.toContainText('null');
});
