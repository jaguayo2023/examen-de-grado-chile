# Sistema de diseño

Todo sale de variables en `css/sistema.css`. `css/componentes.css` tiene lo que se repite y `css/vistas.css`, lo propio de cada vista.

## Idea

La tapa del código: lo que se estudia es siempre un volumen con el color de su materia. Lo demás se mantiene callado, con papel, reglas finas y buena letra.

## Color

| Uso | Claro | Oscuro |
| --- | --- | --- |
| Fondo | `#faf9f6` | `#101923` |
| Texto | `#101c2c` | `#f4f0e6` |
| Texto secundario | `#4a5566` | `#bcc6cf` |
| Acción principal | `#101c2c` | `#e3c383` |
| Foco | `#2a6cab` | `#8cc0f2` |
| Procesal, Civil y Constitucional | `#22406a`, `#345c4e` y `#6b4d22` | Las mismas tapas, con emblema claro |

- El dorado `#d6b779` es adorno sobre fondo claro. Para texto se usa bronce, `#7a581c`.
- El color de materia identifica; nunca indica resultado. La tapa saturada se usa donde la materia es lo principal: biblioteca, lectura, práctica y fichas. En la portada va como filete, emblema y tinte leve.
- «La sabía», «A medias» y «No la sabía» llevan ícono o texto. En las barras, «A medias» tiene además una trama, porque su color y el de «No la sabía» se confunden con daltonismo.
- El calendario y las semanas usan una sola tinta, de clara a oscura.

## Letra

Old Standard para títulos y preguntas. Libre Franklin para leer y usar controles. El texto base mide 17 px, la lectura 18,5 px y nada baja de 15 px, salvo las etiquetas de los gráficos y del menú inferior. La columna de lectura llega a 41 rem.

## Medidas

Espacios de 4, 8, 12, 16, 24, 32, 48 y 72 px. Radio de 3 px. Controles de 46 px de alto, 44 como mínimo.

## Movimiento

150 ms al tocar, 220 ms al cambiar algo y 320 ms al girar una ficha. No hay animaciones permanentes. Con movimiento reducido, del sistema o de Preferencias, no se anima nada.

## Al agregar algo

1. Usa las variables; no escribas colores ni tiempos sueltos.
2. Una sola acción principal por vista.
3. Prueba a 320 px, en oscuro y con el texto al máximo.
4. Evita degradados, sombras marcadas, insignias y tarjetas dentro de tarjetas.
