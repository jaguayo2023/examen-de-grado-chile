# Accesibilidad

Referencia: WCAG 2.2, nivel AA. Revisado el 23 de diciembre de 2026 en Chromium, versión 2.0.1. **No es una certificación:** Axe detecta solo una parte de los problemas.

## Verificado con pruebas automáticas

- **Axe sin fallas** en 33 estados, incluidos diálogos, respuestas abiertas, errores y avisos. Cada uno en cinco modos: claro, oscuro, celular claro, celular oscuro y alto contraste.
- **Foco:** cada vista lleva el foco a su título o pregunta. La regresión «Progreso → Responder una pregunta → Tab» tiene su propia prueba.
- **Teclado:** una cédula completa sin ratón. Los diálogos retienen el foco y lo devuelven al cerrar.
- **Ancho:** sin desborde horizontal de 320 a 1920 px, en horizontal de celular y con el texto al 140 % en 320 px.
- **Controles:** 44 px de alto como mínimo en celular.
- **Movimiento reducido:** ninguna animación.
- **Atajos:** se pueden apagar y no actúan al escribir.

## Verificado a mano

- Dos rondas de capturas en escritorio y celular, claro y oscuro.
- Los resultados no dependen solo del color. En la barra de avance, «A medias» y «No la sabía» se confundían con daltonismo (ΔE 5,1), así que se agregó una trama.
- Revisión del código con las pautas de interfaz web de Vercel: solo apareció una regla CSS sin uso, ya eliminada.

## Problemas encontrados y corregidos

| Problema | Solución |
| --- | --- |
| Al girar una ficha, el foco no llegaba a la respuesta | El dorso se hace visible desde el inicio del giro |
| Un título se salía de la pantalla con texto al máximo a 320 px | Los títulos cortan la palabra si no cabe |
| Regiones con el mismo nombre en la revisión del simulacro | La respuesta modelo dejó de ser una región |

## Pendiente

- Probar con lectores de pantalla reales: NVDA, VoiceOver y TalkBack.
- Probar en Safari, Firefox y teléfonos reales, incluido el teclado en pantalla.
- Probar con estudiantes que usen tecnologías de asistencia.
