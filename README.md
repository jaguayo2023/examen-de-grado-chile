# Grado Chile

Sitio gratuito para preparar el examen de grado de Derecho en Chile. Trae cédulas de **Derecho Procesal, Civil y Constitucional**, con 206 preguntas en tres niveles: básico, medio y difícil. Cada pregunta tiene una pista, una respuesta modelo y la norma que la respalda.

Hecho por José Aguayo, de estudiante a estudiante.

## Qué hace

- **Practicar por cédula:** una pregunta base y repreguntas que suben de nivel, como ante la comisión.
- **Ronda mixta:** preguntas de varios temas mezcladas. Las que no sabías salen primero.
- **En corto:** cada respuesta parte con la idea clave en una frase, para repasar rápido.
- **Cercanía:** compara tu respuesta con la modelo y te dice el porcentaje, los conceptos que te faltaron y si citaste el artículo.
- **Progreso:** se guarda solo en tu navegador y solo si lo activas.

## Abrirlo en tu computador

Descarga la carpeta y abre `index.html` con doble clic. No necesitas instalar nada.

## Publicarlo en GitHub Pages

1. Crea un repositorio en GitHub y sube el contenido de esta carpeta.
2. Entra a **Settings → Pages**.
3. En *Source* elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.
4. Espera unos minutos. La página queda en `https://<tu-usuario>.github.io/<repositorio>/`.

## Estructura

```
index.html        estructura de la página
css/estilos.css   diseño: paleta crema, azul tinta y dorado; botones tipo vidrio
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
