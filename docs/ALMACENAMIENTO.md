# Almacenamiento y migraciones

Todo queda en el navegador del estudiante. `js/almacen.js` es el único archivo que lee y escribe el progreso.

## Claves de `localStorage`

Las de la versión 8 conservan su nombre y formato, y siguen siendo la fuente de verdad:

| Clave | Contenido |
| --- | --- |
| `grado-chile-v1` | Marcas (`g`), coincidencia (`s`), cajas (`b`), fechas (`t`) y alcance (`cfg`) |
| `grado-chile-flashcards-v1` | Tramo, fecha de repaso y última valoración de cada ficha |
| `grado-chile-actividad-v1` | Qué se estudió cada día |
| `grado-chile-ronda-v1`, `-sesion-v1` | Ronda de fichas en curso y última cédula |
| `grado-chile-bloques-v1`, `-bloques-ajustes-v1` | Temporizador |
| `grado-chile-tema`, `-sin-guardar` | Tema elegido y guardado apagado |

Las de la versión 2 son nuevas, así que la 8 las ignora:

| Clave | Contenido |
| --- | --- |
| `grado-chile-historial-v1` | `[fecha, pregunta, tipo, nota, coincidencia]`, hasta 3.000. Tipos: `c` cédula, `r` ronda, `f` ficha, `s` simulacro |
| `grado-chile-favoritas-v1` | Preguntas (`q`) y cédulas (`c`) |
| `grado-chile-plan-v1`, `-mixta-v1`, `-simulacro-v1` | Plan, ronda mixta y simulacro en curso |
| `grado-chile-preferencias-v1` | Lectura y accesibilidad |
| `grado-chile-esquema` | Versión de los datos: `{ v: 2 }` |
| `grado-chile-copia-v1` | Copia textual de lo que había antes de migrar |
| `grado-chile-copia-previa` | Copia de lo que había antes de la última importación |
| `grado-chile-transaccion` | Diario de un cambio en curso. Normalmente no existe |
| `grado-chile-ilegible` | Textos dañados, apartados tal como estaban |

En `sessionStorage` quedan los borradores y el bloque en marcha. Se borran al cerrar la pestaña.

## Migración de 1 a 2

1. Copia tal cual las claves antiguas en `grado-chile-copia-v1`.
2. Arma el historial con las fechas que ya existían. No inventa ninguna.
3. Anota `grado-chile-esquema`.

No cambia las claves antiguas y repetirla no tiene efecto.

**Volver a la 8.2.2:** basta con publicarla. Abre el mismo progreso, incluido lo avanzado en la 2.0. Favoritas y plan quedan guardados, aunque la 8 no los muestra.

**Restaurar lo que había antes de la 2.0:** en Preferencias → Respaldo, «Tu progreso al llegar a la versión 2». Para deshacer la migración completa, `GC.almacen.revertir()` en la consola; esto descarta lo avanzado desde entonces.

## Respaldos

El archivo es un JSON con `app`, `formato`, `esquema`, `version`, `creado` y `datos`. Las preferencias de lectura y el tema no van en el respaldo: son de cada dispositivo.

`revisar()` no escribe nada. Rechaza el archivo con un motivo (`vacio`, `ilegible`, `danado`, `ajeno`, `incompleto`, `tipos`, `incompatible` o `grande`) o entrega lo que sirve y una lista de lo descartado. Un respaldo completo sin actividad es válido y se avisa que está vacío.

**Combinar** conserva la respuesta más reciente de cada pregunta. **Reemplazar** deja lo del archivo; las partes que el archivo no trae, o trae dañadas, se conservan como están. Antes se guarda una copia de lo actual: si no se puede, no se importa.

## Cambios todo o nada

Importar, activar el guardado, deshacer un borrado y revertir la migración usan `transaccion()`: anota lo anterior en un diario, escribe, relee, comprueba y borra el diario. Si algo falla repone lo anterior, y si la página se cierra a la mitad lo repone al abrir. Devuelve `hecho`, `intacto` o `dudoso`; este último significa que no se pudo comprobar, y hay que decirlo así.

Mientras queda una recuperación pendiente, la página muestra lo anterior y no guarda nada encima.

## Si cambias el formato

Sube `ESQUEMA`, agrega el paso en `migrar()`, guarda antes una copia y añade un caso en `pruebas/migracion.spec.cjs`. El id de una pregunta es `cédula-posición`: reordenar el banco mueve el progreso, así que las preguntas nuevas van al final de su cédula.
