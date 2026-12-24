# Grado Chile

Sitio gratuito para preparar el examen de grado de Derecho en Chile. Trae cédulas de **Derecho Procesal, Civil y Constitucional**, con 206 preguntas en tres niveles: básico, medio y difícil. Cada pregunta tiene una pista, una respuesta modelo y la norma que la respalda.

**Sitio:** https://grado-chile.vercel.app

Hecho por José Aguayo, de estudiante a estudiante.

## Qué hace

- **Inicio:** la portada en la primera visita y, después, un escritorio con lo último que estudiaste, lo pendiente y lo que conviene reforzar.
- **Biblioteca:** las 30 cédulas para leer, con búsqueda por palabra o artículo («1489», «art. 76 CPR») y filtros por materia, dificultad y avance.
- **Practicar:** una pregunta a la vez, para escribir, responder en voz alta o leer. Muestra la coincidencia de conceptos, la respuesta modelo y tu propia evaluación por separado.
- **Flashcards:** repaso con fechas que se ajustan a lo que recuerdas.
- **Ante la comisión:** un simulacro oral con pregunta base, repreguntas y tiempo. Las respuestas aparecen al final.
- **Progreso y plan:** cobertura, dominio, actividad y un plan hasta la fecha de tu examen.
- **Preferencias:** tamaño de letra, interlineado, tipografía, contraste, movimiento, lectura en voz alta y respaldos.

Funciona sin conexión y sin cuenta. El progreso queda solo en tu navegador. Los cambios de cada versión están en `CHANGELOG.md`.

## Repaso con flashcards

| Tecla | Valoración | Cuándo vuelve |
| --- | --- | --- |
| 1 | Otra vez | Tras otras dos fichas, o al final si quedan menos |
| 2 | Me costó | Mañana |
| 3 | Bien | Parte con 3 días y luego avanza un tramo |
| 4 | Fácil | Parte con 7 días y luego avanza dos tramos |

La escala es de 1, 3, 7, 14, 30, 60 y 90 días. Es una decisión de diseño y está en `js/repaso.js`. Espacio gira la ficha y Z deshace; los atajos se pueden apagar en Preferencias.

## Abrirlo en tu computador

Descarga la carpeta y abre `index.html` con doble clic. No necesitas instalar nada.

## Estructura

```
index.html            estructura, portada y datos para buscadores
css/sistema.css       colores, letra, medidas y tiempos
css/componentes.css   botones, campos, diálogos, menú
css/vistas.css        cada vista
js/datos.js           banco de preguntas
js/repaso.js          fechas de las flashcards
js/cercania.js        coincidencia de conceptos
js/nucleo.js          utilidades, foco, avisos y diálogos
js/almacen.js         guardado, migraciones y respaldos
js/estudio.js         búsqueda, dominio y recomendaciones
js/preferencias.js    tema, accesibilidad y respaldos
js/servicios.js       conexión opcional con servicios externos
js/vistas/            una vista por archivo
js/inicio-app.js      navegación, instalación y actualización
sw.js                 uso sin conexión
docs/ y pruebas/      documentación y pruebas; no se publican
```

- [Sistema de diseño](docs/SISTEMA-DE-DISENO.md)
- [Almacenamiento y migraciones](docs/ALMACENAMIENTO.md)
- [Servicios externos](docs/SERVICIOS.md)
- [Publicar](docs/DESPLIEGUE.md)
- [Seguridad](docs/SEGURIDAD.md)
- [Accesibilidad](docs/ACCESIBILIDAD.md), [rendimiento](docs/RENDIMIENTO.md) y [resultados de las pruebas](docs/PRUEBAS.md)
- [Auditoría y corrección 2.0.1](docs/AUDITORIA-2.0.1.md)

## Agregar o corregir preguntas

Todas las preguntas están en `js/datos.js`. El formato se explica al inicio del archivo. Cada pregunta lleva:

- `n`: el nivel;
- `q`: la pregunta;
- `r`: la idea clave en una frase ("En corto");
- `a`: la respuesta modelo;
- `art`: las normas;
- `h`: la pista;
- `k`: los conceptos clave con que se calcula la coincidencia.

Los conceptos de `k` tienen que aparecer en la respuesta modelo.

## Funciones que solo existen dentro de Claude

Cuando la página se abre como artefacto de Claude, aparecen dos funciones más:

- **Dictado** con el micrófono.
- **Revisión detallada** de tu respuesta hecha por Claude.

Fuera de Claude estas funciones se ocultan solas. Para dictar puedes usar el micrófono del teclado del celular o `Windows + H`.

## Licencia

[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.es). Puedes compartirlo y adaptarlo si das crédito a José Aguayo, pero no puedes usarlo con fines comerciales. El detalle está en el archivo `LICENSE`.

## Fuentes y aviso

Las normas se contrastaron con el texto vigente en [bcn.cl](https://www.bcn.cl/leychile): Código Civil, CPC, COT y la Constitución en su versión del 16-04-2026. También se usaron apuntes de cátedra y manuales.

Es material de estudio y no reemplaza la bibliografía ni el cedulario de tu facultad. Ante cualquier duda, verifica el texto vigente de la norma.
