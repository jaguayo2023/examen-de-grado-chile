# Resultados de las pruebas

Generado con `pruebas/informe.cjs` el 24 de diciembre de 2026. Playwright con Chromium en Linux. **281 pasan, 0 fallan y 0 se omitieron.**

Los números corresponden a las 25 pruebas pedidas para la versión 2.0. Las que ejercitan una vista fallan también si hay errores de consola o archivos que no existen.

## Funciones

| Prueba | Resultado |
| --- | --- |
| 1. Primera visita: portada sin datos ficticios | Pasa |
| Una respuesta que niega el modelo lo muestra en «Negaste» | Pasa |
| La demostración de la portada responde y lleva a la cédula | Pasa |
| 2. Visita recurrente: escritorio con lo último, lo pendiente y lo flojo | Pasa |
| 3, 4, 6 y 7. Cédula: escribir, comparar, ver el modelo, autoevaluar y avanzar | Pasa |
| Lo escrito se recupera al recargar y la pista no revela la respuesta | Pasa |
| 5. Respuesta oral manual, con grabación local opcional | Pasa |
| Leer no cambia dominio, historial ni fechas | Pasa |
| Terminar una cédula muestra el balance real | Pasa |
| 8, 9 y 10. Flashcards: girar, valorar, fechas, deshacer y cierre | Pasa |
| La ronda de flashcards se retoma al recargar | Pasa |
| Flashcards solo falladas y solo favoritas | Pasa |
| Los atajos se pueden apagar y no interfieren al escribir | Pasa |
| 11. Favoritas de preguntas y cédulas persisten | Pasa |
| 12 y 13. Biblioteca: búsqueda sin tildes, por artículo y filtros en la dirección | Pasa |
| Buscar un artículo no confunde números de incisos ni de leyes | Pasa |
| 14. Concentración: oculta lo secundario, sale con Escape y se recuerda | Pasa |
| 15. Temporizador: inicia, pausa, termina y suma minutos | Pasa |
| 16. Plan: crea, mueve, avisa si no alcanza y no toca el progreso | Pasa |
| 17. Ante la comisión: no revela respuestas, pausa, revisa y resume | Pasa |
| Comisión sin límite, asistida y con todas las repreguntas en orden | Pasa |
| Ronda mixta: se retoma al recargar y termina con balance | Pasa |
| El alcance filtra la práctica y se conserva | Pasa |
| 18. Respaldo: exporta, valida, muestra vista previa, combina y restaura | Pasa |
| Borrar y apagar se pueden deshacer | Pasa |
| Con el guardado apagado no se escribe progreso | Pasa |
| 19. Todo persiste al recargar | Pasa |
| Progreso: recomendación transparente, filtro y calendario | Pasa |
| 22 y 25. Tema y preferencias de accesibilidad se aplican y se recuerdan | Pasa |
| Regresión: desde Progreso, «Responder una pregunta» y Tab no lleva al pie | Pasa |
| Todas las vistas reciben el foco en su título | Pasa |
| 23. Una cédula completa usando solo el teclado | Pasa |
| Los diálogos atrapan el foco y lo devuelven | Pasa |
| 24. Con movimiento reducido nada se anima | Pasa |
| Los enlaces internos llevan a vistas que existen y los externos son conocidos | Pasa |
| Un aviso que aparece con un diálogo abierto sigue ahí al cerrarlo, y los siguientes también | Pasa |

## Respaldos y recuperación

En «Error en cada escritura» y «Desde cada escritura», la prueba repite la importación haciendo fallar una operación distinta cada vez, hasta cubrirlas todas.

| Prueba | Resultado |
| --- | --- |
| Respaldo exclusivamente con una cédula favorita: la copia se crea y se restaura | Pasa |
| Respaldo exclusivamente con pregunta favorita: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con plan de estudio: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con historial: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con simulacro: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con última cédula: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con ronda de flashcards: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con flashcards: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con actividad: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con ronda mixta: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con ajustes del temporizador: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con coincidencia sin marcar: la copia lo conserva entero | Pasa |
| Respaldo exclusivamente con alcance elegido: la copia lo conserva entero | Pasa |
| Lo exportado con una sola categoría se revisa sin descartes | Pasa |
| Un respaldo legítimo sin actividad se acepta y se avisa que está vacío | Pasa |
| Sin datos anteriores no se anuncia una copia | Pasa |
| Error en cada escritura (falla una vez): lo guardado queda idéntico | Pasa |
| Error en cada escritura (no guarda y no avisa): lo guardado queda idéntico | Pasa |
| Desde cada escritura el espacio se acaba y tampoco se puede reponer: al recargar vuelve lo anterior | Pasa |
| Desde cada escritura la importación se interrumpe: al recargar vuelve lo anterior | Pasa |
| El caso reportado: falla la clave de flashcards y al recargar no se pierde nada | Pasa |
| Cuota real agotada: no importa, lo dice y nada cambia | Pasa |
| Si la recuperación también falla, se ve lo anterior, se avisa y no se pierde | Pasa |
| Importación interrumpida: al volver se repone y se explica | Pasa |
| Un diario ilegible o ajeno no borra ni agrega nada | Pasa |
| Deshacer un borrado solo se anuncia si se comprobó, y se puede reintentar | Pasa |
| Borrar funciona con el navegador lleno, y si no se puede, lo dice | Pasa |
| Archivos que no sirven: cada caso tiene su explicación y no cambia nada | Pasa |
| Respaldo recuperable en parte: dice qué queda fuera y no toca lo que no trae | Pasa |
| Un simulacro importado sin sus tiempos ni notas no rompe la revisión | Pasa |
| Progreso real de la 8.2.2: se abre completo sin cambiar sus claves | Pasa |
| La copia de antes de la 2.0 se restaura con su historial y sin borrar favoritas ni plan | Pasa |
| Progreso real de la 2.0.0: se abre idéntico | Pasa |
| Respaldo real de la 2.0.0 (completo): se importa sin descartes | Pasa |
| Respaldo real de la 2.0.0 (sin-actividad): se importa sin descartes | Pasa |
| Respaldo real de la 2.0.0 (solo-cedula-favorita): se importa sin descartes | Pasa |
| Combinar conserva lo de ambos lados | Pasa |
| El banco conserva las 30 cédulas y 206 preguntas con sus identificadores | Pasa |
| Con el guardado apagado: importar avisa y lo activa; si falla, sigue apagado | Pasa |
| Con el guardado apagado, lo hecho en la visita entra en la copia previa | Pasa |
| Activar el guardado con un error a mitad de camino no deja nada a medias | Pasa |
| Lo que no se puede leer se aparta tal cual, no se borra | Pasa |

## Seguridad y privacidad

| Prueba | Resultado |
| --- | --- |
| La política de seguridad autoriza exactamente el script de index.html | Pasa |
| El navegador bloquea código inyectado, eval y envíos a otros sitios | Pasa |
| Otro sitio no puede meter la página en un marco | Pasa |
| Un respaldo con código no ejecuta nada ni rompe las vistas | Pasa |
| Una ronda manipulada no deja la página pegada | Pasa |
| Un archivo gigante se rechaza sin leerlo | Pasa |
| Privacidad: se llega desde el pie y el sitio cumple lo que dice | Pasa |

## Datos, versiones y uso sin conexión

| Prueba | Resultado |
| --- | --- |
| El banco y la pauta de repaso son idénticos a la 8.2.2 | Pasa |
| Las 206 respuestas modelo puntúan igual que en la 8.2.2 y ninguna aparece como negada | Pasa |
| Negar los conceptos del modelo no suma puntaje, y una negación correcta no lo quita | Pasa |
| «Facultad» no cuenta como «poder-deber», pero sí donde el modelo dice facultad | Pasa |
| 20. Migrar conserva las claves antiguas, es idempotente y se puede revertir | Pasa |
| Datos dañados no rompen la página ni se propagan | Pasa |
| 21. De la 8.2.2 a la 2.0 y de vuelta: progreso intacto, sin conexión y sin mezclar versiones | Pasa |
| Una actualización 2.x espera el permiso del estudiante y no borra datos | Pasa |
| Volver a publicar la 8.2.2 reemplaza a la 2.0 al aceptar el aviso y conserva el progreso | Pasa |
| Funciona con doble clic, sin servidor | Pasa |
| De la 2.0.0 publicada a esta versión: el aviso actualiza y no cambia los datos | Pasa |

## Accesibilidad y pantallas

| Prueba | Resultado |
| --- | --- |
| Axe, claro: 34 estados | Pasa |
| Axe, oscuro: 34 estados | Pasa |
| Axe, celular claro: 34 estados | Pasa |
| Axe, celular oscuro: 34 estados | Pasa |
| Axe, alto contraste: 34 estados | Pasa |
| axe: primera visita y progreso sin datos | Pasa |
| Sin desborde horizontal a 320 × 640 | Pasa |
| Sin desborde horizontal a 360 × 740 | Pasa |
| Sin desborde horizontal a 375 × 667 | Pasa |
| Sin desborde horizontal a 390 × 844 | Pasa |
| Sin desborde horizontal a 430 × 932 | Pasa |
| Sin desborde horizontal a 768 × 1024 | Pasa |
| Sin desborde horizontal a 1024 × 768 | Pasa |
| Sin desborde horizontal a 1280 × 800 | Pasa |
| Sin desborde horizontal a 1440 × 900 | Pasa |
| Sin desborde horizontal a 1920 × 1080 | Pasa |
| Sin desborde horizontal a 740 × 360 | Pasa |
| Texto al máximo a 320 px y zoom del 200 % sin desborde | Pasa |
| Los controles táctiles miden al menos 44 px de alto | Pasa |
| Todas las flashcards caben sin cortarse a 320 px | Pasa |

No se probó en Safari, Firefox ni teléfonos reales.
