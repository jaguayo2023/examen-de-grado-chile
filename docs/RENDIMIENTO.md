# Rendimiento

Lighthouse 12.8.2 el 23 de diciembre de 2026, con Chromium sin ventana, en la portada de la primera visita. Servidor local con compresión Brotli. En celular, Lighthouse simula una red 4G lenta y un procesador cuatro veces más lento.

| Versión | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | FCP | LCP | TBT | CLS | Peso |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8.2.2 | Celular | 95 | 100 | 96 | 100 | 0,9 s | 2,9 s | 0 a 50 ms | 0 a 0,02 | 283 KiB |
| 2.0.0 | Celular | 95 | 100 | 100 | 100 | 0,9 a 1,1 s | 2,9 s | 0 a 30 ms | 0 | 253 KiB |
| 2.0.1 | Celular | 95 | 100 | 100 | 100 | 0,9 s | 3,0 s | 0 ms | 0 | 258 KiB |
| 8.2.2 | Escritorio | 100 | 100 | 100 | 100 | 0,3 s | 0,6 s | 0 ms | 0,02 | 283 KiB |
| 2.0.0 | Escritorio | 100 | 100 | 100 | 100 | 0,3 s | 0,7 s | 0 ms | 0,03 | 300 KiB |
| 2.0.1 | Escritorio | 100 | 100 | 100 | 100 | 0,3 s | 0,7 s | 0 ms | 0,03 | 304 KiB |

En celular son tres mediciones por versión, con el mismo puntaje en todas; en escritorio, una. Después de medir la 2.0.1 solo cambió una línea en el manejo de los avisos, sin efecto en la carga.

**El rendimiento es equivalente al de la 8.2.2, no mejor.** La validación y la recuperación de datos agregan unos 5 KiB. La primera medición de la 2.0 dio 93 en celular: se descargaba el grabado de 720 px donde alcanza el de 480. En pantallas muy densas eso lo muestra algo menos nítido.

## Límites

- 95 en celular es justo la meta, sin margen: una red real o el servidor de Vercel pueden variar el resultado en algunos puntos. El LCP de 3,0 s supera los 2,5 s recomendados.
- No hay datos de usuarios reales, porque el sitio no usa analítica.

## Si hace falta mejorar

Lo que más pesa en la primera carga es el grabado y el banco (56 KiB comprimidos). El siguiente paso sería cargar el banco después de pintar la portada.

## Sin conexión

El service worker guarda la versión completa y la sirve desde el dispositivo. Está probado sin red en siete vistas, en la llegada desde la 8.2.2, en una actualización 2.x y en la vuelta a la 8.2.2.
