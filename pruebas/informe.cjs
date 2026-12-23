// Escribe docs/PRUEBAS.md con los resultados reales. Uso: node informe.cjs resultados/a.json [otros…]
const fs = require('fs'), path = require('path'), filas = {}, t = { ok: 0, mal: 0 };
for (const f of process.argv.slice(2)) {
  const r = JSON.parse(fs.readFileSync(f)), ver = s => { for (const x of s.specs || []) { (filas[x.file] ||= []).push([x.title, x.ok]); x.ok ? t.ok++ : t.mal++; } (s.suites || []).forEach(ver); };
  r.suites.forEach(ver);
}
const nota = ok => ok ? 'Pasa' : '**Falla**', axe = (filas['accesibilidad.spec.cjs'] || []).filter(x => x[0].startsWith('axe, ')), modos = {};
for (const [n, ok] of axe) { const m = n.slice(5).split(':')[0]; (modos[m] ||= [0, 0])[ok ? 0 : 1]++; }
const lista = l => l.map(([n, ok]) => `| ${n} | ${nota(ok)} |`).join('\n');
fs.writeFileSync(path.join(__dirname, '../docs/PRUEBAS.md'), `# Resultados de las pruebas

Generado con \`pruebas/informe.cjs\` el ${new Date().toLocaleDateString('es-CL', { dateStyle: 'long' })}. Playwright con Chromium en Windows. **${t.ok} pasan y ${t.mal} fallan.**

Los números corresponden a las 25 pruebas pedidas para la versión 2.0. Las que ejercitan una vista fallan también si hay errores de consola o archivos que no existen.

## Funciones

| Prueba | Resultado |
| --- | --- |
${lista(filas['funciones.spec.cjs'])}

## Datos, versiones y uso sin conexión

| Prueba | Resultado |
| --- | --- |
${lista(filas['migracion.spec.cjs'])}

## Accesibilidad y pantallas

| Prueba | Resultado |
| --- | --- |
${Object.entries(modos).map(([m, [a, b]]) => `| Axe, ${m}: ${a + b} estados | ${b ? `**${b} fallan**` : 'Pasa'} |`).join('\n')}
${lista(filas['accesibilidad.spec.cjs'].filter(x => !x[0].startsWith('axe, ')))}

No se probó en Safari, Firefox ni teléfonos reales.
`);
console.log(t);
