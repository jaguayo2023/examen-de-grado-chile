# Publicar

El sitio es estático: no se compila ni usa variables de entorno.

## Antes

1. Si cambió cualquier archivo, sube `VERSION` en `sw.js` y `GC.version` en `js/nucleo.js`. Deben ser iguales.
2. Si agregaste un archivo, añádelo a `assets` en `sw.js`.
3. Corre las pruebas (`pruebas/README.md`).

## Vista previa en Vercel

El proyecto `grado-chile` está conectado al repositorio de GitHub. Al subir una rama distinta de `main`, Vercel crea una vista previa sin tocar el sitio publicado:

```
git push -u origin feature/grado-chile-v2
```

La vista previa vive en otro dominio y parte sin progreso guardado. Es lo esperado.

## Producción

Fusionar la rama en `main` publica la versión. Los estudiantes que ya usan la 8.2.2 pasan a la 2.0 al recargar, con su progreso.

## Volver atrás

En Vercel, elige el despliegue anterior y usa **Promote to Production**, o revierte la fusión en `main`. El progreso sigue siendo compatible. Quien ya abrió la 2.0 verá el aviso «Hay una versión nueva» y pasará a la 8.2.2 al aceptarlo o al cerrar todas sus pestañas.

## Otros

- Si cambia el dominio, actualiza `https://grado-chile.vercel.app` en `index.html`, `robots.txt` y `sitemap.xml`. El progreso no se traslada entre dominios: hay que descargar un respaldo antes.
- `.vercelignore` deja fuera `docs/`, `pruebas/` y los `.md`.
- También funciona en GitHub Pages o abriendo `index.html` con doble clic, en ese caso sin service worker.
