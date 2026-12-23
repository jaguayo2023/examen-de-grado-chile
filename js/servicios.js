/* Grado Chile · Servicios externos opcionales · CC BY-NC 4.0
   Punto único de entrada para funciones que necesitan algo fuera del navegador. El sitio publicado no
   configura ninguno: sin proveedor, la interfaz no los muestra. Contratos en docs/SERVICIOS.md.
   Hoy existe un solo proveedor: Claude, y solo cuando la página se abre dentro de Claude. */
(() => {
  'use strict';
  const GC = window.GC;
  const activos = {};
  GC.servicios = {
    // tipo: 'retroalimentacion' | 'dictado' | 'sincronizacion' | 'interrogador'
    registrar(tipo, proveedor) { activos[tipo] = proveedor; GC.emitir('servicio', tipo); },
    quitar(tipo) { delete activos[tipo]; GC.emitir('servicio', tipo); },
    obtener: tipo => activos[tipo] || null
  };
  if (typeof window.claude?.use !== 'function') return;

  window.claude.use('sample').then(s => {
    if (!s) return;
    GC.servicios.registrar('retroalimentacion', {
      nombre: 'Claude',
      aviso: 'Envía tu respuesta a Claude y usa tu cuenta. La primera vez te pedirá permiso.',
      async pedir(o, respuesta, signal) {
        const r = await s.json(`Eres integrante de una comisión de examen de grado de Derecho en Chile. Revisa la respuesta oral (transcrita) de un estudiante. Usa solo legislación chilena vigente; si la respuesta modelo o la del estudiante contradicen la ley vigente, dilo en "errores". Sé exigente pero justo, en español de Chile, sin halagos vacíos. No pongas nota.

Pregunta: ${o.q.q}
Nivel: ${GC.nivel[o.q.n]}
Respuesta modelo: ${o.q.a}
Normas de referencia: ${o.q.art}

Respuesta del estudiante:
"""${respuesta.slice(0, 6000)}"""

Responde solo con un objeto JSON con esta forma:
{"bien": [hasta 3 frases breves], "falta": [hasta 4 frases breves con conceptos o requisitos omitidos], "errores": [hasta 3 frases breves; vacío si no hay], "consejo": "2 o 3 oraciones concretas para mejorar la respuesta", "mejorada": "versión breve, de no más de 120 palabras, de cómo debería responderlo ante la comisión"}`, { signal });
        if (!r || typeof r !== 'object') throw { code: 'invalid_json' };
        return r;
      },
      explicar: c => c === 'rate_limited' ? 'Alcanzaste el límite de uso de Claude por ahora. Intenta más tarde.' : c === 'session_expired' ? 'Tu sesión de Claude expiró: vuelve a iniciar sesión.' : 'No se pudo obtener la revisión de Claude. Intenta de nuevo.',
      definitivo: c => ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)
    });
  }).catch(() => {});

  window.claude.use('dictation').then(d => {
    if (!d) return;
    let campo = null, base = '', oyendo = false;
    const unir = (a, b) => a && b ? a.trimEnd() + ' ' + b.trimStart() : (a || '') + (b || '');
    const escribir = t => { if (!campo?.isConnected) return; campo.value = t; campo.dispatchEvent(new Event('input', { bubbles: true })); };
    d.onPartial(({ text }) => escribir(unir(base, text)));
    d.onFinal(({ text }) => { base = unir(base, text); escribir(base); });
    d.onState(({ state }) => { oyendo = state === 'listening'; document.querySelectorAll('[data-a=dictar]').forEach(b => { b.setAttribute('aria-pressed', String(oyendo)); b.querySelector('span').textContent = oyendo ? 'Detener dictado' : 'Dictar'; }); });
    GC.servicios.registrar('dictado', { alternar(t) {
      if (oyendo) { d.stop().catch(() => {}); return; }
      campo = t; base = t.value;
      d.start().catch(e => { if (String(e?.code || e).includes('not_granted')) GC.servicios.quitar('dictado'); });
    } });
  }).catch(() => {});
})();
