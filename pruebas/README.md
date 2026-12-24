# Pruebas

Usan Playwright y Axe. No forman parte del sitio.

```
cd pruebas
npm install
npx playwright install chromium
npx playwright test
```

- `funciones.spec.cjs`: recorridos de estudio, teclado, foco y respaldos.
- `respaldos.spec.cjs`: copias, importación todo o nada, archivos dañados y datos reales de versiones anteriores.
- `seguridad.spec.cjs`: política de seguridad, respaldos manipulados y promesas de privacidad.
- `migracion.spec.cjs`: compatibilidad con la 8.2.2, sin conexión y actualización.
- `accesibilidad.spec.cjs`: Axe en 33 estados y 5 modos, anchos de 320 a 1920 px, texto grande y tamaño de los controles.

Cada prueba abre un navegador limpio con datos sintéticos; nunca usa un progreso real. Los datos de `fixtures/` se generaron usando la 8.2.2 y la 2.0.0 (`fixtures/generar.cjs`).

Las pruebas que abren esos sitios completos los extraen del historial de git (commits `03c0ae2` y `d49b734`). Desde el ZIP, sin historial, esas pruebas se omiten y las demás corren igual.

Para confirmar que una prueba detecta un error antiguo: `GC_RAIZ=resultados/v200 npx playwright test respaldos`.

Para rehacer `docs/PRUEBAS.md`: `npx playwright test --reporter=json > resultados/todo.json` y `node informe.cjs resultados/todo.json`.
