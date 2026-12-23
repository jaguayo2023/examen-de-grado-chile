/* Grado Chile · Flashcards · José Aguayo · CC BY-NC 4.0
   Vista adicional de Practicar. No modifica las respuestas ni las notas del examen. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {day,split,queue,schedule,review}=window.GradoRepaso;
  const {animar,desplegar,quieto}=window.GradoMovimiento;
  const key='grado-chile-flashcards-v1';
  const roundKey='grado-chile-ronda-v1';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  const saved=read('grado-chile-v1');
  let remember=!!saved?.on;
  let storageError=false;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const level={B:'Básico',M:'Medio',D:'Difícil'};
  const byId=new Map();
  const subjects=Object.fromEntries(window.MATERIAS.map(m=>[m.id,m.name]));
  const cards=window.CEDULAS.flatMap(c=>{
    const area=window.AREAS.find(a=>a.id===c.area);
    return c.qs.map((q,i)=>({id:c.id+'-'+i,area:c.area,m:area.m,topic:c.t,previous:c.qs.slice(0,i).map(item=>item.q),q}));
  });
  for(const c of cards) byId.set(c.id,c);
  const records={};
  const old=remember ? read(key) : null;
  const isDay=s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s));
  for(const {id} of cards) {
    const r=old?.[id];
    if(r && isDay(r.due) && isDay(r.last) && Number.isInteger(r.step) && r.step>=-1 && r.step<=6 &&
       [0,1,2,3].includes(r.rating)) records[id]=r;
  }
  function persist(remove=false) {
    try {
      if (remove) localStorage.removeItem(key);
      else if (remember) {
        if(!read('grado-chile-v1')?.on) throw new Error('Sin permiso para guardar');
        localStorage.setItem(key,JSON.stringify(records));
      }
      storageError=false;
    } catch { storageError=true; }
  }
  const icons={
    flip:'M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5m5 5a9 9 0 0 1-15 6l-3-3m0 5v-5h5',
    arrow:'M4 12h16m-6-6 6 6-6 6',
    lamp:'M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9Zm.5 3h5m-4 2h3',
    cards:'M5 16 2 6l14-4 1 3M7 8h14v13H7zM11 12h6m-6 4h4',
    tick:'M5 12l5 5 9-10',
    clock:'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
  };
  const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const formatter=new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short'});
  const dateText=s=>formatter.format(new Date(s+'T12:00:00'));
  const plural=(n,one,many)=>n+' '+(n===1?one:many);
  const qty=n=>plural(n,'tarjeta','tarjetas');
  const pending=n=>plural(n,'pendiente','pendientes');
  const host=$('fc-session');
  const dialog=$('fc-dialog');
  const prefs={size:5,subject:'all',order:'auto'};
  let round, flipped=false, flash=false, message='', filterStamp='', lastDay=day(), atras=null;
  function selection() {
    // Ajustar puede no haberse abierto aún. Se usa la selección guardada solo en ese caso.
    if (!$('mats').children.length) {
      const cfg=saved?.on && saved.cfg;
      return cards.filter(c=>!cfg || (cfg.mats[c.m] && cfg.areas[c.area] && cfg.lv[c.q.n]));
    }
    const areas=new Set([...$('mats').querySelectorAll('[data-area][aria-pressed=true]')].map(b=>b.dataset.area));
    const levels=new Set([...$('lvls').querySelectorAll('[data-lv][aria-pressed=true]')].map(b=>b.dataset.lv));
    return cards.filter(c=>$('mat-'+c.m).checked && areas.has(c.area) && levels.has(c.q.n));
  }
  function pool(subject=prefs.subject) {
    return selection().filter(c=>subject==='all'||c.m===subject);
  }
  function newRound() {
    const list=queue(pool(),records,prefs.order,prefs.size);
    round={queue:list, total:list.length, seen:new Map(), done:0, marks:[]};
    filterStamp=selection().map(c=>c.id).join();
    lastDay=day();
    message='';
    atras=null;
    keepRound();
    render();
  }
  // La ronda en curso se conserva solo por hoy y solo si el guardado está activo.
  function keepRound() {
    try {
      if(!remember || !round?.queue.length || !round.seen.size) { localStorage.removeItem(roundKey); return; }
      if(!read('grado-chile-v1')?.on) return;
      localStorage.setItem(roundKey,JSON.stringify({day:lastDay, queue:round.queue.map(c=>c.id), total:round.total,
        done:round.done, marks:round.marks, seen:[...round.seen], prefs, stamp:filterStamp}));
    } catch { storageError=true; }
  }
  function restoreRound() {
    const r=remember && read(roundKey);
    if(!r || r.day!==day() || !Array.isArray(r.queue) || !Array.isArray(r.seen) || !Array.isArray(r.marks)) return;
    const list=r.queue.map(id=>byId.get(id));
    const valid=v=>[0,1,2,3].includes(v);
    if(!list.length || !list.every(Boolean) || !r.marks.every(valid) || !r.seen.every(s=>Array.isArray(s) && byId.has(s[0]) && valid(s[1])) ||
       r.done!==r.marks.length || r.total!==r.done+list.length || r.stamp!==selection().map(c=>c.id).join()) return;
    if([5,10,20].includes(r.prefs?.size)) prefs.size=r.prefs.size;
    if(['auto','due','free'].includes(r.prefs?.order)) prefs.order=r.prefs.order;
    if(r.prefs?.subject in subjects) prefs.subject=r.prefs.subject;
    round={queue:list, total:r.total, seen:new Map(r.seen), done:r.done, marks:r.marks};
    filterStamp=r.stamp;
  }
  function setMode(on, restart=false) {
    if (document.body.classList.contains('focused')) $('focus-mode').click();
    flash=on;
    $('v-practica').classList.toggle('using-fc',on);
    $('pr').hidden=on;
    $('fc-view').hidden=!on;
    $('fc-tab').setAttribute('aria-pressed',String(on));
    $('fc-normal').setAttribute('aria-pressed',String(!on));
    if (!$('v-practica').hidden) {
      $('focus-mode').hidden=on || !$('pr').querySelector('.q');
      if(on) {
        const chosen=selection();
        if (!pool().length) prefs.subject='all';
        if(restart || !round || filterStamp!==chosen.map(c=>c.id).join() || lastDay!==day()) newRound();
        else if(!host.children.length) render();
        else reminder();
      }
    }
  }
  function openFlash(dueOnly=false) {
    if (dueOnly) {prefs.subject='all'; prefs.order='due'; round=null;}
    else if (split(selection(),records).due.length && (prefs.subject!=='all' || prefs.order==='free') && !round?.seen.size) {prefs.subject='all'; prefs.order='auto'; round=null;}
    else if (round && !round.queue.length) {prefs.order='auto';round=null;}
    setMode(true);
    if(location.hash!=='#practica') location.hash='practica';
    else window.scrollTo(0,0);
  }
  function reminder() {
    $('fc-status').textContent=storageError?'No se pudo actualizar el guardado local. Comprueba los permisos de almacenamiento.':'';
    $('fc-reminder').innerHTML=remember && !storageError
      ? icon('tick')+'Calendario guardado en este navegador.'
      : 'El repaso dura solo esta sesión. <button type="button" class="link" data-fc="save">Activar guardado</button>';
  }
  function overview() {
    const all=split(cards,records);
    const due=split(selection(),records).due.length;
    const resume=round?.queue.length && round.seen.size && filterStamp===selection().map(c=>c.id).join() && lastDay===day();
    $('fc-home-label').textContent=resume?'Continuar ronda · '+round.done+' de '+round.total:due?pending(due)+' para hoy':'Repaso rápido';
    for(const badge of document.querySelectorAll('[data-pend]')) {
      badge.hidden=!due;
      badge.innerHTML='<span aria-hidden="true">'+(due>99?'99+':due)+'</span><span class="sr-only">, '+pending(due)+' de repaso</span>';
    }
    const done=cards.filter(c=>records[c.id]?.last===day()).length;
    const next=all.later.length ? 'Próxima fecha · '+dateText(records[all.later[0].id].due) : 'Los intervalos se ajustan a tus respuestas.';
    const filtered=all.due.length-due;
    $('fc-report').innerHTML=`
      <div><h2>${icon('cards')}Flashcards</h2>
      <p>${qty(done)} hoy · ${pending(all.due.length)} · ${all.unseen.length} nuevas</p>
      <p class="fine">${next}${filtered ? ' · '+filtered+' fuera de tus <a href="#ajustes">ajustes</a>' : ''}</p></div>
      <button class="btn" type="button" data-fc="${due?'due':'quick'}">${due?'Repasar pendientes':'Repaso rápido'} ${icon('arrow')}</button>`;
  }
  const buttons=['Otra vez','Me costó','Bien','Fácil'];
  function interval(rec) {
    if(rec.due===day()) return 'Hoy';
    if(rec.due===day(new Date(),1)) return 'Mañana';
    return dateText(rec.due);
  }
  function ratings(c) {
    return buttons.map((label,i)=>{
      const when=i===0 ? (round.seen.has(c.id)?'Próxima ronda':'En esta ronda') : interval(schedule(records[c.id],i));
      return `<button type="button" data-rate="${i}" aria-keyshortcuts="${i+1}"><span>${label}</span><small>${when}</small></button>`;
    }).join('');
  }
  function render(recent=false) {
    flipped=false;
    reminder();
    const c=round.queue[0];
    if(!c) { summary(); return; }
    const retry=round.seen.has(c.id);
    const tag=retry?'Reintento':!records[c.id]?'Nueva':records[c.id].due<=day()?'Pendiente':'Libre';
    const pos=round.done;
    host.innerHTML=`
      <div class="fc-meter"><span>${pos}/${round.total} listas · ${tag}</span>
        <div aria-hidden="true">${Array.from({length:round.total},(_,i)=>'<i class="'+(i<pos?'done'+(i===pos-1&&recent?' recien':''):i===pos?'now':'')+'"'+(i<pos?' data-tone="'+round.marks[i]+'"':'')+'></i>').join('')}</div>
        <span>${prefs.order==='free'?'Libre':prefs.order==='due'?'Pendientes':'Para hoy'}</span>
      </div>
      <div class="fc-stack" data-m="${c.m}" data-rest="${Math.min(2,round.queue.length-1)}">
        <div class="fc-turn">
          <article class="fc-face fc-front">
            <div class="fc-meta"><span>${esc(subjects[c.m])}</span><span class="lv lv${c.q.n}">${level[c.q.n]}</span></div>
            <div class="fc-body">
              <div class="fc-topic">${esc(c.topic)}${c.previous.length ? ' <button type="button" data-fc="context" aria-haspopup="dialog">Ver contexto</button>' : ''}</div>
              <h2 tabindex="-1" id="fc-question">${esc(c.q.q)}</h2>
              <p class="fc-hint" hidden>${esc(c.q.h)}</p>
            </div>
            <div class="fc-bar">
              <button type="button" data-fc="hint" aria-expanded="false">${icon('lamp')}<span>Pista</span></button>
              <button type="button" class="btn" data-fc="flip" aria-keyshortcuts="Space">${icon('flip')}Ver respuesta</button>
            </div>
          </article>
          <article class="fc-face fc-back" inert aria-hidden="true">
            <div class="fc-meta"><span>En corto</span><button type="button" data-fc="flip">${icon('flip')}Pregunta</button></div>
            <div class="fc-body"><h2 tabindex="-1" id="fc-answer">${esc(c.q.r)}</h2><p class="fc-law">${esc(c.q.art)}</p></div>
            <button type="button" class="fc-more" data-fc="more" aria-expanded="false" aria-controls="fc-long">Ver respuesta completa</button>
          </article>
        </div>
      </div>
      <div id="fc-long" role="region" aria-label="Respuesta completa" hidden><strong>${esc(c.q.q)}</strong><p>${esc(c.q.a)}</p></div>
      <div class="fc-controls" hidden>
        <p>¿Cuánto recordaste? <span class="fc-keys">Puedes elegir con las teclas 1 a 4.</span><span class="fc-touch">O desliza: izquierda, otra vez; derecha, bien.</span></p><div class="fc-ratings">${ratings(c)}</div>
      </div>
      <p class="fc-instruction">Piensa tu respuesta y toca la tarjeta para girarla. <span class="fc-keys">También puedes usar la barra espaciadora.</span></p>
      <div class="fc-hecho"><div class="fc-feedback" role="status"></div><button type="button" class="link" data-fc="undo" aria-keyshortcuts="Z" hidden>Deshacer</button></div>`;
    host.querySelector('.fc-feedback').textContent=message;
    host.querySelector('[data-fc=undo]').hidden=!atras;
  }
  function flip() {
    if(!round?.queue.length) return;
    flipped=!flipped;
    const turn=host.querySelector('.fc-turn');
    const front=turn.querySelector('.fc-front'), back=turn.querySelector('.fc-back');
    turn.classList.toggle('flipped',flipped);
    turn.classList.add('gira');
    turn.addEventListener('transitionend',()=>turn.classList.remove('gira'),{once:true});
    // La tarjeta se separa del mazo a mitad del giro y vuelve a apoyarse.
    animar(host.querySelector('.fc-stack'),[{scale:1},{scale:.965,offset:.45},{scale:1}],{dur:'--t-giro',curva:'--e-gira'});
    const [visible,hidden]=flipped?[back,front]:[front,back];
    visible.removeAttribute('inert');
    visible.removeAttribute('aria-hidden');
    visible.querySelector('h2').focus({preventScroll:true});
    hidden.setAttribute('inert','');
    hidden.setAttribute('aria-hidden','true');
    host.querySelector('.fc-controls').hidden=!flipped;
    host.querySelector('.fc-instruction').hidden=flipped;
    host.querySelector('.fc-feedback').textContent='';
    host.querySelector('[data-fc=undo]').hidden=flipped||!atras;
    $('fc-long').getAnimations().forEach(a=>a.cancel());
    $('fc-long').hidden=true;
    host.querySelector('.fc-more').setAttribute('aria-expanded','false');
    host.querySelector('.fc-more').textContent='Ver respuesta completa';
    if(flipped) {
      host.querySelector('.fc-ratings').innerHTML=ratings(round.queue[0]);
      // La barra de valoración queda fija abajo: si tapa la tarjeta, se sube lo justo.
      const cover=host.querySelector('.fc-stack').getBoundingClientRect().bottom+10-host.querySelector('.fc-controls').getBoundingClientRect().top;
      const y = Math.min(cover,host.getBoundingClientRect().top-12);
      if (y>0) window.scrollBy({top:y,behavior:motion()});
    }
  }
  function motion(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';}
  /* La tarjeta valorada sale como una copia sin interacción. La siguiente ya está lista debajo,
     así que se puede seguir de inmediato sin esperar la animación. */
  const salidas=[
    [{translate:'-34% 8px',rotate:'-4deg',zIndex:2,opacity:1,offset:.5},{translate:'0 30px',rotate:'0deg',scale:.9,zIndex:-1,opacity:0}],
    [{opacity:1,offset:.35},{translate:'0 84px',rotate:'1.4deg',scale:.97,opacity:0}],
    [{opacity:1,offset:.55},{translate:'72% 0',rotate:'6deg',opacity:0}],
    [{opacity:1,offset:.5},{translate:'44% -58%',rotate:'9deg',opacity:0}]
  ];
  function leave(i,dx) {
    if(quieto.matches) return null;
    const stack=host.querySelector('.fc-stack'), face=host.querySelector('.fc-back');
    const ghost=face.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
    ghost.setAttribute('inert','');
    ghost.setAttribute('aria-hidden','true');
    ghost.classList.add('fc-ghost');
    ghost.classList.remove('drag');
    ghost.dataset.tone=i;
    ghost.insertAdjacentHTML('beforeend','<span class="fc-stamp">'+buttons[i]+'</span>');
    Object.assign(ghost.style,{top:stack.offsetTop+'px',left:stack.offsetLeft+'px',width:stack.offsetWidth+'px',height:stack.offsetHeight+'px',translate:'',rotate:''});
    return ()=>{
      $('fc-view').querySelectorAll('.fc-ghost').forEach(e=>e.remove());
      $('fc-view').append(ghost);
      const a=animar(ghost,[{translate:dx+'px 0',rotate:dx/36+'deg',scale:1,opacity:1,zIndex:2},...salidas[i]],{dur:'--t-ui',curva:i?'--e-sale':'--e-gira',fill:'forwards'});
      a.onfinish=a.oncancel=()=>ghost.remove();
      animar(host.querySelector('.fc-stack, .fc-finish'),[{translate:'0 12px',scale:.965},{translate:'0 0',scale:1}]);
    };
  }
  // Vuelve a la tarjeta anterior por el reverso, como si no se hubiera valorado.
  function undo() {
    if(!atras||!round) return;
    const {id,record,nueva,queue,seen,done,marks}=atras;
    atras=null;
    Object.assign(round,{queue,seen,done,marks});
    if(record) records[id]=record; else delete records[id];
    persist();
    keepRound();
    if(nueva) document.dispatchEvent(new CustomEvent('grado:flashcard',{detail:{id,deshacer:true}}));
    message='';
    $('fc-view').querySelectorAll('.fc-ghost').forEach(e=>e.remove());
    overview();
    render();
    flip();
    host.querySelector('.fc-feedback').textContent='Valoración deshecha. Elige de nuevo.';
  }
  function rate(i,dx=0) {
    if(!flipped || !round.queue.length || ![0,1,2,3].includes(i)) return;
    const play=leave(i,dx);
    const count=round.done;
    const id=round.queue[0].id;
    atras={id, record:records[id], nueva:records[id]?.last!==day(), queue:round.queue.slice(), seen:new Map(round.seen), done:count, marks:round.marks.slice()};
    const c=review(round,i);
    records[c.id]=schedule(records[c.id],i);
    if(round.done>count) round.marks.push(i);
    persist();
    keepRound();
    document.dispatchEvent(new CustomEvent('grado:flashcard',{detail:{id:c.id}}));
    message=i===0 ? (round.done===count?'Volverá en esta ronda.':'Pendiente para otra ronda de hoy.') :
      'Tarjeta anterior · '+interval(records[c.id]);
    overview();
    render(round.done>count);
    play?.();
    host.querySelector('h2')?.focus({preventScroll:true});
    if(host.getBoundingClientRect().top<0) host.scrollIntoView({block:'start',behavior:motion()});
  }
  function summary() {
    const {due,unseen,later}=split(pool(),records);
    const completed=round.total>0;
    const grades=Array.from(round.seen.values());
    const next=later.length ? 'Próxima fecha de repaso · '+dateText(records[later[0].id].due) : '';
    const empty=!pool().length;
    host.innerHTML=`<div class="fc-finish">${completed?$('escena-fin').innerHTML:icon('clock')}
      <h2 tabindex="-1">${completed?'Ronda terminada':empty?'Sin tarjetas seleccionadas':'Estás al día'}</h2>
      <p>${completed?(round.total===1?'1 tarjeta repasada.':qty(round.total)+' repasadas.')+'<br>':''}${empty?'Elige una materia, un tema y un nivel en Ajustar.':pending(due.length)+' para hoy · '+unseen.length+' nuevas'}</p>
      ${completed?`<div class="fc-balance" aria-hidden="true">${round.marks.slice().sort((a,b)=>a-b).map((v,i)=>'<i data-tone="'+v+'" style="--i:'+Math.min(i,8)+'"></i>').join('')}</div><div class="fc-counts">${buttons.map((b,i)=>'<span><b>'+grades.filter(v=>v===i).length+'</b><em data-tone="'+i+'">'+b+'</em></span>').join('')}</div>`:''}
      <p class="fine">${next}</p>${completed&&!remember?'<p class="fc-guardar">Para que estas tarjetas vuelvan en su fecha, <button type="button" class="link" data-fc="save">guarda tu progreso en este navegador</button></p>':''}
      <div class="fc-end-actions">${empty?'<a href="#ajustes" class="btn">Ajustar mi estudio</a>':
        '<button type="button" class="btn" data-fc="another">'+(due.length?'Repasar pendientes':unseen.length?'Otra ronda':'Repaso libre')+'</button>'}
        <a class="ghost" href="#progreso">Mi progreso</a></div>${atras?'<button type="button" class="link" data-fc="undo" aria-keyshortcuts="Z">Deshacer la última valoración</button>':''}</div>`;
    host.querySelectorAll('.fc-finish > *').forEach((e,i)=>e.style.setProperty('--i',i));
  }
  function availability() {
    const list=pool($('fc-subject').value);
    const {due,unseen}=split(list,records);
    const mode=$('fc-order').value;
    const n=mode==='free'?list.length:due.length+(mode==='auto'?unseen.length:0);
    $('fc-available').textContent=pending(due.length)+' · '+unseen.length+' nuevas. '+
      (n?'Esta ronda tendrá '+qty(Math.min(n,Number($('fc-form').elements.size.value)))+'.':'No hay tarjetas para esta selección.');
    $('fc-submit').disabled=!n;
  }
  function configure() {
    const select=$('fc-subject');
    select.replaceChildren(new Option('Todas las seleccionadas','all'));
    for(const [id,name] of Object.entries(subjects)) if(pool(id).length) select.add(new Option(name,id));
    select.value=prefs.subject;
    $('fc-order').value=prefs.order;
    $('fc-form').elements.size.value=String(prefs.size);
    availability();
    dialog.showModal();
  }
  const context=$('fc-context');
  $('fc-context-close').onclick=()=>context.close();
  $('fc-settings').onclick=configure;
  $('fc-close').onclick=()=>dialog.close();
  $('fc-all-settings').onclick=()=>dialog.close();
  $('fc-form').onchange=availability;
  $('fc-form').onsubmit=e=>{
    e.preventDefault();
    prefs.subject=$('fc-subject').value;
    prefs.size=Number($('fc-form').elements.size.value);
    prefs.order=$('fc-order').value;
    dialog.close();
    newRound();
    $('fc-question')?.focus({preventScroll:true});
  };
  $('fc-start').onclick=()=>openFlash();
  $('fc-tab').onclick=()=>setMode(true);
  $('fc-normal').onclick=()=>setMode(false);
  $('fc-begin').onclick=()=>{prefs.subject='all';prefs.order='auto';round=null;openFlash();};
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) {
      if(e.target.closest('.fc-face') && !swiped && !window.getSelection()?.toString()) flip();
      return;
    }
    if(button.id==='start'||button.id==='begin'||button.dataset.try||button.dataset.weak||['redoall','redo'].includes(button.id)) setMode(false);
    if(button.hasAttribute('data-rate')) return rate(Number(button.dataset.rate));
    if(button.id==='enable'){remember=true;persist();keepRound();}
    if(button.id==='rst') {
      const question=$('pg').querySelector('.confirm span');
      if(question) question.textContent='¿Borrar las marcas, los porcentajes, la actividad y los repasos programados?';
    }
    if(button.id==='off-y'||button.id==='rst-y'){
      if(button.id==='off-y') remember=false;
      for(const id of Object.keys(records)) delete records[id];
      round=null;atras=null;persist(true);keepRound();host.replaceChildren();overview();
    }
    switch(button.dataset.fc){
      case 'quick': openFlash();break;
      case 'due': openFlash(true);break;
      case 'flip': flip();break;
      case 'undo': undo();break;
      case 'context': {
        context.querySelector('ol').replaceChildren(...round.queue[0].previous.map(text=>{
          const li=document.createElement('li');
          li.textContent=text;
          return li;
        }));
        context.showModal();
        break;
      }
      case 'hint': {
        const hint=host.querySelector('.fc-hint');
        const open=button.getAttribute('aria-expanded')!=='true';
        button.setAttribute('aria-expanded',String(open));
        button.querySelector('span').textContent=open?'Ocultar pista':'Pista';
        desplegar(hint,open);break;
      }
      case 'more': {
        const full=$('fc-long');
        const open=button.getAttribute('aria-expanded')!=='true';
        button.setAttribute('aria-expanded',String(open));
        button.textContent=open?'Ocultar respuesta completa':'Ver respuesta completa';
        desplegar(full,open);
        if(open) {
          // Deja la respuesta a la vista, con la barra de valoración siempre disponible abajo.
          const top=full.getBoundingClientRect().top;
          if(top>innerHeight*.5) window.scrollBy({top:top-innerHeight*.3,behavior:motion()});
        }
        break;
      }
      case 'another': {
        const p=split(pool(),records);
        prefs.order=p.due.length?'due':p.unseen.length?'auto':'free';
        newRound();break;
      }
      case 'save': {
        $('savep').checked=true;
        $('savep').dispatchEvent(new Event('change',{bubbles:true}));reminder();break;
      }
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='savep' && $('savep').checked){remember=true;persist();keepRound();}
  });
  document.addEventListener('keydown',e=>{
    if(flash && atras && !$('v-practica').hidden && !dialog.open && !context.open && !e.altKey && !e.repeat && e.key.toLowerCase()==='z' && !e.target.closest('input,select,textarea')) {
      e.preventDefault();undo();return;
    }
    if(!flash||$('v-practica').hidden||dialog.open||context.open||!round?.queue.length||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.code==='Space' && (!e.target.closest('a,button,input,select,textarea,summary')||e.target.closest('#fc-tab,[data-fc=flip]'))) {
      e.preventDefault();flip();
    } else if(flipped && /^[1-4]$/.test(e.key)) {
      e.preventDefault();rate(Number(e.key)-1);
    }
  });
  /* Deslizar para valorar. Solo con el dedo o lápiz y con la respuesta a la vista.
     Exige un gesto claramente horizontal, ignora los bordes de la pantalla (gesto «atrás»)
     y el texto seleccionado. Los botones y las teclas siguen disponibles. */
  let drag=null, swiped=false;
  const place=(face,dx)=>{
    // El reverso está girado: su eje horizontal va al revés que la pantalla.
    face.style.translate=-dx+'px 0';
    face.style.rotate=-dx/36+'deg';
  };
  host.addEventListener('pointerdown',e=>{
    const face=e.target.closest('.fc-back');
    if(e.pointerType==='mouse'||!e.isPrimary||!flipped||!face||e.target.closest('button,a')||e.clientX<24||e.clientX>innerWidth-24) return;
    drag={face,id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,on:false,dx:0};
  });
  host.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.on) {
      if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx) || window.getSelection()?.toString()) {drag=null;return;}
      if(Math.abs(dx)<16||Math.abs(dx)<Math.abs(dy)*1.8) return;
      drag.on=true;
      drag.face.setPointerCapture(e.pointerId);
      drag.face.classList.add('drag');
      drag.face.insertAdjacentHTML('beforeend','<span class="fc-stamp"></span>');
    }
    drag.dx=dx;
    const stamp=drag.face.querySelector('.fc-stamp'), side=dx>0?2:0;
    drag.face.dataset.tone=side;
    stamp.textContent=buttons[side];
    stamp.style.opacity=Math.min(1,Math.abs(dx)/reach());
    place(drag.face,dx);
  });
  const reach=()=>Math.min(120,host.offsetWidth*.3);
  function release(e,cancelled) {
    if(!drag||e.pointerId!==drag.id) return;
    const {face,on,dx,at}=drag;
    drag=null;
    if(!on) return;
    swiped=true;setTimeout(()=>{swiped=false;},60);
    face.querySelector('.fc-stamp').remove();
    const quick=Math.abs(dx)>56 && Math.abs(dx)/(e.timeStamp-at)>.6;
    if(!cancelled && (Math.abs(dx)>=reach()||quick)) {rate(dx>0?2:0,dx);return;}
    face.classList.remove('drag');
    delete face.dataset.tone;
    animar(face,[{translate:-dx+'px 0',rotate:-dx/36+'deg'},{translate:'0 0',rotate:'0deg'}]);
    face.style.translate=face.style.rotate='';
  }
  host.addEventListener('pointerup',e=>release(e,false));
  host.addEventListener('pointercancel',e=>release(e,true));
  // Otros módulos consultan qué preguntas están dentro de los ajustes actuales.
  window.GradoTarjetas={disponible:id=>selection().some(c=>c.id===id), cuantas:()=>selection().length};
  function syncSettings() {
    $('fc-begin').disabled=$('begin').disabled;
  }
  new MutationObserver(syncSettings).observe($('begin'),{attributes:true,attributeFilter:['disabled']});
  syncSettings();
  window.addEventListener('hashchange',()=>{
    if(dialog.open)dialog.close();
    if(context.open)context.close();
    if(!$('v-practica').hidden) setMode(flash);
    overview();
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){overview();if(flipped && host.querySelector('.fc-ratings') && round?.queue.length)host.querySelector('.fc-ratings').innerHTML=ratings(round.queue[0]);}
  });
  restoreRound();
  overview();
  if(location.hash==='#flashcards') openFlash();
})();
