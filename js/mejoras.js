/* Grado Chile · Tema, concentración, gráficos, actividad e instalación · José Aguayo · CC BY-NC 4.0
   Mejoras de interfaz independientes del banco y de la evaluación original. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const root = document.documentElement;
  const preferences = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const themeKey = 'grado-chile-tema';
  const historyKey = 'grado-chile-actividad-v1';
  let promptEvent, theme;
  try { theme = localStorage.getItem(themeKey); } catch {}
  function applyTheme() {
    const dark = theme ? theme === 'dark' : preferences.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    byId('theme')?.setAttribute('aria-pressed', String(dark));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#101923' : '#101c2c';
  }
  preferences.addEventListener?.('change', applyTheme);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    if (byId('install')) byId('install').hidden = false;
  });

  // Se usan fechas del dispositivo. El mediodía evita saltos de día con el horario de verano.
  function shifted(today, offset) {
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12);
  }
  function dayKey(date) {
    return [date.getFullYear(), date.getMonth()+1, date.getDate()]
      .map(n => String(n).padStart(2,'0')).join('-');
  }
  function streak(days, today) {
    let i = days[dayKey(today)]?.length ? 0 : -1;
    let total = 0;
    while (days[dayKey(shifted(today, i--))]?.length) total++;
    return total;
  }
  function restoreDays() {
    try {
      const saved = JSON.parse(localStorage.getItem('grado-chile-v1'));
      if (!saved?.on) return {};
      const entries = JSON.parse(localStorage.getItem(historyKey)) || {};
      return Object.fromEntries(Object.entries(entries).filter(([date,ids]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) && Array.isArray(ids) && ids.length));
    } catch { return {}; }
  }
  let days = restoreDays();
  function saveDays(remove = false) {
    const feedback = byId('storage-note');
    try {
      if (remove) localStorage.removeItem(historyKey);
      else if (JSON.parse(localStorage.getItem('grado-chile-v1'))?.on) {
        localStorage.setItem(historyKey, JSON.stringify(days));
      } else return;
      feedback.hidden = true;
    } catch {
      feedback.hidden = false;
      feedback.textContent = 'No se pudo actualizar el historial de actividad en este navegador.';
    }
  }
  function record(button) {
    const id = button.dataset.gq;
    const selected = document.getElementById('q-' + id)?.querySelector('[data-g][aria-pressed=true]');
    updateDay(id,selected);
  }
  function updateDay(id,selected) {
    const key = dayKey(new Date());
    const ids = new Set(days[key] || []);
    if (selected) ids.add(id);
    else ids.delete(id);
    if (ids.size) days[key] = Array.from(ids);
    else delete days[key];
    saveDays();
  }

  const move = (change, kind) => window.GradoMovimiento ? window.GradoMovimiento.transicion(change, kind) : change();

  function calendar(panel, today) {
    const n = streak(days, today);
    panel.innerHTML = '<h2>Actividad de estudio</h2>' +
      '<p class="summary"><strong>Racha de ' + n + (n === 1 ? ' día' : ' días') +
      '</strong> · ' + (days[dayKey(today)]?.length ? 'Ya practicaste hoy.' : 'Autoevalúate para sumar hoy.') + '</p>' +
      '<div class="activity"><div class="weekdays" aria-hidden="true">' +
      ['L','M','M','J','V','S','D'].map(d => '<span>'+d+'</span>').join('') +
      '</div><div class="months" aria-hidden="true"></div><div class="days" role="group" aria-label="Preguntas y flashcards por día"></div></div>' +
      '<div class="scale" aria-hidden="true">Menos <i></i><i data-count="1"></i><i data-count="2"></i><i data-count="3"></i><i data-count="4"></i> Más</div>' +
      '<p class="day-description" aria-live="polite"></p>';
    panel.insertAdjacentHTML('beforeend','<p class="fine">Cada día cuenta una vez por pregunta y modalidad, aunque repitas la tarjeta.</p>');
    const grid = panel.querySelector('.days');
    const description = panel.querySelector('.day-description');
    const formatter = new Intl.DateTimeFormat('es-CL', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
    const start = -7*15 - (today.getDay()+6)%7;
    const monthName = new Intl.DateTimeFormat('es-CL', { month:'short' });
    const months = panel.querySelector('.months');
    for (let week = 0; week < 16; week++) {
      // Cada mes se rotula sobre la primera semana que empieza en él.
      const monday = shifted(today, start + week*7), before = shifted(today, start + week*7 - 7);
      const label = document.createElement('span');
      if (monday.getMonth() !== before.getMonth()) label.textContent = monthName.format(monday).replace('.','');
      months.append(label);
    }
    for (let i = start; i <= 0; i++) {
      const date = shifted(today, i);
      const count = days[dayKey(date)]?.length || 0;
      const text = formatter.format(date) + ' · ' + count + (count === 1 ? ' repaso' : ' repasos');
      const button = document.createElement('button');
      button.type = 'button';
      button.title = text;
      button.dataset.count = count >= 10 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count;
      button.setAttribute('aria-label', text);
      button.setAttribute('aria-pressed', String(i === 0));
      button.tabIndex = i === 0 ? 0 : -1;
      if (i === 0) description.textContent = text;
      grid.append(button);
    }
    function choose(button) {
      if (!button || button.tagName !== 'BUTTON') return;
      const previous = grid.querySelector('[aria-pressed=true]');
      previous.setAttribute('aria-pressed','false');
      previous.tabIndex = -1;
      button.tabIndex = 0;
      button.setAttribute('aria-pressed','true');
      description.textContent = button.title;
    }
    grid.addEventListener('click', e => choose(e.target));
    grid.addEventListener('keydown', e => {
      const offset = {ArrowLeft:-7, ArrowRight:7, ArrowUp:-1, ArrowDown:1}[e.key];
      if (!offset) return;
      e.preventDefault();
      const next = grid.children[Array.from(grid.children).indexOf(e.target)+offset];
      if (next && next.offsetWidth) { choose(next); next.focus(); }
    });
  }

  // El avance usa las mismas marcas que la tabla por tema, incluso sin almacenamiento.
  function subjects(panel, pg) {
    const rows = Array.from(pg.querySelectorAll('.prow'));
    const totals = new Map(window.MATERIAS.map(m => [m.id,{id:m.id, name:m.name, n:0, marks:[0,0,0]}]));
    rows.forEach((row, i) => {
      const subject = totals.get(window.AREAS[i]?.m);
      if (!subject) return;
      const size = Number(row.querySelector('em').textContent.split('/')[1]);
      subject.n += size;
      row.querySelectorAll('.pb i').forEach((bar,j) => {
        subject.marks[j] += Math.round(size * parseFloat(bar.style.width) / 100);
      });
    });
    const kpis = pg.querySelectorAll('.kpis b');
    const count = Number(kpis[0].textContent);
    const known = Number(kpis[1].textContent);
    const mastery = count ? Math.round(known/count*100) + '%' : 'Sin datos';
    panel.innerHTML = '<h2>Examen por materia</h2><p class="summary"><strong>Dominio general · '+mastery+'</strong><br>Porcentaje de preguntas de examen que marcaste «La sabía».</p>';
    totals.forEach(({id,name,n,marks}) => {
      const group = document.createElement('div');
      group.className = 'subject';
      const label = document.createElement('p');
      const title = document.createElement('b');
      title.className = 'emblema'; title.dataset.m = id; title.textContent = name;
      label.append(title);
      const fraction = document.createElement('span');
      fraction.textContent = marks.reduce((a,b)=>a+b,0) + ' / ' + n;
      label.append(fraction);
      const bar = document.createElement('div');
      bar.className = 'pb';
      bar.setAttribute('role','img');
      bar.setAttribute('aria-label', marks[0]+(marks[0]===1?' dominada, ':' dominadas, ')+marks[1]+' a medias y '+marks[2]+' por aprender');
      for (const value of marks) {
        const part = document.createElement('i');
        part.style.width = (n ? value/n*100 : 0) + '%';
        bar.append(part);
      }
      group.append(label,bar);
      panel.append(group);
    });
    const legend = document.createElement('p');
    legend.className = 'fine';
    legend.textContent = 'Verde · La sabía　 Amarillo · A medias　 Rojo · No la sabía';
    panel.append(legend);
  }
  function reports() {
    const pg = byId('pg');
    const kpis = pg.querySelector('.kpis');
    if (!kpis || pg.querySelector('.reports')) return;
    kpis.querySelector('span').textContent = 'de ' + window.CEDULAS.reduce((n,c)=>n+c.qs.length,0) + ' preguntas de examen marcadas';
    const wrapper = document.createElement('div');
    wrapper.className = 'reports';
    const left = document.createElement('div'), right = document.createElement('div');
    left.className = right.className = 'report';
    subjects(left,pg);
    calendar(right,new Date());
    wrapper.append(left,right);
    kpis.after(wrapper);
    // Sin respuestas todavía: se explica qué aparecerá aquí en vez de mostrar solo ceros.
    const empty = kpis.querySelector('b').textContent === '0';
    pg.classList.toggle('sin-datos', empty);
    if (empty) {
      const first = document.createElement('div');
      first.className = 'primer-paso';
      first.innerHTML = '<h2>Tu avance parte con la primera pregunta</h2><p>Responde, compara con el modelo y marca cómo te fue. Aquí verás tu dominio por materia y qué te conviene repasar primero.</p><button type="button" class="btn"></button>';
      const button = first.querySelector('button');
      button.textContent = 'Responder una pregunta';
      button.addEventListener('click', () => byId('start').click());
      wrapper.before(first);
    }
  }

  // Los contadores corren una sola vez, cuando la franja entra en pantalla.
  let counted = false;
  function watchStats() {
    if (counted || reduced.matches || byId('v-inicio').hidden || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      if (!counted) { counted = true; animateStats(); }
    }, { threshold: .4 });
    observer.observe(byId('hstats'));
  }
  function animateStats() {
    for (const b of byId('hstats').querySelectorAll('b')) {
      const total = Number(b.textContent);
      if (total < 10 || !Number.isFinite(total)) continue;
      const animated = document.createElement('span');
      animated.setAttribute('aria-hidden','true');
      const value = document.createElement('span');
      value.className = 'sr-only';
      value.textContent = String(total);
      b.style.minWidth = b.offsetWidth + 'px';
      b.replaceChildren(value,animated);
      const start = performance.now();
      function tick(now) {
        if (!b.isConnected) return;
        const t = Math.min(1,Math.max(0,(now-start-180)/840));
        animated.textContent = String(Math.round(total*(1-(1-t)**3)));
        if (t < 1 && !reduced.matches) requestAnimationFrame(tick);
        else { b.textContent = String(total); b.style.minWidth = ''; }
      }
      requestAnimationFrame(tick);
    }
  }

  function focusMode(on) {
    const button = byId('focus-mode');
    document.body.classList.toggle('focused',on);
    button.setAttribute('aria-pressed',String(on));
    button.querySelector('span').textContent = on ? 'Salir de concentración' : 'Concentración';
  }
  function practice() {
    const pr = byId('pr');
    const enabled = !pr.hidden && !!pr.querySelector('.q') && !byId('v-practica').hidden;
    byId('focus-mode').hidden = !enabled;
    if (!enabled && document.body.classList.contains('focused')) focusMode(false);
    const search = byId('qsearch');
    if (search) search.placeholder = 'Buscar tema o artículo';
    for (const b of pr.querySelectorAll('.meter b')) {
      if (b.querySelector('svg')) continue;
      const value = parseInt(b.textContent,10);
      if (!Number.isFinite(value)) continue;
      const offset = 100-Math.max(0,Math.min(value,100));
      b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="20"/><circle cx="23" cy="23" r="20" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+offset+'"/></svg>');
    }
  }

  async function offline() {
    const info = byId('offline-info');
    const install = byId('install');
    const guide = byId('install-guide');
    if (location.protocol === 'file:') {
      info.textContent = 'Estás usando los archivos locales. Para instalar la aplicación, ábrela desde su dirección HTTPS con conexión a internet.';
      return;
    }
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      info.textContent = 'La instalación requiere HTTPS y un navegador compatible con el uso sin conexión.';
      return;
    }
    install.addEventListener('click', async () => {
      const event = promptEvent;
      if (!event) return;
      promptEvent = null;
      install.hidden = true;
      try { await event.prompt(); await event.userChoice; }
      catch { guide.hidden = false; guide.open = true; }
    });
    const installed = () => { guide.hidden = true; install.hidden = true; };
    window.addEventListener('appinstalled', installed);
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      if (!registration.active && registration.installing) {
        const worker = registration.installing;
        await new Promise((resolve,reject) => {
          function check() {
            if (worker.state === 'activated') resolve();
            if (worker.state === 'redundant') reject(new Error('Instalación interrumpida'));
          }
          worker.addEventListener('statechange',check);
          check();
        });
      }
      await navigator.serviceWorker.ready;
      info.textContent = 'Listo para estudiar sin conexión en este navegador. Vuelve a conectarte para recibir cambios del sitio.';
      guide.hidden = false;
      install.hidden = !promptEvent;
      if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) installed();
    } catch {
      info.textContent = 'No se pudo preparar la copia sin conexión. Vuelve a cargar con internet para intentarlo de nuevo.';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('grado:flashcard', e => updateDay('fc:'+e.detail.id, !e.detail.deshacer));
    applyTheme();
    byId('theme').addEventListener('click', event => {
      theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(themeKey,theme); } catch {}
      // El tema nuevo se abre desde el botón.
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      const x = left + width/2, y = top + height/2;
      root.style.setProperty('--luz-x', x + 'px');
      root.style.setProperty('--luz-y', y + 'px');
      root.style.setProperty('--luz-r', Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y)) + 'px');
      move(applyTheme, 'tema');
    });
    byId('focus-mode').addEventListener('click', () => {
      const on = !document.body.classList.contains('focused');
      move(() => { focusMode(on); window.scrollTo(0,0); }, 'foco');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('focused')) move(() => focusMode(false), 'foco');
    });
    document.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.gq) record(button);
      if (button.id === 'enable') saveDays();
      if (button.id === 'off-y' || button.id === 'rst-y') {
        days = {};
        saveDays(true);
      }
    });
    byId('savep').addEventListener('change', () => {
      if (byId('savep').checked) queueMicrotask(() => saveDays());
    });
    window.addEventListener('hashchange', () => {
      focusMode(false);
      practice();
    });
    new MutationObserver(reports).observe(byId('pg'),{childList:true});
    new MutationObserver(practice).observe(byId('pr'),{childList:true,subtree:true});
    new MutationObserver(watchStats).observe(byId('hstats'),{childList:true});
    reports(); practice(); watchStats();
    if (document.readyState === 'complete') offline();
    else window.addEventListener('load', offline, { once: true });
  });
})();
