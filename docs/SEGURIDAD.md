# Seguridad

El sitio es estático: no hay servidor propio, base de datos, cuentas ni claves que atacar. Lo que alguien cambie en su navegador solo le afecta a esa persona.

## Protecciones

- **Política de seguridad (CSP)** en `vercel.json`: solo se ejecuta el código del sitio, no se envían datos a otros dominios y nadie puede mostrar la página dentro de la suya.
- **Permisos del navegador:** solo micrófono, para la grabación opcional. Cámara, ubicación y pagos quedan bloqueados.
- **Texto escapado:** lo que se muestra pasa por `GC.h`, que escapa todo. `GC.crudo` es solo para texto fijo del código.
- **Respaldos importados:** se validan por tipo, identificador y tamaño antes de escribir.

## Al cambiar el código

- Si se edita el `<script>` dentro de `index.html`, cambia su huella `sha256` en `vercel.json`. `pruebas/seguridad.spec.cjs` falla si no coinciden.
- Conectar un servicio externo exige agregar su dominio a `connect-src` y actualizar `js/vistas/privacidad.js`.

## Límites

- GitHub Pages no aplica `vercel.json`: esa copia no tiene la CSP ni las demás cabeceras.
- El código es público y su licencia permite copiarlo. No se puede impedir que alguien publique una copia modificada en otra dirección.
- Un ataque de tráfico lo absorbe Vercel hasta los límites del plan.
- Quien entre a las cuentas de GitHub, Vercel o correo puede cambiar el sitio. Es el riesgo principal: usar verificación en dos pasos.
