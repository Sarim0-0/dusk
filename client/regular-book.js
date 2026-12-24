window.DuskRegularBook=function(ctx){
 const {esc,show,close,icon,data,inspect}=ctx;
 const cast=window.DuskNeighbors;
 const sheet='#sheet[open][data-modal="neighbors"]';
 const levels=n=>n>=5?'Old friend':n>=3?'Regular':n?'Familiar':'New face';
 const count=n=>`${n} ${n===1?'order':'orders'}`;
 const stars=n=>`<span class="rbStars">${icon('Stars',17)}${n} ${n===1?'star':'stars'}</span>`;
 const portrait=(p,i,big=false)=>`<span class="rbPortrait dwActor${big?' waving':''}" aria-hidden="true" style="--rbTint:${p.color};--dwDelay:-${i*.37}s">
  ${window.DuskWalker(ctx.residentLook?.(i)||p.look)}${big&&p.pet?`<span class="rbPet">${window.duskCritter(p.pet,'love')}</span>`:''}
 </span>`;
 const bond=n=>`<span class="rbBond" aria-hidden="true">${Array.from({length:5},(_,j)=>`<i class="${j<n?'rbFilled':''}">${icon('Heart',14)}</i>`).join('')}</span>`;
 const action=(type,label,symbol,i='',secondary=false)=>`<button type="button" data-rb="${type}" data-i="${i}" class="rbAction${secondary?' rbSoft':''}">${icon(symbol,17)}${esc(label)}</button>`;
 const waiting=(i,active,invited)=>active?`<span class="rbHere">${esc(active.status)}</span>`:invited===i?'<span class="rbNext">Invited</span>':'';
 const status=(i,active,locals)=>{
  const name=cast[i].name;
  if(active)return `${waiting(i,active)}${action('focus',active.hasOrder?'View order':active.sameScene?'Walk over':'Find '+name,'Waypoints',i)}`;
  if(!locals.open)return action('invite','Reopen and invite '+name,'Mail',i);
  if(locals.invite===i)return `<span class="rbNext">${icon('Check',16)}Invited for the next visit</span>`;
  return action('invite','Invite '+name+' next','Mail',i);
 };
 // Keep the open page in sync when a customer changes tables or walks through the door.
 const mark=(a,l)=>JSON.stringify([a?.status,a?.hasOrder,a?.canTalk,a?.sameScene,l.open,l.invite]);
 let timer;
 function follow(i){
  clearInterval(timer);
  let last=i===undefined?'':mark(inspect(i),data().locals);
  timer=setInterval(()=>{
   const root=document.querySelector(sheet+' .rb');
   if(!root){clearInterval(timer);return}
   const {locals}=data();
   if(i===undefined){
    root.querySelectorAll('[data-rb="person"]').forEach(btn=>{
     const id=+btn.dataset.i,a=inspect(id),slot=btn.querySelector('.rbWhere');
     const key=a?.status||((locals.invite===id)?'invited':'');
     if(slot.dataset.key!==key){
      slot.innerHTML=waiting(id,a,locals.invite);
      slot.dataset.key=key;
     }
    });
   }else{
    const a=inspect(i),key=mark(a,locals);
    if(key!==last){
     const target=root.querySelector('.rbStatus');
     if(target)target.innerHTML=status(i,a,locals);
     root.querySelector('.rbQuestions').hidden=!a?.canTalk;
     last=key;
    }
   }
  },800);
 }
 function open(){
  const d=data(),{locals}=d,n=d.visits.filter(v=>v>=3).length;
  const rank=i=>inspect(i)?0:locals.invite===i?1:2;
  const order=cast.map((p,i)=>i).sort((a,b)=>rank(a)-rank(b));
  show('neighbors','Market regulars',`<div class="rb">
   <div class="rbControls">
    <button type="button" role="switch" aria-checked="${locals.open}" data-rb="toggle" aria-label="Local arrivals"><span></span>${locals.open?'Welcoming locals':'Arrivals paused'}</button>
    <div class="rbPace" role="group" aria-label="Visitor traffic">
     ${['slow','steady','busy'].map((v,j)=>`<button type="button" data-rb="pace" data-pace="${v}" aria-pressed="${locals.pace===v}">${['Slow','Steady','Busy'][j]}</button>`).join('')}
    </div>
    ${action('come','My shop','House','',true)}
   </div>
   <p class="rbIntro">${locals.open?'These fictional locals visit even when you’re playing alone. Invite someone over, or chat as they wait. They might leave a tip.':'New locals will wait until you reopen. You can finish serving anyone already here.'}</p>
   <div class="rbLine"><strong>${n} of ${cast.length} regulars</strong>${stars(d.stars)}</div>
   <div class="rbPeople">${order.map(i=>{
    const p=cast[i],visits=d.visits[i];
    return `<button type="button" data-rb="person" data-i="${i}">
     ${portrait(p,i)}<b>${esc(p.name)}</b><small>${esc(p.job)}</small>
     ${bond(visits)}<span class="rbLevel">${levels(visits)}</span>
     <span class="rbWhere">${waiting(i,inspect(i),locals.invite)}</span>
    </button>`;
   }).join('')}</div>
   <p class="rbFoot">Serve one order to become familiar, three to earn a regular and five to make an old friend.</p>
  </div>`);
  follow();
 }
 function entry(g,latest){
  const date=g.date?new Date(g.date).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
  return `<article class="rbOrder">
   <div class="rbArt" aria-hidden="true">${g.garment?window.DuskGarment(g.garment):window.DuskGoods.draw(g.kind,g.picks,g.color)}</div>
   <div>
    <div class="rbLine"><small>${latest?'Last order':''}${date&&latest?' · ':''}${esc(date)}</small>${stars(g.stars)}</div>
    <b>${esc(g.title)}</b>
    ${g.story?`<p>${esc(g.story)}</p>`:''}
    ${g.note?`<p class="rbNote">You wrote “${esc(g.note)}”</p>`:''}
    ${g.reply?`<q>${esc(g.reply)}</q>`:''}
   </div></article>`;
 }
 function person(i){
  const p=cast[i];
  if(!p)return;
  const d=data(),visits=d.visits[i],orders=d.book.filter(g=>g.p===i),a=inspect(i);
  const until=(visits<3?3:5)-visits;
  const progression=visits>=5?'Old friend':visits?`${count(until)} to ${visits<3?'Regular':'Old friend'}`:'First order makes you familiar';
  const seat={quiet:'A quiet corner',garden:'By the plants',window:'A window seat',left:'The left side',right:'The right side'};
  show('neighbors',p.name,`<div class="rb rbProfile">
   <div class="rbLine">${action('open','All locals','ChevronLeft','',true)}<small>Fictional local · ${levels(visits)}</small></div>
   <div class="rbBio">${portrait(p,i,true)}<div>
    <h3>${esc(p.job)}</h3><p>${esc(p.trait)}</p>
    <span class="rbSeat">${icon('Armchair',16)}${esc(seat[p.side])}${p.pet?` ${icon('PawPrint',16)}${esc(p.pet.animal)}`:''}</span>
   </div></div>
   <div class="rbLine rbStyle">${ctx.style?action('style','Style '+p.name,'Palette',i,true):''}<small>Changes only in your game</small></div>
   <div class="rbLine rbMilestone">${bond(visits)}<span>${count(visits)} served</span><small>${progression}</small></div>
   <div class="rbStatus" aria-live="polite">${status(i,a,d.locals)}</div>
   <div class="rbResponse" role="status"></div>
   <div class="rbQuestions" ${a?.canTalk?'':'hidden'}>
    <h3>Ask ${esc(p.name)}</h3>
    ${p.chat.map(({ask},j)=>`<button type="button" data-rb="talk" data-i="${i}" data-ask="${j}">${icon('MessageCircleHeart',18)}${esc(ask)}</button>`).join('')}
   </div>
   ${orders.length?entry(orders[0],true):`<p class="rbFoot">${esc(p.name)}’s first order will appear here.</p>`}
   ${orders.length>1?`<details><summary>Earlier orders (${orders.length-1})</summary><div class="rbPrevious"></div></details>`:''}
  </div>`);
  const details=document.querySelector(sheet+' .rbProfile details');
  if(details)details.addEventListener('toggle',()=>{
   details.querySelector('.rbPrevious').innerHTML=orders.slice(1).map(g=>entry(g,false)).join('');
  },{once:true});
  follow(i);
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest(sheet+' .rb button[data-rb]');
  if(!btn)return;
  const {rb,i,pace,ask}=btn.dataset,id=Number(i);
  switch(rb){
   case 'open':open();break;
   case 'person':person(id);break;
   case 'style':ctx.style(id);break;
   case 'pace':ctx.pace(pace);open();break;
   case 'toggle':ctx.toggle();open();break;
   case 'invite':ctx.invite(id);person(id);break;
   case 'focus':close();ctx.focus(id);break;
   case 'come':close();ctx.come();break;
   case 'talk':{
    const answer=ctx.talk(id,Number(ask));
    const panel=btn.closest('.rbProfile');
    if(answer){
     panel.querySelector('.rbResponse').innerHTML=`<small>${esc(cast[id].chat[ask].ask)}</small><q>${esc(answer)}</q>`;
     panel.querySelectorAll('[data-rb="talk"]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    }
    panel.querySelector('.rbQuestions').hidden=!inspect(id)?.canTalk;
    break;
   }
  }
 });
 return {open,person};
};
