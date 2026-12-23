# Auditoría externa y corrección 2.0.1

Fecha: 23 de diciembre de 2026. Los dos fallos reportados se reprodujeron en la 2.0.0 antes de corregirlos.

## Errores encontrados

| Error | Origen | Qué pasaba | Corrección |
| --- | --- | --- | --- |
| La copia previa no se creaba | Reportado | Solo se copiaba si había marcas, flashcards o preguntas favoritas. Con una cédula favorita, un plan o un historial, se perdía | Cualquier dato cuenta (`hayDatos`). La copia se escribe, se relee y se revisa. Si no se puede, no se importa |
| Importación a medias | Reportado | Si fallaba una clave, las anteriores ya estaban sobrescritas. Reproducido: 10 marcas pasaban a 0 al recargar, con el aviso «Tu progreso sigue igual» | Importación todo o nada, con diario de recuperación |
| Se aceptaba un respaldo con `datos: {}` | Reportado | Reemplazar con ese archivo vaciaba todo | Validación por partes, con ocho motivos de rechazo distintos |
| «Deshacer» y activar el guardado tenían el mismo defecto | Hallado al corregir | Escribían clave por clave y anunciaban «Progreso recuperado» sin comprobarlo | Usan la misma escritura todo o nada y dicen el resultado real |
| Borrar anunciaba éxito aunque fallara | Hallado al corregir | El aviso no dependía del resultado | Se comprueba; también funciona con el navegador lleno |
| Un guardado diario que fallaba no se reintentaba | Hallado al corregir | Lo pendiente podía perderse al recargar | Queda anotado y se reintenta en la escritura siguiente |
| El plan perdía cuatro campos al recargar | Hallado por las pruebas | `desde`, `habiles`, `hay` y `necesita`. Sin efecto visible | Se conservan |
| Restaurar la copia anterior a la 2.0 borraba el historial, las favoritas y el plan | Hallado al corregir | Esa copia no los trae y se reemplazaban por vacío | El historial se rearma con las fechas de la copia; lo demás se conserva |
| Un simulacro importado sin tiempos ni notas rompía la revisión | Hallado al corregir | No se revisaba por dentro | Se completa o se descarta |
| Los avisos desaparecían | Hallado por las pruebas | Si aparecía un aviso con un diálogo abierto, al cerrarlo se perdían ese y los siguientes, incluidos los de error al importar | Los avisos vuelven a la página al cerrar el diálogo |
| Datos ilegibles se sobrescribían | Hallado al corregir | Un texto dañado se trataba como vacío | Se aparta tal cual en `grado-chile-ilegible` y se avisa |

## Cómo funciona ahora la importación

1. Se revisa el archivo completo. Nada se escribe todavía.
2. Se anota en `grado-chile-transaccion` el texto anterior de cada clave y se comprueba.
3. Se escribe cada clave y se relee. Al final se comprueban todas otra vez.
4. Se borra el diario. Ese borrado confirma el cambio; recién entonces cambia lo que se ve.

Si algo falla, se repone lo anterior. Si la página se cierra a la mitad, se repone al volver a abrirla.

| Resultado | Qué se dice |
| --- | --- |
| Completa | Que se importó, y si quedó o no una copia |
| Falló y lo anterior se comprobó | Que lo guardado sigue como antes |
| Falló y no se pudo comprobar | Que no se pudo comprobar, con un botón para descargar lo que está en pantalla. No se escribe nada encima hasta reponer |

## Pruebas que lo demuestran

Están en `pruebas/respaldos.spec.cjs`; los resultados, en `docs/PRUEBAS.md`.

- **Contra la 2.0.0:** 16 de estas pruebas se corrieron también sobre la 2.0.0. Fallaron 14, por los errores de la tabla; las otras dos, pregunta favorita y flashcards, ya estaban cubiertas. En la 2.0.1 pasan las 16.
- **Cada escritura:** la importación se repite haciendo fallar una operación distinta cada vez, de cuatro maneras: falla una vez, no guarda y no avisa, se acaba el espacio, o se interrumpe todo. En cada caso se compara el almacenamiento completo.
- **La recuperación también falla:** se sigue viendo el progreso anterior, se puede descargar y no se pierde al arreglarse el navegador.
- **Cuota real:** se llena el almacenamiento de Chromium hasta el límite.
- **Una sola categoría:** cédula favorita, plan, historial y otras diez, cada una por separado.
- **Versiones anteriores:** `pruebas/fixtures/` guarda datos generados usando de verdad la 8.2.2 y la 2.0.0. No necesitan git. Las pruebas contra esos sitios completos siguen corriendo cuando el historial está disponible.

## Límites

- Se guarda una sola copia previa: cada importación reemplaza la anterior.
- El diario ocupa espacio mientras dura la importación. Con el navegador casi lleno, la importación se rechaza sin cambiar nada.
- Si el navegador borra los datos del sitio, no hay nada que recuperar. Para eso está el respaldo descargable.
- Las interrupciones se simulan bloqueando el almacenamiento, no cortando la energía del equipo.
- Todo se probó en Chromium.

## Revisión visual

Se compararon tres versiones de las tarjetas de materias en escritorio, oscuro y celular (`docs/capturas/alternativas-tarjetas.jpg`).

| Alternativa | Juicio |
| --- | --- |
| A. Fondo saturado | Tres bloques oscuros compiten con el grabado y el botón principal |
| **B. Tinte leve, emblema y filete** | **Elegida.** La Justicia queda como centro y la materia se reconoce de inmediato, también en oscuro |
| C. Fondo cálido | Limpia, pero las materias casi no se distinguen y en oscuro se pierden |

Las tapas saturadas se mantienen en la biblioteca, la lectura y las fichas, donde sí son lo principal.

También se ajustó:

- la lámpara del escritorio, algo mayor;
- el índice de cédulas, que ahora se desvanece al final y alinea sus números;
- «Deshacer», que solo aparece cuando hay algo que deshacer;
- los textos de las valoraciones, en una línea;
- la duración del simulacro en celular, repartida en dos filas parejas.

El contraste en modo oscuro y los botones secundarios se revisaron y no necesitaron cambios.
