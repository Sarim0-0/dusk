window.DuskService=function(ctx){
'use strict';
const {scene,show,close,esc,icon,sound,flash,request,street,bubble,magic,walkTo,pulseSoon,showLive}=ctx;
const $=q=>document.querySelector(q),clock=()=>performance.now();
const G=window.DuskGoods,art=window.DuskLiveArt();
const palette=['#66aa9c','#ba6b7c','#df9b50','#8e80c4','#6a8cb3','#fff1cb'];
const gameNames={ball:'Fetch',chase:'Chase',dance:'Dance'};
const verbs={cafe:['Brew','Pour','Draw'],florist:['Gather','Add','Tie'],bakery:['Bake','Glaze with','Add']};
const making={cafe:['Setting out the cup','Brewing','Adding','Drawing'],florist:['Laying out the wrap','Gathering','Arranging','Tying'],bakery:['Preheating the oven','Baking','Glazing with','Adding']};
const labels={cafe:'Order coffee',florist:'Order flowers',bakery:'Order pastry'};
const byKind={cafe:'Coffee',florist:'Flower2',bakery:'Flame'};
const artOf=t=>G.draw(t.kind,t.picks,t.color);
let lastRecipe='',lastArt='';
function ticketArt(t){
 const k=t.id+t.kind+t.color+t.picks.join('');
 if(lastRecipe!==k){lastRecipe=k;lastArt=artOf(t)}
 return lastArt
}
const options=t=>G.menu[t.kind].fields.map((f,i)=>f.options[t.picks[i]]);
const title=t=>options(t)[0], details=t=>options(t).slice(1).join(' · ');
const button=(key,label,n='',cls='outline',sym='')=>`<button type="button" class="${cls}" data-sv="${key}" data-sid="${n}">${sym?icon(sym,17):''}<span>${esc(label)}</span></button>`;
const primary=(k,l,v,sym)=>button(k,l,v,'primary',sym);
const ticketButton=(k,l,v='',sym='')=>button(k,l,v,'lvMain',sym);
const mini=(k,l,v='')=>button(k,l,v,'lvText');
const person=id=>scene().drill?'Mira · Local':scene().trial?'Pip · Local':id===scene().uid?'You':id===scene().place?'Shopkeeper':'Traveler '+id;
const neighbor=t=>window.DuskNeighbors[t.index].name;
const ticketName=t=>t.local?neighbor(t)+(t.usual?' · Usual':' · Local'):'#'+t.id+' · '+person(t.guest);
const dialog=(name,html)=>show('liveService',name,html+`<div class="lvError" role="alert"></div>`);
const open=()=>$('#sheet[open][data-modal="liveService"]');
const time=()=>clock()+offset;
let tickets=[],games=[],draft=null,offset=Date.now()-clock(),stamp=0,pending=false,ready=false,serial=0,focus=0,fold=false;
let nextClick=0,unlockTimer,oldView='',oldPals='',oldBoard='',oldHold='',round=0,practiceId=0,drag=null;
const owner=()=>scene().drill?-112:(ctx.locals?.owner??scene().uid);
const lookup=id=>{
 const s=scene();
 if(id===s.uid||id===owner()||s.trial&&id===s.place)return s.me;
 return s.guests.get(id)||ctx.locals?.lookup(id)
};
// Keep network snapshots separate. Only the counter and delivery renderer
// need to see both queues, and practice always has its own guest.
const allTickets=()=>ctx.locals&&!scene().trial?tickets.concat(ctx.locals.orders()):tickets;
const byId=id=>allTickets().find(t=>t.id===id);
const courier=window.DuskCourier(ctx);
let available=[],lastPulse=0;
const openTickets=()=>allTickets().filter(t=>t.stage<6);
const liveTickets=()=>{
 const s=scene();
 return openTickets().filter(t=>s.trial||t.shop===(s.inside?s.place:owner()))
};
const ownGame=()=>games.find(g=>g.a===scene().uid||g.b===scene().uid);
const active=()=>liveTickets().find(t=>t.stage>0&&t.stage<5);
const trip=()=>allTickets().find(t=>t.shop===owner()&&t.via==='buddy'&&t.sent&&time()<t.sent+8500&&t.stage!==7);
const courierName=()=>scene().petName||'Buddy';
const tableName=t=>ctx.spot(t)?.label||'Patio';
function outdoorDoor(){
 const s=scene();if(s.inside)return null;
 if(s.drill)return s.doors[5];
 if(!s.me?.seat)return null;
 const d=s.doors[Math.floor(s.me.seat/1000)];return !d?.shop.boutique&&(d?.id>0||d?.localShop)?d:null
}
function spotlight(){
 const {uid,place,trial,inside}=scene(),a=liveTickets(),chosen=a.find(t=>t.id===focus);
 if(!inside&&!trial){
   const guest=openTickets().find(t=>t.patio&&t.guest===uid);
   if(guest||outdoorDoor()&&outdoorDoor().id!==owner())return guest;
 }
 // Finish a recipe in progress. Otherwise honor explicit selections and
 // put waiting players ahead of new walk-ins.
 if(trial||uid===place||inside?.localShop||!inside)return active()||chosen||a.find(t=>!t.local&&!t.stage&&t.present)||a.find(t=>!t.stage&&t.present)||a.find(t=>!t.stage)||a[0];
 return a.find(t=>t.guest===uid);
}
function near(t){
 const s=scene(),spot=ctx.spot(t)||(t.local&&lookup(t.guest));
 const close=p=>p&&spot&&Math.hypot(p.x-spot.x,p.y-spot.y)<=156;
 return !s.inside&&!s.me?.seat&&close(s.me)&&(t.local||s.drill||close(s.me.reported))
}
function inspect(id){
 const t=liveTickets().find(t=>t.patio&&t.shop===owner()&&t.guest===id);
 if(!t)return false;
 if(active()&&active().id!==t.id){queue();return true}
 focus=t.id;fold=false;draw();
 if(!near(t)&&(t.stage===0||t.stage===4))ctx.outside(t);
 return true
}
function reset(){
 // Keep an explicitly selected walk-in while crossing the shop door.
 if(focus>=0||!ctx.locals?.orders().some(t=>t.id===focus&&t.stage<5))focus=0;
 courier.reset();available=[];lastPulse=0;serial++;tickets=[];games=[];stamp=0;ready=pending=fold=false;drag=null;
 oldView=oldPals=oldBoard=oldHold='';nextClick=0;clearTimeout(unlockTimer);art.clear();
 for(const selector of ['#lvTicket','#lvFriends','#lvWork','#lvDrag'])$(selector)?.remove();
 document.querySelectorAll('.lvHolding,.lvOrderIcon').forEach(n=>n.remove());
 if(open())close()
}
function create(which,layer){
 const el=document.createElement('div');el.id=which;layer.append(el);return el;
}
function update(s){
 if(!s||s.now<stamp||!scene().mounted)return;
 const previous=tickets,prevGame=ownGame();
 const {uid,place,trial,inside,drill}=scene();
 offset=s.now-clock();stamp=s.now;ready=true;tickets=s.tickets||[];games=s.games||[];
 if(s.serviceHosts)available=s.serviceHosts;
 if(!trial&&tickets.some(t=>t.shop===uid&&t.stage<6))ctx.locals?.playerOrder?.();
 if(drill)drill.order=tickets[0]||null;
 for(const t of tickets){
  const old=previous.find(o=>o.id===t.id);
  if(old&&old.stage===t.stage)continue;
  const mine=t.guest===uid||t.shop===uid||trial;
  const guest=lookup(t.guest),host=lookup(t.shop);
  if(!old&&t.stage>=6)continue;
  if(mine){fold=false;if(t.stage<6&&(!t.patio||old||!t.stage))sound(t.stage===5)}
  if(t.stage===0&&guest){
    if(!t.patio||!inside)bubble(guest,title(t)+', please!',3000);
    if(!t.patio&&t.guest===uid){
     const seat=liveTickets().indexOf(t);
     walkTo([845,1030,1190,740,963,1140][seat]||855,seat<3?620:730)
    }
  }
  if(t.stage===1&&host){
    if(!t.patio&&t.guest===uid)walkTo(840,624);
    bubble(host,t.patio&&inside?'Let’s make it!':'Coming right up!',2300);
    if(inside&&(uid===place||trial))walkTo(574,536);
  }
  if(t.stage>=2&&t.stage<=4&&host&&inside){
   host.gesture='wave';host.until=clock()+1300;
  }
  if(t.stage===5&&host){
    if(t.via==='buddy'){if(inside)bubble(host,'Off you go!',2200)}
    else if(guest){bubble(host,'For you ♡',2600);magic(guest,'heart')}
    if(inside&&!t.patio&&(uid===place||trial))walkTo(650,559);
  }
  if(t.stage===6){
   if(guest){bubble(guest,'Thank you!',3800);magic(guest,'heart')}
   if(host)magic(host,'heart',0,.45);
   if(mine){sound(true);if(t.guest!==uid)flash(trial?'Practice complete. No stamps changed hands.':t.price?'Served '+person(t.guest)+' · You earned 1 stamp.':'Gift delivered to '+person(t.guest)+'.')}
  }
  if(t.stage===7&&mine&&old)flash('Ticket closed. No stamps spent.');
 }
 if(previous.some(t=>t.patio&&t.stage<6&&t.guest===uid&&!byId(t.id)))flash('Your patio ticket ended. No stamps spent.');
 const game=ownGame();
 if(game&&!prevGame&&game.b===uid)sound(true);
 if(prevGame&&!game)flash(prevGame.start?'Playtime finished!':'Invitation ended.');
 if(game?.start&&!prevGame?.start){sound(true);ctx.clearFetch()}
 draw()
}
function progress(t){
 const i=t.stage-1;
 return i===3?title(t)+' · Ready':making[t.kind][i]+(i?' '+options(t)[i-1]:'')+'…'
}
function orderIcon(a,waiting){
 const mark=a.el.querySelector('.lvOrderIcon');
 if(waiting&&!mark)a.el.insertAdjacentHTML('beforeend','<i class="lvOrderIcon">'+icon(byKind[waiting.kind],18)+'</i>');
 if(!waiting)mark?.remove()
}

function draw(){
 const {inside,place,uid,me,joined,trial,guests}=scene();
 const root=$('#qwRoot');if(!root||!me)return;
 const game=ownGame(),other=game&&(game.a===uid?game.b:game.a);
 let friend='';
 if(game){
   const running=game.start>0,invited=game.b===uid;
   const text=running?gameNames[game.game]+' with '+person(other):invited?person(other)+' invited your buddy to play '+gameNames[game.game].toLowerCase():'Invited '+person(other)+' to play';
   friend=`${icon('PawPrint',21)}<span>${esc(text)}</span>${!running&&invited?ticketButton('play','Play',game.id):''}${mini('stop',running?'End':invited?'Decline':'Cancel',game.id)}`;
 }
 if(friend!==oldPals){
  oldPals=friend;const el=$('#lvFriends')||create('lvFriends',root);el.innerHTML=friend;el.hidden=!friend;
 }
 const door=outdoorDoor(),c=spotlight(),menu=liveTickets(),own=owner();
 const counter=inside||door;
 const outdoor=!inside,localShop=!!inside?.localShop,privateRoom=inside&&inside.local&&!trial&&!localShop;
 const ownDoor=outdoor&&scene().doors.find(d=>d.id===own);
 const hosting=trial||inside?trial||localShop||place===uid:door?door.id===own:!!(c||ownDoor&&joined&&Math.abs(ownDoor.x-me.x)<=310);
 const visible=!inside?.shop.boutique&&((!outdoor&&!privateRoom)||!!door||!!c||(hosting&&joined&&!ownDoor?.shop.boutique));
 const current=active(),aiming=inside&&(!current?.patio||current?.hostInside)?current:null;
 const type=c?.kind||counter?.shop.kind||ownDoor?.shop.kind||'cafe';
 const header=(label,action='')=>`<div class="lvTop">${icon(byKind[type],19)}<strong>${esc(label)}</strong>${action}</div>`;
 const row=c?`<div class="lvLine"><div>${ticketArt(c)}</div><div><b>${esc(title(c))}</b><span>${esc(details(c))}</span></div></div>`:'';
 const chip=c?(c.local?ticketName(c)+(c.patio?' · '+tableName(c):''):c.patio?tableName(c)+' · '+(hosting?person(c.guest):'Order #'+c.id):ticketName(c)):(trial?'Practice':hosting?'Your counter':'Made to order');
 const hostHere=hosting||trial||(inside?guests.has(place):available.includes(counter?.id));
 const busyTrip=trip(),tNow=time();
 let card='';
 if(visible){
  const local=localShop||c?.local||door?.localShop;
  const regulars=hosting&&!trial&&ctx.locals?.book?mini('regulars','Regulars'):'';
  if(!joined&&!trial&&!local){
   card=header(hosting?'Your counter':outdoor?'At your table':'Made to order',regulars)+ticketButton('live',hosting?'Start live shift':'Go live to order','','Waypoints');
  }else if(!ready&&!local){
   card=header('Connecting…');
  }else if(fold){
   card=ticketButton('fold',c?chip:hosting?'Your counter':'Order here','',byKind[type]);
  }else if(c){
   card=header(chip,(c.local?mini('chatLocal','Chat',c.id):'')+mini('fold','Hide'))+row;
   let controls='',hint='';
   const buttonFor=k=>ticketButton(k,k==='kitchen'?(c.local&&!c.patio&&!c.stage?'Walk inside':'Back to counter'):c.stage===4?(inside?'Carry outside':'Walk to table'):inside?'Meet outside':'Walk to table',c.id,k==='kitchen'?'House':'Waypoints');
   const traveling=c.via==='buddy'&&c.stage===5&&tNow<c.sent+5200;
   const countdown=Math.max(1,Math.ceil((c.sent+5200-tNow)/1000));
   if(!c.present){
    controls='<p>Your guest stepped out. This ticket is on hold.</p>';
   }else if(hosting){
    if(c.stage===5){
      controls=traveling?'<p class="lvBusy">'+esc(courierName())+' is delivering · '+countdown+'s</p>':'<p>'+(c.local?esc(neighbor(c))+' is paying…':trial?(scene().drill?'Mira':'Pip')+' is picking it up…':'Waiting for pickup · '+(c.price?'1 stamp':'Free'))+'</p>';
    }else if(outdoor&&!c.patio){
      controls=buttonFor('kitchen');hint='Indoor guest';
    }else if(!c.stage){
      if(c.patio&&!near(c)){controls=buttonFor('table');hint='Take the order at the table'}
      else controls=ticketButton('accept','Take order',c.id,'Check');
    }else if(c.stage<=3){
     if(outdoor){controls=buttonFor('kitchen');hint='Order taken · Make it inside'}
     else{
      const i=c.stage-1,what=options(c)[i];
      controls=`<div class="lvSteps">${options(c).map((n,j)=>`<i class="${j<i?'done':j===i?'next':''}"></i>`).join('')}</div>
      <button class="lvMain lvIngredient" data-sv="step" data-sid="${c.id}" data-step="${c.stage}" aria-label="${esc(verbs[c.kind][i]+' '+what)}" ${pending||clock()<nextClick?'disabled':''}>${icon(['Wand','Plus','Stars'][i],18)}<span>${esc(verbs[c.kind][i]+' '+what)}</span></button>`;
      hint=c.patio?'For the patio · Tap or drag to tray':'Tap or drag to the tray'
     }
    }else if(c.stage===4){
     if(c.patio&&inside){
      controls=buttonFor('table');
      if(busyTrip||game)hint=busyTrip?'Your companion is returning':'Your companion is playing';
      else controls+=ticketButton('dispatch','Send '+courierName(),c.id,'PawPrint')
     }else if(c.patio&&!near(c)){
      controls=buttonFor('table');hint='Bring the tray to your guest'
     }else controls=ticketButton('finish','Hand over',c.id,'HandHeart')
    }
   }else if(c.stage===5&&!traveling&&(c.patio?c.hostHere:guests.has(c.shop))){
    controls=ticketButton('collect',c.price?'Collect for 1 stamp':'Accept gift',c.id,'Gift');
   }else if(c.patio?!c.hostHere:!guests.has(c.shop)){
    controls='<p>The shopkeeper stepped out. No charge until pickup.</p>';
   }else if(c.stage===0){
    controls='<p>'+(c.patio?'Waiting for table service':menu.indexOf(c)>0?'In line · '+(menu.indexOf(c)+1):'Waiting for the shopkeeper')+'</p>';
   }else{
    const status=traveling?'Buddy is on the way · '+countdown+'s':c.patio&&c.stage===1&&!c.hostInside?'Order taken':c.patio&&c.stage===4?(c.hostInside?'Ready at the counter':'On the way to you'):progress(c);
    controls='<p class="lvBusy">'+esc(status)+'</p>';
   }
   card+='<div class="dlActions">'+controls+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>';
   card+=`<div class="lvFoot">${hosting&&menu.length>1?mini('queue','Tickets ('+menu.length+')'):''}${regulars}${c.local&&c.stage===5?'':mini('askCancel',hosting?'Dismiss':'Cancel order',c.id)}${scene().drill?mini('endDrill','End practice'):''}</div>`;
  }else if(hosting){
   card=header(trial?'Practice counter':busyTrip?'Delivery complete':outdoor?'Patio service':localShop?'Welcome locals':'Taking orders',mini('fold','Hide'));
   if(trial)card+=ticketButton('again',scene().drill?'Another patio order':'Another regular','','Coffee')+(scene().drill?'<div class="lvFoot">'+mini('endDrill','End practice')+'</div>':'');
   else if(outdoor)card+='<p>Seated guests can order here.</p>'+ticketButton('kitchen','Back to counter','','House')+'<div class="lvFoot">'+regulars+(door?.localShop?'':mini('link','Copy patio link'))+'</div>';
   else if(localShop)card+='<p>'+(busyTrip?esc(courierName())+' is coming back.':'Invite a familiar face or meet a new customer.')+'</p><div class="dlActions">'+ticketButton('regulars','Regulars','','MessageCircleHeart')+ticketButton('outside','Serve patio','','Armchair')+'</div>';
   else card+='<p>'+(busyTrip?esc(courierName())+' is coming back.':'Taking orders inside and out.')+'</p><div class="dlActions">'+ticketButton('outside','Serve patio','','Armchair')+ticketButton('link','Copy invite','','Copy')+'</div>'+(regulars?'<div class="lvFoot">'+regulars+'</div>':'');
  }else if(hostHere){
   card=header(outdoor?'At your table':'Made to order',mini('fold','Hide'))+ticketButton('draft',labels[type],'',byKind[type]);
  }else{
   card=header('Shopkeeper away',mini('fold','Hide'))+(outdoor?'<p>Try a house drink from your tray.</p>':'<p>Browse the shelf or visit an open counter.</p>')+ticketButton('hosts','Find live shops','','HouseHeart')
  }
 }
 if(card!==oldView){
  oldView=card;
  if(!card)$('#lvTicket')?.remove();
  else{
   const el=$('#lvTicket')||create('lvTicket',root);el.innerHTML=card;
   el.dataset.fold=fold;el.classList.toggle('lvSmall',!c);el.classList.toggle('dlOutdoor',!!(c?.patio||outdoor));el.setAttribute('aria-live','polite')
  }
 }
 for(const a of guests.values())orderIcon(a,tickets.find(t=>t.guest===a.id&&t.stage===0&&!!t.patio===outdoor));
 for(const a of ctx.locals?.actors?.()||[])orderIcon(a,menu.find(t=>t.local&&!t.stage&&t.patio===outdoor&&lookup(t.guest)===a));
 if(outdoor)return;
 const bkey=aiming?aiming.id+':'+aiming.stage:'';
 if(bkey!==oldBoard){
  oldBoard=bkey;const l=$('#lvWork')||create('lvWork',$('#qwIn'));
  l.innerHTML=aiming?art.board(aiming)+`<span>${esc(progress(aiming))}</span>`:'';
  l.hidden=!aiming;
 }
 const held=menu.filter(t=>!t.patio&&t.stage===5);
 const hkey=held.map(t=>t.id+'-'+!!lookup(t.guest)).join(',');
 if(hkey!==oldHold){
  oldHold=hkey;
  document.querySelectorAll('.lvHolding').forEach(x=>{if(!held.some(t=>t.id===+x.dataset.oid))x.remove()});
  for(const t of held){
   const dest=lookup(t.guest);
   if(!dest||dest.el.querySelector('.lvHolding'))continue;
   const item=document.createElement('div');item.className='lvHolding';item.dataset.oid=t.id;
   item.innerHTML=artOf(t);dest.el.append(item);
   const dx=(700-dest.x)-54,dy=(310-dest.y)+72;
   item.animate([{transform:`translate(${dx}px,${dy}px) scale(1.55)`},{transform:`translate(${dx*.5}px,${dy*.63-88}px) scale(1.3)`},{transform:'translate(0,0) scale(1)'}],{duration:960,easing:'ease-in-out'});
  }
 }
}

function chooseRecipe(){
 const {kind}=draft;
 dialog(draft.patio?'Order at your table':'Made to order',`<div class="lvDraft"><div id="lvPreview">${artOf(draft)}</div><div>
 <p>${draft.patio?'Choose a recipe. The shopkeeper will visit your table to take the order.':'Choose a recipe for the shopkeeper to make in front of you.'}</p>
 <div class="lvColors">${['Jade','Rose','Honey','Violet','Denim','Cream'].map((name,i)=>`<button data-sv="color" data-sid="${i}" style="background:${palette[i]}" aria-label="${name}" aria-pressed="${palette[i]===draft.color}"></button>`).join('')}</div></div></div>
 ${G.menu[kind].fields.map(({name,options},i)=>`<div class="lvSet"><strong>${esc(name)}</strong><div>${options.map((t,j)=>`<button data-sv="pick" data-sid="${i*4+j}" aria-pressed="${j===draft.picks[i]}">${esc(t)}</button>`).join('')}</div></div>`).join('')}
 <p class="sub">${draft.patio?'Stay seated until pickup. Standing cancels your ticket. People on the street can see your order.':'Everyone in the shop can watch.'} Pay 1 stamp at pickup, or accept it free if the maker treats you.</p>
 <div class="actions">${button('surprise','Surprise me','','outline','Shuffle')}${primary('order','Place order','','Check')}</div>`);
}
function pick(){
 $('#lvPreview').innerHTML=artOf(draft);
 document.querySelectorAll('[data-sv=pick],[data-sv=color]').forEach(el=>{
  const n=+el.dataset.sid;
  el.setAttribute('aria-pressed',el.dataset.sv==='color'?palette[n]===draft.color:draft.picks[Math.floor(n/4)]===n%4)
 })
}
function queue(){
 const current=active();
 dialog('Order tickets',`<div class="lvQueue">${liveTickets().map(t=>`<div>${artOf(t)}<div><b>${esc(ticketName(t))} · ${t.patio?esc(tableName(t)):'Inside'}</b><br>${esc(options(t).join(' · '))}<br>${!t.present?'Away':!t.stage?'Waiting':t.stage!==5?'In progress':t.local?'Serving':'Ready for pickup'}</div>
 ${current&&current.id!==t.id?t.local&&t.stage===5?'':mini('askCancel','Dismiss',t.id):button('select','View',t.id)}</div>`).join('')}</div>`)
}
function gift(t,buddy=false){
 const trial=scene().trial;
 const who=t.local?neighbor(t):person(t.guest);
 const heading=(buddy?'Send '+courierName()+' to ':'Hand over to ')+who;
 const preview=`<div class="lvDraft"><div>${artOf(t)}</div><div><h3>${esc(title(t))}</h3><p>${esc(details(t))}</p></div></div>
 ${buddy?'<div class="dlPet">'+window.duskCritter(scene().me.buddy.design,'run')+'<p>'+esc(courierName())+' will take the trolley to '+esc(tableName(t))+' and return to you.</p></div>':''}`;
 if(t.local){
  const canTalk=!t.talked&&!!lookup(t.guest);
  const pay=t.talked?'3 ★ including a 1 ★ tip for chatting.':canTalk?'2 ★ for this order. A chat can earn you a tip.':'2 ★ on delivery.';
  dialog(heading,preview+`<p><q>${esc(t.story)}</q></p><p class="sub">${pay}</p><div class="actions">${canTalk?button('chatLocal','Chat',t.id,'outline','MessageCircleHeart'):''}${primary('hand',buddy?'Serve with '+courierName():'Serve',t.id,buddy?'PawPrint':'HandHeart')}</div>`);
  return
 }
 dialog(heading,preview+`
 ${trial?'<p>Practice orders are collected automatically. No stamps are spent.</p>':`<label class="field">Add a private note (optional)<input maxlength="120" id="lvNote" placeholder="A little extra sweetness for you"></label><p class="sub">Your guest can read it after pickup. Leave out contact details and links.</p>`}
 <div class="actions">${trial?'':button('treat','On the house',t.id,'outline','Gift')}${primary('hand',buddy?(trial?'Send to Mira':'Send · 1 stamp'):trial?scene().drill?'Hand to Mira':'Hand to Pip':'Hand over · 1 stamp',t.id,buddy?'PawPrint':'HandHeart')}</div>`);
}
function pals(id){
 if(trip()){flash(courierName()+' is on a delivery.');return}
 const {guests,trial,joined}=scene();
 if(!trial&&!joined){showLive();return}
 const g=ownGame();
 if(g){
  const running=!!g.start;
  dialog('Companion play',`<p>${gameNames[g.game]} with ${person(g.a===scene().uid?g.b:g.a)}</p><div class="actions">${button('stop',running?'End play':'Cancel invitation',g.id)}${!running&&g.b===scene().uid?primary('play','Play',g.id,'PawPrint'):''}</div>`);return
 }
 if(!id){
  dialog('Find a playmate',guests.size?`<p>Pick another traveler’s buddy.</p><div class="qwGroup">${[...guests.keys()].map(n=>button('pals',person(n),n,'outline','PawPrint')).join('')}</div>`:'<p>No other travelers here yet. Invite someone to join you or visit a busy shop.</p><div class="actions">'+button('link','Copy invite','','outline','Copy')+primary('hosts','Find live shops','','HouseHeart')+'</div>');return;
 }
 const a=lookup(id);if(!a){close();flash('Your playmate moved on.');return}
 dialog('Play with '+person(id),`<div class="lvPets">${window.duskCritter(scene().me.buddy.design,'play')}${icon('Heart',28)}${window.duskCritter(a.buddy.design,'play')}</div>
 <p>${trial?'Choose a game for the two buddies.':'Invite their companion for a 16-second game. Everyone here can watch if the other player accepts.'}</p>
 <div class="lvGames">${Object.entries(gameNames).map(([key,name],i)=>button(key,name,id,'outline',['CircleDot','Rabbit','Music2'][i])).join('')}</div>`);
}
function trialOrder(fresh=false){
 const s=scene(),p=[0,1,2].map(()=>Math.floor(Math.random()*4)),d=s.drill;
 const item=d&&!fresh&&d.order||{id:++round,guest:-500,shop:d?-112:s.place,present:true,kind:(d||s.inside).shop.kind,picks:p,color:palette[round%palette.length],stage:0,price:0,
   patio:!!d,seat:d?.seat||0,hostInside:!!s.inside,hostHere:true,via:'hand',sent:0};
 update({now:Date.now(),tickets:[{...item,hostInside:!!s.inside}],games})
}
function later(fn,delay){
 const prior=serial;setTimeout(()=>{if(prior===serial&&scene().mounted)fn()},delay)
}
function practice(op,args){
 const snap={now:Date.now(),tickets,games};
 if(op==='invite'){
   const id=++practiceId;
   snap.games=[{id,a:scene().uid,b:-500,game:args.game,start:snap.now}];
   later(()=>{if(ownGame()?.id===id)practice('stop',{})},16000)
 }else if(op==='stop')snap.games=[];
 else{
   const t=byId(args.id);if(!t)return;
   snap.tickets=[{...t,stage:op==='cancel'?7:t.stage+1,...op==='hand'?{sent:snap.now,via:args.via||'hand',pet:scene().me.buddy.design}:{}}];
   if(op==='hand'&&!t.patio)later(()=>{if(byId(args.id)?.stage===5)practice('collect',args)},2300)
 }
 update(snap)
}
async function send(op,args){
 const s=scene(),prior=serial,opened=open()?.firstElementChild;
 if(pending||!s.mounted)return;
 const done=()=>{if(opened&&open()?.firstElementChild===opened)close()};
 // Walk-in tickets never go to the service endpoint, even if a dialog
 // outlives the guest it was opened for.
 if(args.id<0){
  const t=byId(args.id);
  done();
  if(t?.local&&['accept','step','hand','cancel'].includes(op)){
   try{ctx.locals.send(op,args,time())}catch(e){flash(e.message)}
  }
  draw();return
 }
 pending=true;
 try{
  if(s.trial){done();practice(op,args);return}
  if(!s.joined){showLive();return}
  const shop=op==='order'?draft?.shop:byId(args.id)?.shop;
  const resp=await request('serve',{session:s.session,place:s.place,shop,op,...args});
  if(prior!==serial)return;
  if(resp.login){done();flash('Sign in to join again.');return}
  done();update(resp);pulseSoon();
  if(resp.receipt){street.collect(resp.receipt,resp.uid);document.dispatchEvent(new CustomEvent('parlorReceipt',{detail:resp.receipt}))}
 }catch(e){
   if(prior!==serial)return;
   const err=open()?.querySelector('.lvError');
   if(err)err.textContent=e.message;else flash(e.message);pulseSoon()
 }finally{
  if(prior===serial){pending=false;draw()}
 }
}
function handle(k,n,el){
 if(pending)return;
 const c=byId(n);
 switch(k){
 case 'live':showLive();break;
 case 'link':close();ctx.copy();break;
 case 'hosts':close();ctx.hosts();break;
 case 'again':trialOrder(true);break;
 case 'endDrill':ctx.endPractice();break;
 case 'table':if(c)ctx.outside(c);break;
 case 'outside':ctx.outside();break;
 case 'kitchen':ctx.inside();break;
 case 'dispatch':if(c&&!trip()&&!ownGame())gift(c,true);break;
 case 'fold':fold=!fold;draw();break;
 case 'queue':queue();break;
 case 'regulars':ctx.locals.book.open();break;
 case 'chatLocal':if(c?.local)ctx.locals.book.person(c.index);break;
 case 'select':focus=n;fold=false;close();draw();break;
 case 'askCancel':
  if(c)dialog(c.local?'Dismiss '+neighbor(c)+'’s order?':'Cancel ticket #'+n+'?',`<p>${c.local?'This visit won’t count toward becoming a regular.':'No stamps will change hands.'}</p><div class="actions">${button('close','Keep order')}${primary('cancel','Cancel ticket',n)}</div>`);
  break;
 case 'close':close();break;
 case 'draft':{
  const d=scene().inside||outdoorDoor();if(!d)break;
  draft={kind:d.shop.kind,shop:d.id,patio:!scene().inside,picks:[0,0,0],color:palette[0]};chooseRecipe();break
 }
 case 'pick':draft.picks[Math.floor(n/4)]=n%4;pick();break;
 case 'surprise':draft.picks=draft.picks.map(()=>Math.floor(Math.random()*4));draft.color=palette[Math.floor(Math.random()*6)];pick();break;
 case 'color':draft.color=palette[n];pick();break;
 case 'order':send('order',{picks:draft.picks,color:draft.color});break;
 case 'step':{
   if(!c||c.stage!==+el.dataset.step||clock()<nextClick)return;
   nextClick=clock()+1320;unlockTimer=setTimeout(draw,1340);
   el.disabled=true;send('step',{id:n,step:c.stage});break
 }
 case 'finish':if(c)gift(c);break;
 case 'treat':case 'hand':if(c){
   const via=c.patio&&scene().inside?'buddy':'hand';
   send('hand',c.local?{id:n,via}:{id:n,via,price:k==='hand'?1:0,note:$('#lvNote')?.value||''})
  }break;
 case 'accept':case 'collect':case 'cancel':case 'stop':case 'play':send(k,{id:n});break;
 case 'pals':pals(n);break;
 case 'ball':case 'chase':case 'dance':send('invite',{to:n,game:k});break;
 }
}

let ignore=0;
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-sv]');
 if(!el||!scene().mounted)return;
 if(el.dataset.sv==='step'&&clock()<ignore)return;
 handle(el.dataset.sv,+el.dataset.sid,el)
});
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.lvIngredient');
 if(!el||!scene().mounted||el.disabled||pending)return;
 el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,el}
});
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.fly&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
 const fly=drag.fly||=create('lvDrag',$('#qwRoot'));
 fly.textContent=drag.el.textContent;fly.style.left=e.clientX+'px';fly.style.top=e.clientY+'px';
 $('#lvWork')?.classList.add('lvDrop')
});
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {fly,el}=drag;drag=null;if(!fly)return;
 fly.remove();ignore=clock()+450;
 const board=$('#lvWork');if(!board)return;
 board.classList.remove('lvDrop');
 const r=board.getBoundingClientRect();
 if(e.type==='pointerup'&&e.clientX>r.left-36&&e.clientX<r.right+36&&e.clientY>r.top-36&&e.clientY<r.bottom+65)handle('step',+el.dataset.sid,el)
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
function frame(dt,t){
 const s=scene();
 const at=time(),engaged=art.frame(games,lookup,at,s.worldW,!!s.inside,dt,t,s.layer);
 const orders=allTickets();
 courier.frame(orders,lookup,at,dt,t,engaged);
 if(t-lastPulse>245){
  lastPulse=t;
  const order=s.drill?.order;
  if(order?.stage===5&&at-order.sent>=(order.via==='buddy'?6950:2450))practice('collect',{id:order.id});
  else if(s.drill||orders.some(o=>o.patio&&o.stage===5||o.local&&(o.patio||!o.stage)))draw()
 }
 return engaged
}
function center(){
 const g=ownGame(),s=scene();
 if(g?.start&&time()-g.start<16000){
  const peer=lookup(g.a===s.uid?g.b:g.a);
  if(peer)return (s.me.x+peer.x)/2;
 }
 if(!s.inside){
   const c=spotlight();
   if(c?.patio&&c.shop===owner()&&c.stage<6){
    const x=lookup(c.guest)?.x;
    if(Number.isFinite(x)&&Math.abs(x-s.me.x)<400)return (s.me.x+x)*.5
   }
  }
 if(s.inside&&window.innerWidth<920){
    const t=spotlight(),guest=t?.local&&!t.patio&&lookup(t.guest);
    if(guest&&(!t.stage||t.stage===5)&&Math.abs(guest.x-s.me.x)<426)return (s.me.x+guest.x)*.5
  }
  if((active()||spotlight()?.stage===5)&&s.inside&&Math.abs(s.me.x-700)<370)return 700+(ctx.offset?.()[0]||0)*.65+(s.me.x-700)*.28;
 return s.me.x
}
function sample(o){
 const {joined,uid,place,guests,trial,inside}=scene();
 if(!joined&&!trial&&!inside?.localShop){showLive();return}
 if(!trial&&uid!==place&&guests.has(place)&&!spotlight()&&inside.shop.kind===o.kind){
  draft={kind:o.kind,picks:[...o.picks],color:o.a};chooseRecipe();return
 }
 dialog('House special',`<div class="lvDraft"><div>${G.draw(o.kind,o.picks,o.a)}</div><div><h3>${esc(title(o))}</h3><p>${esc(details(o))}</p></div></div><p class="sub">${inside?.localShop?'Your regulars may ask for the same order again.':trial||uid===place?'Visitors can order this recipe while you serve.':spotlight()?'Pick up your current order before ordering another.':'Visit while the shopkeeper is serving to order a sample.'}</p>`)
}
function selectLocal(id){focus=id;fold=false;draw()}
return {reset,draw,sample,trialOrder,inspect,pals,frame,center,update,ownGame,active,time,selectLocal,fast:()=>!!(games.length||tickets.some(t=>t.stage<6))};
};
