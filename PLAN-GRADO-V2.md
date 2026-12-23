# Plan de Grado Chile 2.0

Rama: `feature/grado-chile-v2`. Base: versión 8.2.2, commit `03c0ae2`, idéntica al sitio publicado el 23-12-2026.
La carpeta `grado chile etapa 3/` no se toca: es el respaldo de la versión vigente.

## Auditoría inicial

| Tema | Hallazgo |
| --- | --- |
| Tecnología | HTML, CSS y JavaScript sin dependencias ni compilación. También abre con doble clic (`file://`). |
| Banco | `js/datos.js`: 206 preguntas, 30 cédulas, 10 temas, 3 materias. El id de cada pregunta es `cédula-posición`. |
| Progreso | `localStorage`: `grado-chile-v1` (marcas, cercanía, cajas, fechas y ajustes), `-flashcards-v1`, `-actividad-v1`, `-ronda-v1`, `-sesion-v1`, `-bloques-v1`, `-bloques-ajustes-v1`, `-tema`, `-sin-guardar`. Borradores y bloque en curso, en `sessionStorage`. |
| Repetición espaciada | `js/repaso.js`: tramos de 1, 3, 7, 14, 30, 60 y 90 días. Función pura, reutilizable sin cambios. |
| Interfaz | `app.js` dibuja todo y seis módulos lo corrigen observando el DOM y repitiendo los mismos clics. Es la causa de los problemas de foco y lo que impide crecer. |
| Foco | Reproducido: cada cambio de vista deja el foco en `body` y el siguiente Tab cae en el pie. |
| Service worker | Red primero con espera de 3,5 s. Con red lenta puede mezclar un `index.html` nuevo con un `app.js` viejo. |
| Pruebas | El repositorio no traía ninguna. |

## Decisiones

1. **Misma tecnología, capa de interfaz nueva.** Se conservan sin cambios `datos.js` y `repaso.js`, y el cálculo de cercanía se extrae tal cual a `cercania.js`. La interfaz se reescribe en módulos por vista con un solo enrutador, un solo almacén y un solo manejo del foco. Justificación: Biblioteca, simulacro y plan no caben sobre módulos que se corrigen entre sí.
2. **Scripts clásicos y no módulos ES**, para que siga abriendo con doble clic.
3. **Las claves antiguas siguen siendo la fuente de verdad.** Lo nuevo va en claves nuevas. Así se puede volver a la 8.2.2 sin perder el progreso.
4. **Nombres de archivo nuevos** para que el service worker anterior nunca mezcle versiones.
5. **Una pregunta por pantalla** en la práctica, con dirección propia.
6. **Sin reconocimiento de voz del navegador:** en Chrome envía el audio a terceros. En su lugar, grabación local opcional que nunca sale del dispositivo.
7. **Subtemas:** el banco no los trae. Cada cédula cumple ese papel; no se inventan.
8. **El dorado no se usa como texto sobre claro**; en su lugar, bronce `#7a581c`.

## Dirección visual

- **Color:** azul noche `#101C2C`, blanco cálido `#FAF9F6`, champagne `#D6B779`, más una tapa por materia: `#22406A`, `#345C4E` y `#6B4D22`.
- **Letra:** Old Standard para títulos y preguntas; Libre Franklin para leer y usar.
- **Idea central:** la tapa del código. Lo que se estudia es siempre un volumen con el color de su materia. Todo lo demás se mantiene callado.
- **Biblioteca:** un índice de código, con puntos guía y números alineados, en vez de una grilla de tarjetas.
- **Composición:** texto a la izquierda, una columna de lectura de 60 a 75 caracteres y márgenes amplios.

## Etapas

| Etapa | Contenido | Estado |
| --- | --- | --- |
| 1 | Auditoría, respaldo y sistema de diseño | Listo |
| 2 | Accesibilidad, navegación y responsive | Listo |
| 3 | Portada adaptativa y escritorio | Listo |
| 4 | Biblioteca y favoritos | Listo |
| 5 | Práctica y concentración | Listo |
| 6 | Flashcards y cierre | Listo |
| 7 | Progreso, recomendaciones y plan | Listo |
| 8 | Ante la comisión | Listo |
| 9 | Respaldos y continuidad | Listo |
| 10 | Rendimiento, PWA, revisión visual y pruebas | Listo |
| 11 | Integraciones avanzadas | Listo como arquitectura y documentación, sin servicios conectados |

## Criterios de aceptación

- `js/datos.js` y `js/repaso.js` son idénticos byte a byte a la 8.2.2.
- Un progreso de la 8.2.2 se ve completo en la 2.0, y al volver a la 8.2.2 sigue ahí.
- Desde Progreso, activar la acción principal y pulsar Tab lleva al contenido, nunca al pie.
- Axe sin fallas en todas las vistas y estados, en claro y oscuro.
- Sin desborde horizontal entre 320 y 1920 px.
- La aplicación completa funciona sin conexión después de la primera carga.

## Cierre

Implementado y probado el 23-12-2026. Resultados en `docs/PRUEBAS.md`, `docs/ACCESIBILIDAD.md` y `docs/RENDIMIENTO.md`. Comparativas en `docs/capturas/`.

La auditoría externa y su corrección, la 2.0.1, están en `docs/AUDITORIA-2.0.1.md`.

Pendiente, porque requiere una decisión o equipos que no están disponibles:

- Publicar en producción, solo con autorización expresa.
- Probar en Safari, Firefox, teléfonos y lectores de pantalla reales.
- Sincronización entre dispositivos e IA: necesitan servidor, consentimiento y presupuesto (`docs/SERVICIOS.md`).
