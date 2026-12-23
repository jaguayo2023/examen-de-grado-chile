# Servicios externos opcionales

La versión publicada no usa ninguno. No hay sincronización, cuentas ni inteligencia artificial, y la interfaz no los menciona. Este documento explica dónde conectarlos si algún día se decide hacerlo.

`js/servicios.js` es un registro: `GC.servicios.registrar(tipo, proveedor)`, `obtener(tipo)` y `quitar(tipo)`. Sin proveedor, el control correspondiente no aparece.

| Tipo | Contrato | Estado |
| --- | --- | --- |
| `retroalimentacion` | `nombre`, `aviso`, `pedir(pregunta, respuesta, señal)` → `{ bien, falta, errores, consejo, mejorada }`, `explicar(código)` y `definitivo(código)` | Solo si la página se abre dentro de Claude. Ya existía en la 8 |
| `dictado` | `alternar(campo)` | Igual que el anterior |
| `sincronizacion` | Por ejemplo, `subir(respaldo)` y `bajar()` con el formato de `GC.almacen.exportar()` | Sin interfaz ni proveedor |
| `interrogador` | Por ejemplo, `repregunta(pregunta, respuesta, señal)` | Sin interfaz ni proveedor |

## Condiciones para agregar uno

1. **Claves solo en un servidor.** Nunca en `js/`, que es público.
2. **Consentimiento antes de enviar:** qué se envía, a quién y para qué, con opción de no hacerlo.
3. **El sitio funciona completo sin el servicio** y sin conexión.
4. La revisión de una IA se muestra como apoyo, nunca como nota ni como reemplazo de la respuesta modelo.
5. Para sincronizar, usar `GC.almacen.importar(datos, 'combinar')`, que ya resuelve los conflictos por fecha.
6. Definir quién paga y qué pasa al llegar al límite.

Para sincronizar haría falta una cuenta o un código, una base de datos y una política de privacidad. Mientras tanto, el respaldo descargable cumple ese papel.

## Por qué no hay transcripción automática

El reconocimiento de voz de algunos navegadores, como Chrome, envía el audio a servidores de terceros. En el modo Oral la grabación es opcional, queda en la memoria de la página y desaparece al salir. No se guarda ni se envía.
