# Pruebas

Usan Playwright y Axe. No forman parte del sitio.

```
cd pruebas
npm install
npx playwright install chromium
npx playwright test
```

- `funciones.spec.cjs`: recorridos de estudio, teclado, foco y respaldos.
- `migracion.spec.cjs`: compatibilidad con la 8.2.2, sin conexión y actualización.
- `accesibilidad.spec.cjs`: Axe en 29 estados y 5 modos, anchos de 320 a 1920 px, texto grande y tamaño de los controles.

Cada prueba abre un navegador limpio con datos sintéticos; nunca usa un progreso real. La 8.2.2 se extrae del historial de git (commit `03c0ae2`), así que hace falta el repositorio y no solo el ZIP.
