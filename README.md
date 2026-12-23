# Grado Chile

Sitio gratuito para preparar el examen de grado de Derecho en Chile. Trae cédulas de **Derecho Procesal, Civil y Constitucional**, con 206 preguntas en tres niveles: básico, medio y difícil. Cada pregunta tiene una pista, una respuesta modelo y la norma que la respalda.

**Sitio:** https://grado-chile.vercel.app

Hecho por José Aguayo, de estudiante a estudiante.

## Versión 8 · Bloques de estudio y guardado activado

- **Temporizador:** bloques de 15, 25 o 50 minutos con descansos, desde el encabezado o la portada. Sirve para responder cédulas, leerlas o repasar flashcards, y al terminar resume lo trabajado. Está en `js/bloques.js`.
- **Leer la cédula:** muestra las preguntas con su respuesta modelo y sus normas, sin cambiar el banco.
- **Guardado:** viene activado y queda solo en el navegador. Si el estudiante lo apaga, la elección se respeta en `grado-chile-sin-guardar`.
- **Borrar progreso:** se puede deshacer mientras el aviso siga abierto.

## Versión 7 · Guardado, deshacer y filtros

- **Guardado:** se ofrece en la barra de Practicar, al marcar una pregunta y al terminar una cédula o ronda.
- **Deshacer:** la última valoración de una flashcard se puede revertir con el botón o la tecla Z.
- **Filtro activo:** Practicar muestra qué materias o niveles están filtrados y permite quitar el filtro.
- **Búsqueda:** dice cuántas cédulas coinciden, las abre desde ahí en pantallas angostas y permite borrar la búsqueda.
- **Borradores:** lo escrito se recupera si la página se recarga. Se borra al cerrar la pestaña.

## Versión 6 · Marca y emblemas

- **Monograma GC:** está dibujado en `index.html` (encabezado y sello). Los íconos están en `favicon.*` y `gc/app/`.
- **Emblemas por materia:** viven en `css/tapas.css` como máscaras y toman la tinta de cada tema.
- **Escenas:** `gc/estados/` tiene la de inicio (Ajustar) y la de cierre (al terminar una ronda), en versión clara y oscura.

## Versión 5 · Identidad

- **Color por materia:** azul para Procesal, verde eucalipto para Civil y bronce para Constitucional. Se cambia en las tres variables `--tapa` de `css/tapas.css`.
- **Letra:** Old Standard en títulos y preguntas, Libre Franklin en textos y controles.
- **Nivel:** se marca con uno a tres puntos, sin color, para no confundirlo con las valoraciones de las flashcards.

## Versión 4 · Diseño, movimiento y rendimiento

- **Movimiento:** las duraciones, curvas y animaciones están en `css/movimiento.css`. `js/movimiento.js` maneja las transiciones entre vistas y anima solo lo que aparece. Todo respeta `prefers-reduced-motion` y nada bloquea la acción siguiente.
- **Flashcards:** cada valoración tiene su propia salida y color. En pantallas táctiles, con la respuesta a la vista, desliza a la derecha para «Bien» o a la izquierda para «Otra vez». Los botones y las teclas siguen disponibles.
- **Continuar:** con el guardado activo, la ronda del día se retoma al recargar y la portada ofrece la última cédula abierta.
- **Ajustar:** atajos para elegir todas las materias o una sola.
- **Carga:** la ilustración está en `img/` (AVIF y WebP, con fondo transparente) y las fuentes en `fonts/`. El sitio no pide nada a otros servidores.

Si cambias el dominio, actualiza `https://grado-chile.vercel.app` en `index.html`, `robots.txt` y `sitemap.xml`.

## Etapa 3 · Repaso rápido

Abre **Flashcards** en la portada o en Practicar. La ronda comienza con 5 tarjetas. Puedes cambiar a Preguntas y volver a la misma ronda mientras la página siga abierta y mantengas los filtros.

- **Ajustar** filtra materias, temas y niveles para ambas modalidades. Los modos por cédula y ronda mixta solo afectan a Preguntas.
- **Configurar** en Flashcards acota la materia y permite comenzar una ronda de 5, 10 o 20 tarjetas. Si hay menos disponibles, se usan las que haya.
- **Pendientes y luego nuevas** trae primero las tarjetas con fecha de hoy o anterior. **Solo pendientes** excluye el material nuevo. **Libre** permite incluir tarjetas programadas para más adelante.
- **Ver contexto** permite leer las preguntas anteriores de una cédula cuando una repregunta necesita antecedentes. No muestra las respuestas.
- Toca la tarjeta o pulsa espacio para girarla. El reverso muestra la idea clave, las normas y la opción de leer la respuesta completa. Selecciona una valoración o pulsa una tecla del 1 al 4.

| Tecla | Valoración | Cuándo vuelve |
| --- | --- | --- |
| 1 | Otra vez | Tras otras dos tarjetas o al final si quedan menos. Si vuelves a fallar, queda pendiente para otra ronda de hoy. |
| 2 | Me costó | Mañana. |
| 3 | Bien | Se empieza con 3 días y luego se avanza un tramo. |
| 4 | Fácil | Se empieza con 7 días y luego se avanza dos tramos. |

La escala es de 1, 3, 7, 14, 30, 60 y 90 días del calendario local. Adelantar una tarjeta en modo libre no retrasa su fecha pendiente. Esta pauta es una decisión de diseño y puede ajustarse en `js/repaso.js`.

**Para continuar otro día, mantén activo el guardado.** El planificador conserva en este navegador los identificadores de las tarjetas, la última valoración, las fechas y el tramo. No hay cuenta ni sincronización. La ronda en curso se restaura al recargar durante el mismo día. Cambiar de dominio, navegador o dispositivo crea un espacio de almacenamiento distinto. Borrar el progreso borra también el calendario y el plan de flashcards.

En **Mi progreso**, el calendario cuenta una vez cada pregunta por día y modalidad. El porcentaje de cercanía y el dominio por materia se calculan únicamente con las preguntas de examen.

## Qué hace

- **Practicar por cédula:** una pregunta base y repreguntas que suben de nivel, como ante la comisión.
- **Ronda mixta:** preguntas de varios temas mezcladas. Las que no sabías salen primero.
- **En corto:** cada respuesta parte con la idea clave en una frase, para repasar rápido.
- **Cercanía:** compara tu respuesta con la modelo y te dice el porcentaje, los conceptos que te faltaron y si citaste el artículo.
- **Progreso:** se guarda solo en tu navegador y puedes apagarlo.

## Abrirlo en tu computador

Descarga la carpeta y abre `index.html` con doble clic. No necesitas instalar nada.

## Entrega para Claude y Vercel

Es un proyecto estático. Descomprime y conserva la estructura de carpetas, con `index.html` en la raíz. Se puede servir directamente por HTTPS sin instalar dependencias ni ejecutar un proceso de compilación. La aplicación usa rutas relativas y navegación por hash. Para instalarla o dejarla disponible sin conexión, abre el sitio publicado con internet y comprueba el aviso en Ajustar.

Para retocar las animaciones, empieza por las variables de `css/movimiento.css`. El giro usa `.fc-turn.flipped`, la tarjeta que sale usa `.fc-ghost` y las valoraciones usan `.fc-ratings`. Respeta `prefers-reduced-motion`, la navegación por teclado, el modo oscuro y los controles táctiles. Las caras inactivas quedan fuera de la interacción mediante `inert`. Prueba el anverso, el reverso, la respuesta larga y el resumen de la ronda en un ancho de 320 px.

Mantén los identificadores, atributos de datos y clases que consume la lógica. Conserva el banco, los criterios de evaluación, la autoría, las fuentes y la licencia. Si añades recursos locales, inclúyelos en `sw.js` y cambia la versión de la caché. El evento `grado:flashcard` comunica cada valoración al calendario. Cada tarjeta se identifica por el id de la cédula y la posición original de la pregunta, así que reordenarlas requiere migrar el historial.

## Publicarlo en GitHub Pages

1. Crea un repositorio en GitHub y sube el contenido de esta carpeta.
2. Entra a **Settings → Pages**.
3. En *Source* elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.
4. Espera unos minutos. La página queda en `https://<tu-usuario>.github.io/<repositorio>/`.

## Estructura

```
index.html        estructura de la página
css/estilos.css   estilos compartidos y fuentes
css/flashcards.css  diseño de las tarjetas
css/movimiento.css  duraciones, curvas y animaciones
img/ y fonts/     ilustración, imagen para compartir y fuentes (licencia OFL)
js/repaso.js      cálculo de fechas, selección de tarjetas y reintentos
js/flashcards.js  interfaz, teclado, progreso y almacenamiento de tarjetas
js/movimiento.js  transiciones, revelado y foco del teclado
js/bloques.js                   temporizador y lectura de cédulas
js/apoyo.js                     guardado, filtro, búsqueda y borradores
css/tapas.css y js/tapas.js     color de cada materia, forma de los controles y accesos de la portada
js/sesion.js      última cédula y atajos de Ajustar
js/mejoras.js     tema, concentración, gráficos, actividad e instalación
sw.js             caché para uso sin conexión
manifest.webmanifest, favicon.* y gc/   instalación, íconos y escenas
vercel.json y .vercelignore     caché y archivos que no se publican
robots.txt y sitemap.xml        buscadores
js/datos.js       banco de preguntas (materias, temas y cédulas)
js/app.js         lógica: navegación, práctica, cálculo de cercanía y progreso
```

## Agregar o corregir preguntas

Todas las preguntas están en `js/datos.js`. El formato se explica al inicio del archivo. Cada pregunta lleva:

- `n`: el nivel;
- `q`: la pregunta;
- `r`: la idea clave en una frase ("En corto");
- `a`: la respuesta modelo;
- `art`: las normas;
- `h`: la pista;
- `k`: los conceptos clave con que se calcula la cercanía.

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
