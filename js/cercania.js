/* Grado Chile · Coincidencia de conceptos · CC BY-NC 4.0
   Compara las palabras de una respuesta con los conceptos y artículos del modelo.
   No juzga el razonamiento jurídico. Parte del cálculo de la 8.2.2; desde la 2.0.3 no suma lo que se niega
   y distingue «facultad» de «poder-deber». */
(() => {
'use strict';
const LV={B:'Básico',M:'Medio',D:'Difícil'};
const QL=window.CEDULAS.flatMap(c=>c.qs.map((q,i)=>({id:c.id+'-'+i,c,i,q})));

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
// instituciones que la comisión distingue (nulidad y resolución, plazo y condición, posesión y tenencia,
// la facultad del art. 76 y el poder-deber de la doctrina).
const SIN=['facultad facultades poder atribucion','funcion funciones potestad potestades poderdeber','juez jueces tribunal tribunales magistrado juzgador','resolver resuelve resuelven juzgar juzga juzgamiento fallar falla decidir decide dirimir','conflicto controversia litigio disputa','negocio asunto materia','ejecutar ejecuta ejecucion','cumplir cumplimiento cumpla cumple','modificar modifique modifica cambiar cambie cambia','reposicion reponer repone reponga','apelar apelacion apela apele','caucion garantia','plazo termino','dominio propiedad','voluntad consentimiento consentir consiente consienten consientan','disipador prodigo','existir existencia existe','valido valida validez','capaz capaces capacidad','psiquica psicologica mental','retener retiene retencion quedarse quedar','probar prueba probarse acreditar','extinguir extingue extincion perder pierde perdida','disponer dispone','gozar goza goce','usar usa uso','beneficio beneficia beneficiar utilidad util sirve','gubernativas gubernamentales gobierno','civil civilmente','penal penalmente criminal','taxativas taxativo taxativamente','suspender suspende suspension','interrumpir interrumpe interrupcion','levantar levantan alzar alzan alzarse alzamiento','anular anula invalidar invalida','impugnar impugna recurrir recurre','nombrar nombra nombrados designar designa designados','herederos sucesores','particulares privados','notificar notifica notificacion','elegir elige elegidos eleccion','negacion negar niega niegan negando','tributo impuesto','translaticio traslaticio','reciproca reciprocamente mutua mutuamente','dinero plata','avecindado avecindamiento residir reside vivir viven viviendo','exigible exigir exige cobrar','contestes coinciden coincidentes concuerdan','tacha tachado tachar','irresistible resistir resiste inevitable','imprevisto imprevisible inesperado','incierto incertidumbre inseguro','ejercicio ejercer ejercerlo ejercido','investidura investido investidos','remover remocion removido destituir','amenaza amenazar','perturbacion perturbar perturba molestar','privacion privar priva','restituir restitucion restituye devolver devuelve devolucion','indemnizacion indemnizar indemniza resarcir reparar','dano perjuicio','inmuebles raices','bilateral bilaterales','gratuito gratis','urgente rapida rapido','desistimiento desistir desiste','prohibicion prohibir prohibe','entrega entregar entregue','vendedor vendio vende','comprador compro compra','promulgacion promulgar promulga','ratificar ratificacion ratifica confirmar','inscripcion inscribir inscribirse inscribe','transferir transfiere transferencia traspasar','simultaneamente simultaneo','responder responde responsabilidad responsable','renuncia renunciar','sufragio votar voto votan votacion','extranjero extranjera','secuestro secuestrar','prorroga prorrogar','imparcialidad imparcial','independencia independiente','incumplimiento incumplir incumple','prescribir prescribe prescripcion prescrita prescritas','allanamiento allanarse allana','rebeldia rebelde'];
const NUM={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintiun:21,veinticinco:25,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100};
const RAIZ={constituyentes:'cstyte',constituyente:'cstyte',interpretativas:'intptv',interpretativa:'intptv',interpretar:'intptv',juzgado:'juzgad',juzgados:'juzgad',juzgada:'juzgad',juzgadas:'juzgad'};
const stemEq=w=>{if(RAIZ[w])return RAIZ[w];let r=w;if(r.length>6)r=r.replace(/mente$/,'');if(r.length>5)r=r.replace(/(ar|er|ir)$/,'');r=r.replace(/^(.{4,})(?:[ai]cion(?:es)?|[ai]d[oa]s?)$/,'$1');return stem(r);};
// Palabras parecidas que significan otra cosa: conservan su propia raíz.
const APARTE=new Set('investigacion contestar contestacion contestada contesta control potestativa facultativa facultativo sentencia ejecutoriada devolutivo nombre transforma transformar fallido fallida material suspensiva suspensivo privado privada terminado terminada disposicion extrano queda quede participacion participar'.split(' '));
const CANON={};SIN.forEach((l,i)=>l.split(' ').forEach(w=>{CANON[stemEq(w)]='='+i;}));
// ---------- Negaciones ----------
// Una negación alcanza las palabras que siguen, hasta un signo o un conector. Ante la duda no se marca:
// es peor restarle a una respuesta correcta que dejar pasar una negación rebuscada.
const NIEGA=/^(no|ni|tampoco|nunca|jamas|ningun|ninguna|ninguno|carece|carecen)$/;
const CORTA=/^([.,;:()?!]|sino|pero|salvo|excepto|aunque|y|e|porque|pues|cuando|si|mientras|hasta)$/;
// «No es», «no tiene», «no requiere» niegan la frase completa; los demás verbos, solo lo inmediato.
const PLENO=/^(es|son|era|sea|sean|tiene|tienen|consiste|constituye|constituyen|hay|existe|existen|requiere|requieren|exige|exigen|produce|producen|necesita|necesitan)$/;
// «No obstante», «no solo», «no siempre», «no es lo mismo que»: no niegan lo que sigue.
const NADA=/^(obstante|solo|solamente|unicamente|mas|menos|superior|inferior|mayor|menor|siempre|necesariamente|todo|toda|todos|todas|mismo|igual)$/;
const GIRO=/^(que|por|para|con|contra|en|sin|sobre)$/;
function negadas(l){
  let quedan=0,pleno=false;
  return l.map((w,i)=>{
    if(NIEGA.test(w)){
      let j=i+1;while(/^(se|le|les|lo|la|los|las|me|nos)$/.test(l[j]))j++;
      if(l[i-1]==='si'||NADA.test(l[j]||'')||(PLENO.test(l[j]||'')&&(NADA.test(l[j+1]||'')||l[j+2]==='mismo')))quedan=0;
      else{pleno=PLENO.test(l[j]||'')||/^carece/.test(w);quedan=pleno?8:3;}
      return false;
    }
    if(CORTA.test(w)||(!pleno&&GIRO.test(w))){quedan=0;return false;}
    if(!quedan||SW.has(w))return false;
    quedan--;return true;
  });
}
// Palabras significativas en orden, con números en cifras y equivalencias aplicadas. `no` indica cuáles están negadas.
function analiza(s){
  const t=norm(s).replace(/\bpoder(?:es)?[\s-]+(?:y[\s-]+)?deber(?:es)?\b/g,'poderdeber').replace(/\bcortes? de apelaciones\b/g,'corteapelaciones').replace(/\b(la|corte) suprema\b/g,'corte suprema').replace(/\bun (?=(ano|mes|dia)\b)/g,'1 ').replace(/\bno (?:se |haber |haya |ha )?cumpl\w+/g,'incumplimiento').replace(/\b(?:no (?:hay|haya|existe|exista)|sin)(?: una?| ninguna?)? ley\b/g,'falta de ley').replace(/\bneg(?:arse|ar) a\b/g,'excusarse').replace(/\bhacer (que se )?(cumplir|cumplan?)\b/g,'ejecutar').replace(/\b(\d+)\s*\/\s*7\b/g,'$1 septimos').replace(/\b(\d+)\s*\/\s*5\b/g,'$1 quintos').replace(/\b(\d+)\s*\/\s*3\b/g,'$1 tercios').replace(/(\d)\.(?=\d{3}\b)/g,'$1')
    .replace(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y (uno?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g,(m,a,b)=>NUM[a]+(NUM[b]||1));
  const l=(t.match(/[a-zñ0-9]+|[.,;:()?!]/g)||[]).map(w=>NUM[w]?String(NUM[w]):w),no=negadas(l),sale=[];
  l.forEach((w,i)=>{if(/[a-zñ0-9]/.test(w)&&!SW.has(w))sale.push({x:raizDe(w),no:no[i]});});
  return sale;
}
function raizDe(w){if(/^\d+$/.test(w))return w;const u=APARTE.has(w)?w:w.replace(/e?s$/,'');if(APARTE.has(u)||APARTE.has(w.replace(/s$/,'')))return '~'+u.slice(0,8);const r=stemEq(w);return CANON[r]||r;}
const eqToks=s=>analiza(s).map(t=>t.x);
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
    // Lo que la pauta exige negado («no se presume») solo cuenta si se dijo negado.
    const pide=c.split('|').filter(x=>eqToks(x).length).map(x=>/^no /.test(norm(x).trim()));
    return {w:t[i],alts,pide,p:w,enPreg};
  });
  // Lo que el propio modelo niega se puede negar sin perder puntaje.
  const libres=new Set(analiza([o.q.q,o.q.r||'',o.q.a,(o.q.k||[]).join('. ')].join('. ')).filter(x=>x.no).map(x=>x.x));
  return KE[o.id]={con,pq,libres,mod:new Set(eqToks(o.q.a+' '+(o.q.r||'')).filter(x=>!pq.has(x)&&!/^\d+$/.test(x))),idea:[...rs].filter(x=>!pq.has(x)&&!/^\d+$/.test(x))};
}
function artNums(o){
  const s=o.q.art.replace(/Ley\s+[\d.]+/gi,'').replace(/N°\s*\d+/g,'').replace(/inc\.\s*\d+/g,'').replace(/letra\s+\w/g,'');
  return [...new Set(s.match(/\d+/g)||[])];
}
function evaluate(o,text){
  const {con,pq,mod,idea,libres}=eqTerms(o),dicho=analiza(text),todo=dicho.map(t=>t.x),todas=new Set(todo);
  // Lo negado deja un hueco, para que las distancias entre palabras no cambien.
  const seq=dicho.map(t=>t.no&&!libres.has(t.x)?'':t.x),have=new Set(seq);have.delete('');
  const nego=new Set(dicho.filter(t=>t.no).map(t=>t.x));
  // Nombrar lo que ya venía en la pregunta vale poco, salvo que se explique con contenido propio que esté en el modelo.
  const apoyo=.3+.7*Math.min(1,[...have].filter(x=>mod.has(x)).length/3);
  const kt=con.map(t=>({w:t.w,p:t.enPreg?t.p*apoyo:t.p,...mide(t)}));
  function mide(t){
    const vale=(s,h)=>Math.max(0,...t.alts.map((al,i)=>t.pide[i]&&!al.some(x=>nego.has(x))?0:cubre(al,s,h)));
    const c=vale(seq,have);
    return {c,no:c<1&&vale(todo,todas)===1};
  }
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
  const niega=miss.filter(t=>t.no).map(t=>t.w),falta=miss.filter(t=>!t.no);
  if(niega.length)tips.push('Revisa lo que negaste: el modelo sí afirma '+niega.slice(0,4).join(', ')+'.');
  if(falta.length)tips.push('Incorpora estos conceptos: '+falta.slice(0,4).map(t=>t.w).join(', ')+'.');
  if(aMiss.length&&an.length)tips.push(aHit.length?'Completa las normas: te faltó citar '+o.q.art+'.':'Cierra citando la norma: '+o.q.art+'.');
  if(breve)tips.push('Tu respuesta es muy breve para lo que se pregunta: desarrolla definición, requisitos o efectos.');
  if(o.q.n!=='B'&&score<75)tips.push('En preguntas de nivel '+LV[o.q.n].toLowerCase()+', ordena: concepto, luego requisitos o efectos, y al final la norma.');
  return {score,hit:hit.map(t=>t.w),miss:miss.map(t=>t.w),niega,arts:{hit:aHit,miss:aMiss},verdict,tips};

}

window.GradoCercania={evaluar:evaluate,normalizar:norm,articulos:artNums};
})();
