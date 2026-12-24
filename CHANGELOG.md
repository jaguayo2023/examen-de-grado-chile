# Cambios

## 2.0.3 · 24 de diciembre de 2026

- Negar un concepto del modelo ya no suma puntaje. Aparece en «Negaste», para revisar si era la intención.
- «Facultad» ya no cuenta como «poder-deber»: el art. 76 de la Constitución habla de facultad, y el poder-deber es doctrina.
- Los temas de cada materia parten con mayúscula en la portada.
- Las respuestas modelo puntúan igual que antes. El cálculo sigue sin evaluar el razonamiento: hay negaciones que no reconoce.

## 2.0.2 · 24 de diciembre de 2026

- Página de privacidad y condiciones, enlazada desde el pie y Preferencias.
- Política de seguridad del navegador: bloquea código ajeno, envíos a otros sitios y que muestren la página dentro de otra.
- Los respaldos con listas desmedidas y los archivos gigantes se rechazan.
- El detalle está en `docs/SEGURIDAD.md`.

## 2.0.1 · 23 de diciembre de 2026

Corrige el guardado y los respaldos. El detalle está en `docs/AUDITORIA-2.0.1.md`.

**Corregido**

- Importar ya no puede dejar el progreso a medias: se aplica completo o queda como estaba, incluso si la página se cierra en medio.
- La copia previa incluye todo: cédulas favoritas, plan, historial, simulacros, rondas y ajustes. Solo se anuncia si se comprobó.
- Los archivos incompletos, dañados o de otra versión se rechazan con su motivo. Si solo sirve una parte, se muestra qué queda fuera.
- «Deshacer», borrar y activar el guardado comprueban el resultado antes de anunciarlo.
- Lo que no se alcanza a guardar se reintenta, y los datos ilegibles se apartan sin borrarlos.
- Los avisos ya no desaparecen al cerrar un diálogo.
- Restaurar la copia anterior a la 2.0 conserva el historial, las favoritas y el plan.

**Mejor**

- Tarjetas de materias más livianas en la portada.
- Índice de cédulas, flashcards y simulacro más ordenados en celular.

## 2.0.0 · 23 de diciembre de 2026

Rediseño completo de la interfaz. El banco de preguntas, la pauta de repaso y el progreso guardado no cambian.

**Nuevo**

- Biblioteca para leer las 30 cédulas, con búsqueda por palabra o artículo y filtros.
- Escritorio de inicio para quien vuelve: continuar, repasos de hoy y temas por reforzar.
- Práctica de una pregunta por pantalla, con modos Escribir, Oral y Leer. La grabación es opcional y nunca sale del dispositivo.
- Ante la comisión: simulacro oral con repreguntas, tiempo, pausa y revisión final.
- Plan de estudio hasta la fecha del examen, que avisa cuando el tiempo no alcanza.
- Favoritas de preguntas y cédulas.
- Respaldo descargable, con vista previa, combinación y copia automática antes de importar.
- Preferencias de lectura y accesibilidad.

**Mejor**

- Progreso separa cobertura, dominio y actividad, y explica por qué recomienda cada cosa.
- Flashcards con repaso de falladas y de favoritas.
- El modo concentración se recuerda y se cierra con Escape.
- Las actualizaciones avisan antes de aplicarse y nunca mezclan archivos de dos versiones.

**Corregido**

- Al cambiar de vista, el foco del teclado quedaba en la página y el siguiente Tab saltaba al pie. Ahora va al título o a la pregunta.
- Con conexión lenta podían mezclarse archivos de dos versiones.

**Cambia de lugar**

- «Ajustar» se divide: materias y niveles están en Practicar; tema, letra y guardado, en Preferencias. La dirección `#ajustes` sigue funcionando.
- La cercanía ahora se llama «Coincidencia de conceptos». El cálculo es el mismo.
- La ronda de flashcards parte con 10 fichas en vez de 5. Se puede cambiar.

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

