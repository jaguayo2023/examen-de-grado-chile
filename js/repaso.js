/* Grado Chile · CC BY-NC 4.0
   Planificador local. Los intervalos son una pauta de estudio ajustable. */
(() => {
  'use strict';
  const steps = [1, 3, 7, 14, 30, 60, 90];
  function day(date = new Date(), plus = 0) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()+plus, 12);
    return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  }
  function schedule(previous, rating, date = new Date()) {
    const today = day(date);
    const old = previous?.step ?? -1;
    let step = -1;
    if (rating === 1) step = 0;
    if (rating > 1) {
      step = Math.min(steps.length-1, Math.max(1,old+1) + (rating === 3 ? 1 : 0));
      // Un repaso anticipado no permite subir de tramo ni posponer la fecha aprendida.
      if (previous?.due > today && old >= 0) step = old;
    }
    let due = day(date,steps[step] || 0);
    if (previous?.due > today && previous.due < due) due = previous.due;
    return {step, due, last:today, rating};
  }
  function shuffle(items) {
    for (let i=items.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
  }
  function split(cards, records, today = day()) {
    const due=[], unseen=[], later=[];
    for(const c of cards) {
      const r=records[c.id];
      if (!r) unseen.push(c);
      else if (r.due <= today) due.push(c);
      else later.push(c);
    }
    const byDate=(a,b)=>records[a.id].due.localeCompare(records[b.id].due)
      || records[a.id].rating-records[b.id].rating;
    return {due:due.sort(byDate), unseen, later:later.sort(byDate)};
  }
  function queue(cards, records, order, size, today=day()) {
    const {due,unseen}=split(cards,records,today);
    const list = order==='free' ? shuffle(cards.slice()) :
      order==='due' ? due : due.concat(shuffle(unseen));
    return list.slice(0,size);
  }
  function review(round, rating) {
    const card=round.queue.shift();
    const retry = rating===0 && !round.seen.has(card.id);
    if (retry) round.queue.splice(Math.min(2,round.queue.length),0,card);
    round.seen.set(card.id,rating);
    if(!retry) round.done++;
    return card;
  }
  window.GradoRepaso={day,schedule,split,queue,review};
})();
