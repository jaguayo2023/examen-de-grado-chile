/* Grado Chile · lógica de la página
   Rutas por hash (#inicio, #ajustes, #practica, #progreso), práctica, evaluación de cercanía y progreso.
   La revisión con Claude y el dictado solo se activan cuando la página se abre dentro de Claude. */

{
const M=window.MATERIAS||[],A=window.AREAS||[],C=window.CEDULAS||[];
const LV={B:'Básico',M:'Medio',D:'Difícil'};
const KEY='grado-chile-v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const areaOf=id=>A.find(a=>a.id===id)||{id,name:id,m:''};
const matOf=id=>M.find(m=>m.id===id)||{id,name:id};

// Índice plano de preguntas
const Q={},QL=[];
C.forEach(c=>c.qs.forEach((q,i)=>{const id=c.id+'-'+i;const o={id,c,i,q,area:c.area,m:areaOf(c.area).m};Q[id]=o;QL.push(o);}));

// ---------- Estado ----------
let P={on:false,g:{},s:{},b:{},t:{}};
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);if(o&&o.on)P=Object.assign(P,o);}}catch(e){}
const save=()=>{if(!P.on)return;try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const cfg={mats:{pro:true,civ:true,con:true},areas:Object.fromEntries(A.map(a=>[a.id,true])),lv:{B:true,M:true,D:true},mode:'ced',n:10};
if(P.cfg){try{Object.assign(cfg,JSON.parse(JSON.stringify(P.cfg)))}catch(e){}}
const st={view:'inicio',cur:null,shown:{},ui:{},q:'',round:null,confirmOff:false,confirmReset:false};
const ui=id=>st.ui[id]||(st.ui[id]={ans:'',hint:false,open:false,ev:null,cl:null,note:''});

function selected(o){return cfg.mats[o.m]&&cfg.areas[o.area]&&cfg.lv[o.q.n];}
const pool=()=>QL.filter(selected);
function cedQs(c){return c.qs.map((q,i)=>Q[c.id+'-'+i]).filter(selected);}
function visibleCeds(){const t=st.q.trim().toLowerCase();return C.filter(c=>cedQs(c).length&&(!t||(c.t+' '+c.qs.map(q=>q.q+' '+q.a+' '+q.art).join(' ')).toLowerCase().includes(t)));}

// ---------- Evaluación por cercanía ----------
const SW=new Set('a al algo algun alguna alguno algunos algunas ante antes aquel aquella aquello aqui asi aun aunque cada como con contra cual cuales cualquier cualquiera cuando cuyo cuya de del desde donde dos el ella ellas ello ellos en entre era es esa ese eso esta este esto estas estos fue fuera ha han hasta hay la las le les lo los mas me mediante menos mi mientras mismo misma muy nada ni no nos o otra otro otras otros para pero poco por porque pues que quien quienes se sea sean segun ser si sido sin sino sobre solo son su sus tal tambien tan tanto te tiene tienen todo toda todos todas tras tu un una uno unos unas y ya art arts articulo articulos inc inciso numero  codigo cc cpc cot cpr cpp cp n ss etc decir puede pueden debe deben hace hacer dice  otra ejemplo ejemplos entre cuanto cuenta respecto mismo misma demas'.split(' '));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const words=s=>norm(s).match(/[a-zñ0-9]+/g)||[];
function stem(w){if(/^\d+$/.test(w))return w;if(w.length>4&&w.endsWith('s'))w=w.slice(0,-1);if(w.length>4&&/[aeo]$/.test(w))w=w.slice(0,-1);return w.slice(0,6);}
const toks=s=>words(s).filter(w=>!SW.has(w)).map(stem);
const KT={};
function keyTerms(o){
  if(KT[o.id])return KT[o.id];
  const acc={};(o.q.a+' '+o.q.q).match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g)?.forEach(w=>{const n=norm(w);if(!acc[n]||/[áéíóúñ]/i.test(w))acc[n]=w.toLowerCase();});
  const nice=t=>t.replace(/[a-zñ]+/g,w=>w.length>3&&acc[w]&&!/[A-Z]/.test(acc[w])?acc[w]:w);
  return KT[o.id]=(o.q.k||[]).map(c=>{const alts=c.split('|').map(x=>toks(x)).filter(x=>x.length);return {w:nice(c.split('|')[0]),alts};}).filter(t=>t.alts.length);
}
// Palabras que en estas materias valen lo mismo al comparar. Solo equivalencias seguras: no juntar aquí
// instituciones que la comisión distingue (nulidad y resolución, plazo y condición, posesión y tenencia).
const SIN=['facultad facultades funcion funciones poder potestad potestades atribucion','juez jueces tribunal tribunales magistrado juzgador','resolver resuelve resuelven juzgar juzga juzgamiento fallar falla decidir decide dirimir','conflicto controversia litigio disputa','negocio asunto materia','ejecutar ejecuta ejecucion','cumplir cumplimiento cumpla cumple','modificar modifique modifica cambiar cambie cambia','reposicion reponer repone reponga','apelar apelacion apela apele','caucion garantia','plazo termino','dominio propiedad','voluntad consentimiento consentir consiente consienten consientan','disipador prodigo','existir existencia existe','valido valida validez','capaz capaces capacidad','psiquica psicologica mental','retener retiene retencion quedarse quedar','probar prueba probarse acreditar','extinguir extingue extincion perder pierde perdida','disponer dispone','gozar goza goce','usar usa uso','beneficio beneficia beneficiar utilidad util sirve','gubernativas gubernamentales gobierno','civil civilmente','penal penalmente criminal','taxativas taxativo taxativamente','suspender suspende suspension','interrumpir interrumpe interrupcion','levantar levantan alzar alzan alzarse alzamiento','anular anula invalidar invalida','impugnar impugna recurrir recurre','nombrar nombra nombrados designar designa designados','herederos sucesores','particulares privados','notificar notifica notificacion','elegir elige elegidos eleccion','negacion negar niega niegan negando','tributo impuesto','translaticio traslaticio','reciproca reciprocamente mutua mutuamente','dinero plata','avecindado avecindamiento residir reside vivir viven viviendo','exigible exigir exige cobrar','contestes coinciden coincidentes concuerdan','tacha tachado tachar','irresistible resistir resiste inevitable','imprevisto imprevisible inesperado','incierto incertidumbre inseguro','ejercicio ejercer ejercerlo ejercido','investidura investido investidos','remover remocion removido destituir','amenaza amenazar','perturbacion perturbar perturba molestar','privacion privar priva','restituir restitucion restituye devolver devuelve devolucion','indemnizacion indemnizar indemniza resarcir reparar','dano perjuicio','inmuebles raices','bilateral bilaterales','gratuito gratis','urgente rapida rapido','desistimiento desistir desiste','prohibicion prohibir prohibe','entrega entregar entregue','vendedor vendio vende','comprador compro compra','promulgacion promulgar promulga','ratificar ratificacion ratifica confirmar','inscripcion inscribir inscribirse inscribe','transferir transfiere transferencia traspasar','simultaneamente simultaneo','responder responde responsabilidad responsable','renuncia renunciar','sufragio votar voto votan votacion','extranjero extranjera','secuestro secuestrar','prorroga prorrogar','imparcialidad imparcial','independencia independiente','incumplimiento incumplir incumple','prescribir prescribe prescripcion prescrita prescritas','allanamiento allanarse allana','rebeldia rebelde'];
const NUM={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintiun:21,veinticinco:25,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100};
const RAIZ={constituyentes:'cstyte',constituyente:'cstyte',interpretativas:'intptv',interpretativa:'intptv',interpretar:'intptv',juzgado:'juzgad',juzgados:'juzgad',juzgada:'juzgad',juzgadas:'juzgad'};
const stemEq=w=>{if(RAIZ[w])return RAIZ[w];let r=w;if(r.length>6)r=r.replace(/mente$/,'');if(r.length>5)r=r.replace(/(ar|er|ir)$/,'');r=r.replace(/^(.{4,})(?:[ai]cion(?:es)?|[ai]d[oa]s?)$/,'$1');return stem(r);};
// Palabras parecidas que significan otra cosa: conservan su propia raíz.
const APARTE=new Set('investigacion contestar contestacion contestada contesta control potestativa facultativa facultativo sentencia ejecutoriada devolutivo nombre transforma transformar fallido fallida material suspensiva suspensivo privado privada terminado terminada disposicion extrano queda quede participacion participar'.split(' '));
const CANON={};SIN.forEach((l,i)=>l.split(' ').forEach(w=>{CANON[stemEq(w)]='='+i;}));
// Palabras significativas en orden, con números en cifras y equivalencias aplicadas.
function eqToks(s){
  const t=norm(s).replace(/\bcortes? de apelaciones\b/g,'corteapelaciones').replace(/\b(la|corte) suprema\b/g,'corte suprema').replace(/\bun (?=(ano|mes|dia)\b)/g,'1 ').replace(/\bno (?:se |haber |haya |ha )?cumpl\w+/g,'incumplimiento').replace(/\b(?:no (?:hay|haya|existe|exista)|sin)(?: una?| ninguna?)? ley\b/g,'falta de ley').replace(/\bneg(?:arse|ar) a\b/g,'excusarse').replace(/\bhacer (que se )?(cumplir|cumplan?)\b/g,'ejecutar').replace(/\b(\d+)\s*\/\s*7\b/g,'$1 septimos').replace(/\b(\d+)\s*\/\s*5\b/g,'$1 quintos').replace(/\b(\d+)\s*\/\s*3\b/g,'$1 tercios').replace(/(\d)\.(?=\d{3}\b)/g,'$1')
    .replace(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y (uno?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g,(m,a,b)=>NUM[a]+(NUM[b]||1));
  return (t.match(/[a-zñ0-9]+/g)||[]).map(w=>NUM[w]?String(NUM[w]):w).filter(w=>!SW.has(w)).map(w=>{if(/^\d+$/.test(w))return w;const u=APARTE.has(w)?w:w.replace(/e?s$/,'');if(APARTE.has(u)||APARTE.has(w.replace(/s$/,'')))return '~'+u.slice(0,8);const r=stemEq(w);return CANON[r]||r;});
}
let IDF=null;
function peso(x){
  if(!IDF){IDF={};QL.forEach(o=>new Set(eqToks(o.q.a)).forEach(t=>{IDF[t]=(IDF[t]||0)+1;}));Object.keys(IDF).forEach(t=>{IDF[t]=Math.log(1+QL.length/IDF[t]);});}
  return IDF[x]||Math.log(1+QL.length);
}
const UNID=new Set(eqToks('años días meses'));
const suma=l=>l.reduce((a,x)=>a+peso(x),0);
// Cuánto de un concepto está en la respuesta (0 a 1). Los plazos y cifras no admiten parcial: o están o no.
function cubre(al,seq,have){
  const nu=al.filter(x=>/^\d+$/.test(x));
  if(nu.length){const n=al.length;return seq.some((x,i)=>x===al[0]&&(al.every(y=>seq.slice(i,i+n+1).includes(y))
      // «2 años para muebles y 5 para inmuebles»: la unidad se dijo antes y no se repite.
      ||(n===2&&UNID.has(al[1])&&seq.slice(Math.max(0,i-8),i).includes(al[1])&&!UNID.has(seq[i+1]))))?1:0;}
  const en=al.filter(x=>have.has(x));
  if(en.length===al.length){
    if(al.length===1)return 1;
    return seq.some((x,i)=>al.includes(x)&&al.every(y=>seq.slice(i,i+9).includes(y)))?1:.6;
  }
  const f=suma(en)/suma(al);return f>=.4?.6*f:0;
}
const KE={};
function eqTerms(o){
  if(KE[o.id])return KE[o.id];
  const pq=new Set(eqToks(o.q.q)),r=eqToks(o.q.r||''),rs=new Set(r);
  const t=keyTerms(o).map(k=>k.w),con=(o.q.k||[]).filter(c=>c.split('|').some(x=>toks(x).length)).map((c,i)=>{
    const alts=c.split('|').map(eqToks).filter(x=>x.length);
    // Pesa más lo que está en la idea clave.
    const enPreg=alts.some(al=>al.every(x=>pq.has(x)));
    const w=alts.some(al=>cubre(al,r,rs)===1)?1:.55;
    return {w:t[i],alts,p:w,enPreg};
  });
  return KE[o.id]={con,pq,mod:new Set(eqToks(o.q.a+' '+(o.q.r||'')).filter(x=>!pq.has(x)&&!/^\d+$/.test(x))),idea:[...rs].filter(x=>!pq.has(x)&&!/^\d+$/.test(x))};
}
function artNums(o){
  const s=o.q.art.replace(/Ley\s+[\d.]+/gi,'').replace(/N°\s*\d+/g,'').replace(/inc\.\s*\d+/g,'').replace(/letra\s+\w/g,'');
  return [...new Set(s.match(/\d+/g)||[])];
}
function evaluate(o,text){
  const seq=eqToks(text),have=new Set(seq),{con,pq,mod,idea}=eqTerms(o);
  // Nombrar lo que ya venía en la pregunta vale poco, salvo que se explique con contenido propio que esté en el modelo.
  const apoyo=.3+.7*Math.min(1,[...have].filter(x=>mod.has(x)).length/3);
  const kt=con.map(t=>({w:t.w,p:t.enPreg?t.p*apoyo:t.p,c:Math.max(0,...t.alts.map(al=>cubre(al,seq,have)))}));
  const hit=kt.filter(t=>t.c===1),miss=kt.filter(t=>t.c<1).sort((a,b)=>b.p-a.p);
  const an=artNums(o),nums=new Set(norm(text).match(/\d+/g)||[]);
  const aHit=an.filter(n=>nums.has(n)),aMiss=an.filter(n=>!nums.has(n));
  const tp=kt.reduce((a,t)=>a+t.p,0),tc=tp?kt.reduce((a,t)=>a+t.p*t.c,0)/tp:0;
  const ti=suma(idea),id=ti?Math.min(1,suma(idea.filter(x=>have.has(x)))/ti/.75):tc;
  // Vale el mejor de dos caminos: los conceptos de la pauta, o esos conceptos junto con la idea clave.
  const base=Math.max(tc,.5*tc+.5*id);
  const ac=an.length?Math.min(1,aHit.length/Math.min(an.length,3)):1;
  let sc=.88*base+.12*ac*Math.min(1,base/.3);
  // Repetir la pregunta no suma: se exige algo propio, medido contra la idea clave y no contra el modelo completo.
  const propias=[...have].filter(x=>!pq.has(x)).length,meta=Math.max(3,Math.min(8,idea.length*.6)),breve=propias<meta;
  if(breve)sc*=propias?.5+.5*propias/meta:0;
  const score=Math.round(Math.max(0,Math.min(1,sc))*100);
  const verdict=score>=75?'Respuesta sólida: cubre lo esencial de la respuesta modelo.':score>=50?'Vas bien, pero te faltan conceptos que la comisión espera oír.':score>=25?'Respuesta incompleta: tienes la idea, pero faltan elementos centrales.':'Lejos de la respuesta modelo: repasa el tema antes de seguir.';
  const tips=[];
  if(miss.length)tips.push('Incorpora estos conceptos: '+miss.slice(0,4).map(t=>t.w).join(', ')+'.');
  if(aMiss.length&&an.length)tips.push(aHit.length?'Completa las normas: te faltó citar '+o.q.art+'.':'Cierra citando la norma: '+o.q.art+'.');
  if(breve)tips.push('Tu respuesta es muy breve para lo que se pregunta: desarrolla definición, requisitos o efectos.');
  if(o.q.n!=='B'&&score<75)tips.push('En preguntas de nivel '+LV[o.q.n].toLowerCase()+', ordena: concepto, luego requisitos o efectos, y al final la norma.');
  return {score,hit:hit.map(t=>t.w),miss:miss.map(t=>t.w),arts:{hit:aHit,miss:aMiss},verdict,tips};
}
const scColor=s=>s>=75?'var(--ok)':s>=50?'var(--mid)':'var(--no)';

// ---------- Claude y dictado (opcionales) ----------
let SAMPLE=null,DICT=null,dictOn=false,dictQ=null,dictBase='',micDenied=false;
const join=(a,b)=>(a&&b?(a.replace(/\s+$/,'')+' '+b.replace(/^\s+/,'')):(a||'')+(b||''));
function setMicUI(){document.querySelectorAll('.mic').forEach(b=>{const on=dictOn&&b.dataset.mic===dictQ;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Detener dictado':'Dictar respuesta');b.title=on?'Detener dictado':'Dictar respuesta';});}
if(window.claude&&typeof window.claude.use==='function'){
  window.claude.use('sample').then(s=>{SAMPLE=s||null;if(SAMPLE)refreshQs();}).catch(()=>{});
  window.claude.use('dictation').then(d=>{
    DICT=d||null;if(!DICT)return;
    DICT.onPartial(({text})=>{const t=dictQ&&$('t-'+dictQ);if(!t)return;t.value=join(dictBase,text);ui(dictQ).ans=t.value;});
    DICT.onFinal(({text})=>{if(!dictQ)return;dictBase=join(dictBase,text);const t=$('t-'+dictQ);if(t)t.value=dictBase;ui(dictQ).ans=dictBase;});
    DICT.onState(({state})=>{dictOn=state==='listening';setMicUI();});
    refreshQs();
  }).catch(()=>{});
}
function refreshQs(){document.querySelectorAll('.q[data-q]').forEach(el=>redrawQ(el.dataset.q));}

const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

// ---------- Bloque de pregunta ----------
function qBlock(id,opts={}){
  const o=Q[id],u=ui(id),q=o.q,g=P.g[id];
  let h=`<div class="q${opts.rep?' rep':''}" id="q-${id}" data-q="${id}">`;
  h+=`<span class="lv lv${q.n}">${LV[q.n]}</span>${opts.meta?`<span class="qm">${esc(areaOf(o.area).name)} · ${esc(o.c.t)}</span>`:''}`;
  h+=`<h4>${esc(q.q)}</h4>`;
  if(u.hint)h+=`<p class="pista"><span>Pista</span>${esc(q.h)}</p>`;
  h+=`<label class="lab" for="t-${id}">Tu respuesta</label><div class="box"><textarea id="t-${id}" data-t="${id}" rows="4" placeholder="Responde como si estuvieras ante la comisión: concepto, requisitos o efectos, y la norma.">${esc(u.ans)}</textarea>`;
  if(DICT&&!micDenied)h+=`<button type="button" class="mic" data-mic="${id}" aria-pressed="${dictOn&&dictQ===id}" aria-label="Dictar respuesta" title="Dictar respuesta">${MIC}</button>`;
  h+='</div>';
  if(!DICT||micDenied)h+=`<p class="voz">¿Prefieres hablar? Usa el micrófono del teclado de tu celular, o el dictado del sistema (en Windows, tecla Windows + H).</p>`;
  if(u.note)h+=`<p class="note">${esc(u.note)}</p>`;
  h+='<div class="acts">';
  if(!u.hint)h+=`<button type="button" class="ghost" data-hint="${id}">Dame una pista</button>`;
  h+=`<button type="button" class="btn" data-eval="${id}">${u.ev?'Volver a evaluar':'Evaluar mi respuesta'}</button>`;
  if(!u.open)h+=`<button type="button" class="link" data-open="${id}">Ver la respuesta sin evaluar</button>`;
  h+='</div>';
  if(u.ev){
    const e=u.ev;
    h+=`<div class="ev" aria-live="polite"><div class="meter"><b style="color:${scColor(e.score)}">${e.score}%</b><span>de cercanía con la respuesta modelo</span></div><div class="mbar"><i style="width:${e.score}%;background:${scColor(e.score)}"></i></div><p class="verdict">${esc(e.verdict)}</p>`;
    if(e.hit.length)h+=`<h5>Conceptos que mencionaste</h5><div class="tags">${e.hit.map(w=>`<span class="tag ok">${esc(w)}</span>`).join('')}</div>`;
    if(e.miss.length)h+=`<h5>Conceptos que te faltaron</h5><div class="tags">${e.miss.map(w=>`<span class="tag no">${esc(w)}</span>`).join('')}</div>`;
    if(e.arts.hit.length||e.arts.miss.length)h+=`<h5>Artículos</h5><div class="tags">${e.arts.hit.map(n=>`<span class="tag ok">${esc(n)}</span>`).join('')}${e.arts.miss.map(n=>`<span class="tag no">${esc(n)}</span>`).join('')}</div>`;
    if(e.tips.length)h+=`<h5>Cómo mejorarla</h5><ul>${e.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
    h+=`<p class="fine" style="margin:12px 0 0">El porcentaje compara conceptos clave y artículos con la respuesta modelo; no juzga tu razonamiento ni tu forma de decirlo.</p>`;
    if(SAMPLE)h+=clBlock(id);
    h+='</div>';
  }
  if(u.open){
    h+=`<div class="ans">${q.r?`<p class="corto"><span>En corto</span>${esc(q.r)}</p>`:''}<h5>Respuesta completa</h5><p>${esc(q.a)}</p><dl><dt>Normas</dt><dd>${esc(q.art)}</dd></dl></div>`;
    h+=`<div class="grade" role="group" aria-label="Autoevaluación"><span>¿Cómo te fue?</span>${[[2,'La sabía'],[1,'A medias'],[0,'No la sabía']].map(([v,l])=>`<button type="button" data-g="${v}" data-gq="${id}" aria-pressed="${g===v}">${l}</button>`).join('')}</div>`;
  }
  return h+'</div>';
}
function clBlock(id){
  const c=ui(id).cl;
  let h='<div class="cl">';
  if(!c)h+=`<button type="button" class="ghost" data-claude="${id}">Pedir evaluación detallada a Claude</button><p class="fine" style="margin:6px 0 0">Usa tu cuenta de Claude; la primera vez te pedirá permiso.</p>`;
  else if(c.loading)h+=`<p>Claude está revisando tu respuesta…</p><button type="button" class="link" data-stopcl="${id}">Detener</button>`;
  else if(c.err)h+=`<p class="note">${esc(c.err)}</p>${c.retry?`<button type="button" class="ghost" data-claude="${id}">Intentar de nuevo</button>`:''}`;
  else if(c.r){
    const r=c.r,li=a=>Array.isArray(a)&&a.length?`<ul>${a.slice(0,5).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
    h+=`<h5>Evaluación de Claude</h5><p><span class="nota">${esc(r.nota??'')}</span> <span class="fine">nota estimada de 1,0 a 7,0${Number.isFinite(+r.puntaje)?' · '+esc(Math.round(+r.puntaje))+' de 100':''}</span></p>`;
    if(r.bien?.length)h+=`<h5>Lo que hiciste bien</h5>${li(r.bien)}`;
    if(r.falta?.length)h+=`<h5>Lo que faltó</h5>${li(r.falta)}`;
    if(r.errores?.length)h+=`<h5>Errores o imprecisiones</h5>${li(r.errores)}`;
    if(r.consejo)h+=`<h5>Cómo mejorar</h5><p>${esc(r.consejo)}</p>`;
    if(r.mejorada)h+=`<h5>Cómo podrías decirlo ante la comisión</h5><p>${esc(r.mejorada)}</p>`;
    h+=`<p class="fine">Evaluación generada por Claude: puede equivocarse. Contrástala con la respuesta modelo y con la ley vigente.</p>`;
  }
  return h+'</div>';
}
function redrawQ(id){
  const el=$('q-'+id);if(!el)return;
  const rep=el.classList.contains('rep'),meta=!!el.querySelector('.qm');
  const ta=$('t-'+id),focus=document.activeElement===ta,pos=ta?ta.selectionStart:0;
  el.outerHTML=qBlock(id,{rep,meta});
  if(focus){const t=$('t-'+id);t.focus();try{t.setSelectionRange(pos,pos)}catch(e){}}
}

async function askClaude(id){
  const o=Q[id],u=ui(id);if(!SAMPLE)return;
  const ctl=new AbortController();u.cl={loading:true,ctl};redrawQ(id);
  const prompt=`Eres integrante de una comisión de examen de grado de Derecho en Chile. Evalúa la respuesta oral (transcrita) de un estudiante. Usa solo legislación chilena vigente; si la respuesta modelo o la del estudiante contradicen la ley vigente, dilo en "errores". Sé exigente pero justo, en español de Chile, sin halagos vacíos.

Pregunta: ${o.q.q}
Nivel: ${LV[o.q.n]}
Respuesta modelo: ${o.q.a}
Normas de referencia: ${o.q.art}

Respuesta del estudiante:
"""${u.ans.slice(0,6000)}"""

Responde solo con un objeto JSON con esta forma:
{"puntaje": entero de 0 a 100, "nota": número de 1.0 a 7.0 con un decimal, "bien": [hasta 3 frases breves], "falta": [hasta 4 frases breves con conceptos o requisitos omitidos], "errores": [hasta 3 frases breves; vacío si no hay], "consejo": "2 o 3 oraciones concretas para mejorar la respuesta", "mejorada": "versión breve, de no más de 120 palabras, de cómo debería responderlo ante la comisión"}`;
  try{
    const r=await SAMPLE.json(prompt,{signal:ctl.signal});
    if(!r||typeof r!=='object')throw {code:'invalid_json'};
    u.cl={r};
  }catch(e){
    const code=e&&e.code;
    if(code==='cancelled')u.cl=null;
    else if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(code)){SAMPLE=null;u.cl=null;u.note='La evaluación con Claude no está disponible aquí. El porcentaje de cercanía sigue funcionando.';}
    else if(code==='rate_limited')u.cl={err:'Alcanzaste el límite de uso de Claude por ahora. Intenta más tarde.',retry:true};
    else if(code==='session_expired')u.cl={err:'Tu sesión de Claude expiró: vuelve a iniciar sesión.',retry:true};
    else u.cl={err:'No se pudo obtener la evaluación de Claude.',retry:true};
  }
  redrawQ(id);
}

// ---------- Vistas ----------
function setView(v){
  if(!['inicio','ajustes','practica','progreso'].includes(v))v='inicio';
  st.view=v;
  ['inicio','ajustes','practica','progreso'].forEach(x=>$('v-'+x).hidden=x!==v);
  document.querySelectorAll('.menu a').forEach(a=>a.setAttribute('aria-current',a.dataset.v===v?'page':'false'));
  if(v==='inicio')drawHome();if(v==='ajustes')drawCfg();if(v==='practica')drawPr();if(v==='progreso')drawPg();
}
function go(v){if(location.hash!=='#'+v)location.hash=v;else setView(v);window.scrollTo(0,0);}
window.addEventListener('hashchange',()=>{setView(location.hash.slice(1));window.scrollTo(0,0);});

// Portada
let demoId=null;
function drawHome(){
  const tot=QL.length;
  $('hstats').innerHTML=[[C.length,'cédulas'],[tot,'preguntas con respuesta modelo'],[M.length,'materias'],[3,'niveles de dificultad']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
  if(!demoId){const pick=QL.filter(o=>o.q.n==='B');demoId=pick[Math.floor(Math.random()*pick.length)].id;}
  const o=Q[demoId];
  $('demo').innerHTML=`<div class="meta">${esc(matOf(o.m).name)} · ${esc(o.c.t)}</div><h3>${esc(o.q.q)}</h3><div class="fake">Escribe o dicta tu respuesta…</div><p class="pista"><span>Pista</span>${esc(o.q.h)}</p><div class="demo-foot"><span class="lv lv${o.q.n}">${LV[o.q.n]}</span><button type="button" class="btn sm" data-try="${o.id}">Responder →</button></div>`;
  $('inc').innerHTML=M.map(m=>{const ar=A.filter(a=>a.m===m.id);return `<div><h3>${esc(m.name)}</h3><ul>${ar.map(a=>`<li>${esc(a.name)}<span>${QL.filter(o=>o.area===a.id).length} preguntas</span></li>`).join('')}</ul></div>`}).join('');
}

// Ajustes
function drawCfg(){
  $('mats').innerHTML=M.map(m=>{const ar=A.filter(a=>a.m===m.id);const n=QL.filter(o=>o.m===m.id).length;
    return `<div class="mat" data-on="${!!cfg.mats[m.id]}"><label class="big"><input type="checkbox" data-mat="${m.id}" id="mat-${m.id}" ${cfg.mats[m.id]?'checked':''}>${esc(m.name)}</label><div class="sub">${n} preguntas · ${esc(m.codes)}</div><div class="areas">${ar.map(a=>`<button type="button" class="chip" data-area="${a.id}" aria-pressed="${!!cfg.areas[a.id]}" ${cfg.mats[m.id]?'':'disabled'}>${esc(a.name)}</button>`).join('')}</div></div>`}).join('');
  $('lvls').innerHTML=['B','M','D'].map(l=>`<button type="button" class="chip" data-lv="${l}" aria-pressed="${!!cfg.lv[l]}">${LV[l]}</button>`).join('');
  $('mode-ced').checked=cfg.mode==='ced';$('mode-ronda').checked=cfg.mode==='ronda';$('rn').value=String(cfg.n);
  $('savep').checked=P.on;
  $('saveconf').innerHTML=st.confirmOff?`<div class="confirm"><span>¿Dejar de guardar y borrar lo guardado en este navegador?</span><button type="button" class="ghost" id="off-y">Sí, borrar</button><button type="button" class="link" id="off-n">Cancelar</button></div>`:'';
  const n=pool().length;
  $('selsum').innerHTML=n?`<b>${n}</b> preguntas seleccionadas`:'Elige al menos una materia, un tema y un nivel.';
  $('begin').disabled=!n;
}
function persistCfg(){if(P.on){P.cfg=JSON.parse(JSON.stringify(cfg));save();}}

// Práctica
function drawPr(){
  if(!pool().length){$('pr').innerHTML='<div class="empty">No hay preguntas con estos ajustes. <a href="#ajustes">Ajusta tu práctica</a>.</div>';return;}
  if(cfg.mode==='ronda')drawRound();else drawCed();
}
function toolbar(extra){return `<div class="tools">${extra||''}<button type="button" class="ghost" id="to-cfg">Cambiar ajustes</button><span class="fine">${P.on?'Guardando tu progreso en este navegador.':'Tu progreso no se está guardando.'}</span></div>`;}
function drawCed(){
  let v=visibleCeds();
  if(st.cur&&!v.some(c=>c.id===st.cur))st.cur=null;
  if(!st.cur&&v.length)st.cur=v[0].id;
  let h=`<h1 style="font-size:clamp(38px,5vw,60px);line-height:1;color:var(--lav)">Práctica por cédula</h1>`;
  h+=toolbar(`<input id="qsearch" type="search" placeholder="Buscar tema o artículo (ej. 1489, protección)" aria-label="Buscar cédula" value="${esc(st.q)}"><button type="button" class="btn" id="rand">Cédula al azar</button>`);
  h+='<div class="main"><nav class="ced-nav" id="cnav" aria-label="Cédulas"></nav><div><select id="pick" aria-label="Elegir cédula"></select><article class="ced" id="ced"></article></div></div>';
  $('pr').innerHTML=h;
  drawNav();drawCard();
}
function drawNav(){
  const v=visibleCeds();
  if(!v.length){$('cnav').innerHTML='<p class="fine">Ninguna cédula coincide con la búsqueda.</p>';$('pick').innerHTML='';return;}
  let h='',last='';
  v.forEach(c=>{const ar=areaOf(c.area);if(ar.id!==last){h+=`<h3>${esc(matOf(ar.m).name)} · ${esc(ar.name)}</h3>`;last=ar.id;}
    const qs=cedQs(c),p=Math.round(qs.filter(o=>P.g[o.id]===2).length/qs.length*100);
    h+=`<a href="#practica" data-c="${c.id}" aria-current="${st.cur===c.id}">${esc(c.t)}<small><i style="width:${p}%"></i></small></a>`;});
  $('cnav').innerHTML=h;
  $('pick').innerHTML=v.map(c=>`<option value="${c.id}"${st.cur===c.id?' selected':''}>${esc(areaOf(c.area).name)}: ${esc(c.t)}</option>`).join('');
}
function drawCard(){
  const c=C.find(x=>x.id===st.cur),box=$('ced');
  if(!c){box.innerHTML='<div class="empty">Elige una cédula de la lista o pulsa "Cédula al azar".</div>';return;}
  const qs=cedQs(c),ar=areaOf(c.area),shown=Math.min(qs.length,Math.max(1,st.shown[c.id]||1));
  let h=`<header><div class="area">${esc(matOf(ar.m).name)} · ${esc(ar.name)} · ${qs.length} preguntas</div><h2>${esc(c.t)}</h2></header>`;
  qs.slice(0,shown).forEach((o,i)=>h+=qBlock(o.id,{rep:i>0}));
  const left=qs.length-shown;
  h+='<div class="end">';
  if(left>0)h+=`<p>Quedan ${left} repreguntas. La siguiente es de nivel ${LV[qs[shown].q.n].toLowerCase()}.</p><button type="button" class="btn" data-next="${c.id}">Siguiente repregunta</button>`;
  else{const k=qs.filter(o=>P.g[o.id]===2).length;h+=`<p>Cédula completa: ${k} de ${qs.length} marcadas como "la sabía". Lo que marcaste "a medias" o "no la sabía" vuelve primero en la ronda mixta.</p><button type="button" class="ghost" data-restart="${c.id}">Repetir cédula</button><button type="button" class="btn" id="rand2">Otra cédula al azar</button>`;}
  box.innerHTML=h+'</div>';
}
function pickCed(id,scroll){st.cur=id;drawNav();drawCard();if(scroll)$('ced').scrollIntoView({block:'start'});}
function resetCed(c){st.shown[c.id]=1;c.qs.forEach((q,i)=>delete st.ui[c.id+'-'+i]);}
function randCed(){let v=visibleCeds();if(!v.length)return;const p=v.filter(c=>c.id!==st.cur),l=p.length?p:v,c=l[Math.floor(Math.random()*l.length)];resetCed(c);pickCed(c.id,true);}

// Ronda mixta: primero lo que no sabías, luego a medias, luego lo nuevo, al final lo dominado
function prio(o){const g=P.g[o.id];return g===0?0:g===1?1:g===undefined?2:3+(P.b[o.id]||0);}
function buildRound(list,n){
  const sh=list.map(o=>({o,r:Math.random()})).sort((a,b)=>prio(a.o)-prio(b.o)||a.r-b.r).map(x=>x.o.id);
  const ids=n?sh.slice(0,n):sh;
  // Intercala: dentro del lote elegido, mezcla para no repetir tema seguido
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  ids.forEach(id=>delete st.ui[id]);
  st.round={ids,i:0,done:false};
}
function drawRound(){
  if(!st.round)buildRound(pool(),cfg.n);
  const r=st.round,tot=r.ids.length;
  let h=`<h1 style="font-size:clamp(38px,5vw,60px);line-height:1;color:var(--lav)">Ronda mixta</h1>`+toolbar(`<button type="button" class="ghost" id="newround">Nueva ronda</button>`);
  if(r.done){
    const g=r.ids.map(id=>P.g[id]),sc=r.ids.map(id=>ui(id).ev?.score).filter(x=>x!==undefined);
    const k=g.filter(x=>x===2).length,m=g.filter(x=>x===1).length,n=g.filter(x=>x===0).length;
    const fails=r.ids.filter(id=>P.g[id]===0||P.g[id]===1);
    h+=`<article class="ced"><header><div class="area">Resultado</div><h2>Ronda terminada</h2></header><div class="kpis"><div><b>${k}</b><span>la sabía</span></div><div><b>${m}</b><span>a medias</span></div><div><b>${n}</b><span>no la sabía</span></div><div><b>${sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length)+'%':'—'}</b><span>cercanía promedio</span></div></div>`;
    h+=`<div class="end"><p>${fails.length?'Repite ahora las que no te salieron: volver a recuperarlas el mismo día ayuda a fijarlas.':'Buen trabajo. Mañana vuelve con otra ronda para espaciar el repaso.'}</p>${fails.length?`<button type="button" class="btn" id="redo">Repetir las ${fails.length} que fallé</button>`:''}<button type="button" class="ghost" id="newround2">Otra ronda</button><a class="ghost" href="#progreso" style="text-decoration:none;display:inline-flex;align-items:center">Ver mi progreso</a></div></article>`;
    $('pr').innerHTML=h;return;
  }
  const id=r.ids[r.i];
  h+=`<article class="ced"><header><div class="area">Pregunta ${r.i+1} de ${tot}</div><div class="rbar"><i style="width:${(r.i)/tot*100}%"></i></div></header>${qBlock(id,{meta:true})}<div class="end"><p>${P.g[id]===undefined?'Marca cómo te fue para pasar a la siguiente, o sáltala.':'Listo, sigue con la próxima.'}</p>${r.i>0?'<button type="button" class="ghost" id="prev">Anterior</button>':''}<button type="button" class="${P.g[id]===undefined?'ghost':'btn'}" id="nextq">${r.i+1<tot?(P.g[id]===undefined?'Saltar':'Siguiente'):'Terminar ronda'}</button></div></article>`;
  $('pr').innerHTML=h;
}

// Progreso
function drawPg(){
  const ans=QL.filter(o=>P.g[o.id]!==undefined),sc=QL.map(o=>P.s[o.id]).filter(x=>x!==undefined);
  let h='';
  if(!P.on)h+=`<div class="warn">No estás guardando tu progreso: lo que ves aquí se borra al cerrar la página. <button type="button" class="link" id="enable">Activar guardado</button></div>`;
  h+=`<div class="kpis"><div><b>${ans.length}</b><span>de ${QL.length} preguntas respondidas</span></div><div><b>${ans.filter(o=>P.g[o.id]===2).length}</b><span>la sabía</span></div><div><b>${ans.filter(o=>P.g[o.id]!==2).length}</b><span>por reforzar</span></div><div><b>${sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length)+'%':'—'}</b><span>cercanía promedio</span></div></div>`;
  const rows=A.map(a=>{const qs=QL.filter(o=>o.area===a.id),g=qs.map(o=>P.g[o.id]),k=g.filter(x=>x===2).length,m=g.filter(x=>x===1).length,n=g.filter(x=>x===0).length,done=k+m+n;return {a,tot:qs.length,k,m,n,done,mast:done?(2*k+m)/(2*done):null};});
  const weak=rows.filter(r=>r.done>=2).sort((x,y)=>x.mast-y.mast).slice(0,3).filter(r=>r.mast<.8);
  h+=`<div class="set"><h2>Puntos débiles y qué repasar primero</h2>`;
  if(!ans.length)h+='<p class="fine">Aún no hay datos. Responde y marca algunas preguntas para ver aquí tus puntos débiles.</p>';
  else if(!weak.length)h+='<p class="fine">No hay un tema claramente débil todavía (se necesitan al menos dos preguntas marcadas por tema). Sigue practicando.</p>';
  else h+=`<div class="weak">${weak.map((r,i)=>`<div><span>${i?'Después':'Repasa primero'}</span><b>${esc(matOf(r.a.m).name)} · ${esc(r.a.name)}</b><span>${r.k} la sabía, ${r.m} a medias y ${r.n} no la sabía de ${r.done} respondidas.</span><div class="row" style="margin-top:10px"><button type="button" class="ghost" data-weak="${r.a.id}">Practicar este tema</button></div></div>`).join('')}</div>`;
  const fails=QL.filter(o=>P.g[o.id]===0||P.g[o.id]===1);
  if(fails.length)h+=`<div class="row" style="margin-top:16px"><button type="button" class="btn" id="redoall">Repasar las ${fails.length} que no dominas</button></div>`;
  h+='</div>';
  h+=`<div class="set"><h2>Avance por tema</h2><div class="prog">${rows.map(r=>`<div class="prow"><span>${esc(r.a.name)} <span class="fine">· ${esc(matOf(r.a.m).name)}</span></span><div class="pb" aria-hidden="true"><i style="width:${r.k/r.tot*100}%;background:var(--ok)"></i><i style="width:${r.m/r.tot*100}%;background:var(--mid)"></i><i style="width:${r.n/r.tot*100}%;background:var(--no)"></i></div><em>${r.done}/${r.tot}</em></div>`).join('')}</div><p class="fine">Verde: la sabía · amarillo: a medias · rojo: no la sabía.</p></div>`;
  h+=`<div class="set"><h2>Borrar progreso</h2>${st.confirmReset?`<div class="confirm"><span>¿Borrar todas tus marcas y porcentajes?</span><button type="button" class="ghost" id="rst-y">Sí, borrar</button><button type="button" class="link" id="rst-n">Cancelar</button></div>`:`<button type="button" class="link" id="rst" style="color:var(--no)">Borrar mi progreso</button>`}</div>`;
  $('pg').innerHTML=h;
}
function startWith(list){cfg.mode='ronda';st.round=null;buildRound(list,0);persistCfg();go('practica');}

// ---------- Eventos ----------
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.t){ui(t.dataset.t).ans=t.value;if(dictQ===t.dataset.t)dictBase=t.value;return;}
  if(t.id==='qsearch'){st.q=t.value;drawNav();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.mat){cfg.mats[t.dataset.mat]=t.checked;st.round=null;persistCfg();drawCfg();return;}
  if(t.name==='mode'){cfg.mode=t.value;st.round=null;persistCfg();return;}
  if(t.id==='rn'){cfg.n=+t.value;st.round=null;persistCfg();return;}
  if(t.id==='pick'){pickCed(t.value,false);return;}
  if(t.id==='savep'){
    if(t.checked){P.on=true;P.cfg=JSON.parse(JSON.stringify(cfg));save();st.confirmOff=false;}
    else{t.checked=true;st.confirmOff=true;}
    drawCfg();
  }
});
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return;
  const d=t.dataset;
  if(d.v){return;}
  if(t.id==='start'){go('practica');return;}
  if(t.id==='tune'||t.id==='to-cfg'){go('ajustes');return;}
  if(d.try){const o=Q[d.try];cfg.mode='ced';st.cur=o.c.id;st.shown[o.c.id]=Math.max(1,cedQs(o.c).findIndex(x=>x.id===o.id)+1);go('practica');return;}
  if(d.area){cfg.areas[d.area]=!cfg.areas[d.area];st.round=null;persistCfg();drawCfg();return;}
  if(d.lv){cfg.lv[d.lv]=!cfg.lv[d.lv];st.round=null;persistCfg();drawCfg();return;}
  if(t.id==='begin'){st.round=null;go('practica');return;}
  if(t.id==='off-y'){P={on:false,g:P.g,s:P.s,b:P.b,t:P.t};try{localStorage.removeItem(KEY)}catch(e){}st.confirmOff=false;drawCfg();return;}
  if(t.id==='off-n'){st.confirmOff=false;drawCfg();return;}
  if(d.c){e.preventDefault();pickCed(d.c,window.innerWidth<860);return;}
  if(t.id==='rand'||t.id==='rand2'){randCed();return;}
  if(d.next){const c=C.find(x=>x.id===d.next);st.shown[c.id]=(st.shown[c.id]||1)+1;drawCard();const qs=cedQs(c),el=$('q-'+qs[st.shown[c.id]-1].id);el&&el.scrollIntoView({block:'nearest'});return;}
  if(d.restart){resetCed(C.find(x=>x.id===d.restart));drawCard();return;}
  if(d.hint){ui(d.hint).hint=true;redrawQ(d.hint);return;}
  if(d.open){ui(d.open).open=true;redrawQ(d.open);return;}
  if(d.eval){const u=ui(d.eval);if(!u.ans.trim()){u.note='Escribe o dicta tu respuesta antes de evaluarla. Si no la sabes, pide una pista o mira la respuesta.';redrawQ(d.eval);return;}
    u.note='';u.ev=evaluate(Q[d.eval],u.ans);u.open=true;u.cl=null;P.s[d.eval]=u.ev.score;save();redrawQ(d.eval);return;}
  if(d.claude){askClaude(d.claude);return;}
  if(d.stopcl){ui(d.stopcl).cl?.ctl?.abort();return;}
  if(d.gq){const v=+d.g,id=d.gq;if(P.g[id]===v){delete P.g[id];}else{P.g[id]=v;P.b[id]=v===2?Math.min(3,(P.b[id]||0)+1):v;P.t[id]=Date.now();}save();
    if(st.view==='practica'&&cfg.mode==='ronda')drawRound();else{redrawQ(id);if($('cnav'))drawNav();}return;}
  if(d.mic){
    const id=d.mic;
    if(dictOn&&dictQ===id){DICT.stop().catch(()=>{});return;}
    dictQ=id;dictBase=($('t-'+id)||{}).value||'';
    if(dictOn){setMicUI();return;}
    DICT.start().then(()=>{}).catch(err=>{const c=String(err&&(err.code||err.message||err));if(c.includes('not_granted')){micDenied=true;refreshQs();}});
    return;
  }
  if(t.id==='nextq'){const r=st.round;if(r.i+1<r.ids.length)r.i++;else r.done=true;drawRound();window.scrollTo(0,0);return;}
  if(t.id==='prev'){st.round.i=Math.max(0,st.round.i-1);drawRound();return;}
  if(t.id==='newround'||t.id==='newround2'){buildRound(pool(),cfg.n);drawRound();return;}
  if(t.id==='redo'){const ids=st.round.ids.filter(id=>P.g[id]===0||P.g[id]===1);startWith(ids.map(id=>Q[id]));return;}
  if(t.id==='redoall'){startWith(QL.filter(o=>P.g[o.id]===0||P.g[o.id]===1));return;}
  if(d.weak){startWith(QL.filter(o=>o.area===d.weak));return;}
  if(t.id==='enable'){P.on=true;P.cfg=JSON.parse(JSON.stringify(cfg));save();drawPg();return;}
  if(t.id==='rst'){st.confirmReset=true;drawPg();return;}
  if(t.id==='rst-n'){st.confirmReset=false;drawPg();return;}
  if(t.id==='rst-y'){P.g={};P.s={};P.b={};P.t={};save();st.confirmReset=false;drawPg();return;}
});

// Conserva respuestas escritas si la página se recarga por una nueva versión
const hot=window.claude&&window.claude.hot;
function boot(d){
  try{if(d&&d.ui){for(const k in d.ui){if(Q[k])st.ui[k]=Object.assign(ui(k),{ans:String(d.ui[k]||'')});}}if(d&&d.cur&&C.some(c=>c.id===d.cur))st.cur=d.cur;}catch(e){}
  setView(location.hash.slice(1)||'inicio');
}
if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>({cur:st.cur,ui:Object.fromEntries(Object.entries(st.ui).filter(([k,u])=>u.ans).map(([k,u])=>[k,u.ans]))}));
if(hot&&typeof hot.ready==='function')hot.ready(boot);else boot(hot&&hot.data||{});
}
