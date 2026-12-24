/* Grado Chile · Privacidad y condiciones · CC BY-NC 4.0
   Describe lo que el sitio hace de verdad. Si cambia lo que se guarda o se envía, hay que cambiar este texto y su fecha. */
(() => {
  'use strict';
  const GC = window.GC, { h } = GC;
  const FECHA = '24 de diciembre de 2026', TEXTO = '1.0';
  const RESPONSABLE = 'Jose', CONTACTO = '444josesito@gmail.com';
  GC.vistas.privacidad = {
    titulo: 'Privacidad y condiciones',
    dibujar(host) {
      GC.poner(host, h`<div class="ancho pagina estrecha legal">
<h1>Privacidad y condiciones</h1>
<p class="entrada">Grado Chile no te pide datos, no tiene cuentas y no recibe lo que escribes. Tu progreso queda en tu navegador.</p>
<p class="menor">Versión ${TEXTO}, del ${FECHA}.</p>
<section class="bloque"><h2>Qué se guarda y dónde</h2>
<ul>
<li><b>Tu progreso:</b> marcas, porcentajes, fechas de repaso, favoritas, plan, historial y preferencias. Queda en este navegador hasta que lo borres.</li>
<li><b>Tus respuestas escritas:</b> quedan como borrador en esta pestaña y se eliminan al cerrarla.</li>
<li><b>Tus grabaciones:</b> son opcionales, usan el micrófono solo si lo permites y desaparecen al cerrar o recargar la página. No se guardan ni se envían.</li>
<li><b>Los respaldos:</b> son archivos que descargas tú. Quien tenga el archivo puede ver tu avance.</li>
</ul>
<p>Si compartes el computador, otra persona que use el mismo navegador puede ver tu progreso.</p></section>
<section class="bloque"><h2>Qué no hacemos</h2>
<p>No usamos publicidad, analítica, rastreadores ni cookies propias. No vendemos ni compartimos datos, porque no los recibimos.</p></section>
<section class="bloque"><h2>Qué recibe el servidor</h2>
<p>El sitio está alojado en Vercel, una empresa de Estados Unidos. Como cualquier servidor web, recibe datos técnicos al entregarte la página, entre ellos tu dirección IP y el tipo de navegador. Los trata según su <a href="https://vercel.com/legal/privacy-notice">aviso de privacidad</a>. No los usamos para identificarte.</p>
<p>Si dictas con el teclado de tu dispositivo o abres un enlace externo, se aplican las condiciones de ese servicio.</p></section>
<section class="bloque"><h2>Cómo controlas tus datos</h2>
<p>En <a href="#preferencias/progreso">Preferencias</a> puedes descargar tu progreso, borrarlo o apagar el guardado. No podemos verlo, corregirlo ni recuperarlo por ti, porque no tenemos copia.</p></section>
<section class="bloque"><h2>Condiciones de uso</h2>
<ul>
<li>Es material de estudio gratuito. No es asesoría jurídica ni reemplaza la bibliografía, el cedulario de tu facultad o la ley vigente.</li>
<li>Puede tener errores o quedar desactualizado. El porcentaje de coincidencia no es una nota ni anticipa tu resultado.</li>
<li>No está afiliado a ninguna universidad.</li>
<li>Se ofrece tal como está, sin garantía de que funcione siempre. Descarga un respaldo si tu progreso te importa.</li>
<li>Puedes compartirlo y adaptarlo con la licencia <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.es" rel="license">CC BY-NC 4.0</a>: citando a Grado Chile y sin fines comerciales.</li>
<li>No intentes interrumpir el sitio, sobrecargarlo ni hacer pasar una copia modificada por la original.</li>
</ul></section>
<section class="bloque"><h2>Cambios</h2>
<p>Si algún día hay cuentas o se envía algún dato, este texto cambiará antes y te pediremos permiso cuando corresponda.</p></section>
<section class="bloque"><h2>Responsable y contacto</h2>
<p>El responsable de Grado Chile es ${RESPONSABLE}. Para dudas de privacidad o para avisar de un error, escribe a <a href="mailto:${CONTACTO}">${CONTACTO}</a>.</p></section></div>`);
    }
  };
})();
