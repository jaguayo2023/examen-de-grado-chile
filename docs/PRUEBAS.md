# Resultados de las pruebas

Generado con `pruebas/informe.cjs` el 23 de diciembre de 2026. Playwright con Chromium en Windows. **202 pasan y 0 fallan.**

Los números corresponden a las 25 pruebas pedidas para la versión 2.0. Las que ejercitan una vista fallan también si hay errores de consola o archivos que no existen.

## Funciones

| Prueba | Resultado |
| --- | --- |
| 1. Primera visita: portada sin datos ficticios | Pasa |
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

## Datos, versiones y uso sin conexión

| Prueba | Resultado |
| --- | --- |
| El banco y la pauta de repaso son idénticos a la 8.2.2 | Pasa |
| La coincidencia de conceptos da los mismos resultados que la 8.2.2 | Pasa |
| 20. Migrar conserva las claves antiguas, es idempotente y se puede revertir | Pasa |
| Datos dañados no rompen la página ni se propagan | Pasa |
| 21. De la 8.2.2 a la 2.0 y de vuelta: progreso intacto, sin conexión y sin mezclar versiones | Pasa |
| Una actualización 2.x espera el permiso del estudiante y no borra datos | Pasa |
| Volver a publicar la 8.2.2 reemplaza a la 2.0 al aceptar el aviso y conserva el progreso | Pasa |
| Funciona con doble clic, sin servidor | Pasa |

## Accesibilidad y pantallas

| Prueba | Resultado |
| --- | --- |
| Axe, claro: 29 estados | Pasa |
| Axe, oscuro: 29 estados | Pasa |
| Axe, celular claro: 29 estados | Pasa |
| Axe, celular oscuro: 29 estados | Pasa |
| Axe, alto contraste: 29 estados | Pasa |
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
