// One private cast per shopkeeper. No synthetic presence, chat or currency is sent to other players.
window.DuskRegulars=function(ctx){
'use strict';
const {data,P,lounge,get,changed,flash,draw,walkTo}=ctx;
const cast=window.DuskNeighbors;
// Each neighbor has a reason to shop and a different verdict at the mirror.
const fittings=[
 ['I’m dressing the flower stall tomorrow.','The roses and I will match!'],
 ['Something for the midnight route.','The passenger in the back will spot me now.'],
 ['Is this good for a windy pier?','I’ll show the gulls my new look.'],
 ['I’ve got a reading at the bookstore.','This belongs on a book cover.'],
 ['The stargazing club meets tonight.','Wait till the moon sees this.'],
 ['Something to wear to the seed swap?','Looks lovely next to the thyme!'],
 ['Mind if I look at the stitching?','That deserves a curtain call.'],
 ['My ferry crew has a party tonight.','Good for dancing on deck!'],
 ['I came in for the colors.','I’ll paint a self-portrait in this.'],
 ['First live show with an audience!','Perfect for my radio debut.']
];
const flow={slow:[1,33],steady:[2,18],busy:[3,9]};
const route=[0,1,0,2,3,0,1,4,2,5,6,1,7,4,8,9,3,5,7,6,9,8];
const active=v=>v.ticket&&v.ticket.stage<6;
const region=s=>s.home&&!s.trial&&(!s.inside||s.inside.id===s.home.id);
const nearest=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const list=()=>data().locals;
const spoken=(arr,v)=>arr[(v.visit+v.turn)%arr.length];
const role=i=>data().visits[i]>=5?'Old friend':data().visits[i]>=3?'Regular':'Local';
const label=v=>v.n.name+' · '+role(v.i);
let priorityUntil=0,cursor=0;
let visits=[],seq=0,next=.6,current='',turn=0,layout,layKey='',lastShop='',lastCount='';
const find=i=>visits.find(v=>v.i===i);
const present=v=>v?.a?.el.isConnected?v.a:null;
const actors=()=>visits.map(present).filter(Boolean);
function detach(v){
 if(v.a){v.a.drink?.remove();v.a.buddy?.el.remove();v.a.el.remove();v.a=null}
}
function reset(){
 visits.forEach(detach);visits=[];next=.6;current=lastShop=lastCount=layKey='';turn=0;layout=null;
}
function say(v,text,ms=3700){
 if(present(v))ctx.bubble(v.a,text,ms);
 v.words=text;v.voice=ms/1000;
}
function phase(v,name,wait=0){
 v.phase=name;v.timer=wait;v.vx=v.vy=0;
}
function appear(v,s,dt){
 if(!region(s)||v.indoor!==!!s.inside||v.phase==='gone'){detach(v);return}
 if(!present(v)){
  detach(v);
  const id='resident'+v.i;
  const look=ctx.residentLook(v.i);
  const a=v.a=ctx.actor(id,v.x,v.y,'npc',v.trying?window.DuskFit(look,v.garment.design):look,label(v));
  a.el.classList.add('dkPatron');
  a.el.insertAdjacentHTML('beforeend',window.DuskPatronArt.prop(v.i));
  a.el.style.setProperty('--dkColor',v.n.color);
  if(v.n.pet)a.buddy=ctx.actor(id,v.x+(v.x>700?-80:80),v.y+35,'theirPet',{...s.me.buddy.design,...v.n.pet},v.n.name+'’s companion');
  if(v.voice>0)ctx.bubble(a,v.words,v.voice*1000);
 }
 const a=v.a;
 const sit=v.seat&&['rest','wait','enjoy'].includes(v.phase)?v.seat:0;
 if((a.seat||0)!==sit)lounge.poseLocal(a,sit);
 a.x=v.x;a.y=v.y;a.vx=v.vx;a.vy=v.vy;
 if(v.phase==='enjoy'){
  if(!a.cup){const t=v.ticket;lounge.cupLocal(a,{kind:t.kind,picks:t.picks,color:t.color,left:4,table:false})}
 }else if(a.cup)lounge.cupLocal(a,null);
 a.el.classList.toggle('dkEating',v.phase==='enjoy');
 if(a.tag.textContent!==label(v))a.tag.textContent=label(v);
 ctx.position(a);a.el.style.setProperty('--localDir',a.dir);
 if(a.buddy)ctx.follow(a,dt);
}
function floor(s,indoor){
 if(indoor&&s.inside&&region(s)){layout=lounge.items;return layout}
 if(indoor){
  if(!layout)layout=((s.home.localShop&&P.read(s.home.shop.kind))||P.preset(s.home.shop)).items;
  return layout
 }
 if(!s.inside)return lounge.items.filter(f=>f.shop===s.home.id);
 return (s.home.plan?.items||[]).map(f=>({...f,lot:s.home.slot,x:f.x+444*s.home.slot,id:f.id+1000*s.home.slot}))
}
function seat(v,s,indoor){
 const items=floor(s,indoor),mid=indoor?700:s.home.x;
 const reserved=new Set(visits.filter(w=>w!==v&&w.indoor===indoor).map(w=>w.seat));
 if(!!s.inside===indoor){
  reserved.add(s.me.seat);
  for(const person of s.remote.values())reserved.add(person.seat)
 }
 const chairs=items.filter(f=>P.seats.includes(f.k)&&!reserved.has(f.id));
 const plants=items.filter(f=>/plant|fern|palm|flower|vine|tree|garden/i.test(f.k));
 const score=f=>{
  const dx=f.x-mid;
  const table=P.tableFor(f,items)?700:0;
  const side=v.n.side;
  const bonus=side==='left'?-dx:side==='right'?dx:side==='garden'&&plants.length?
   -Math.min(...plants.map(p=>nearest(f,p))):side==='quiet'?Math.abs(dx)*.6+f.y-650:Math.abs(dx)-f.y*.4;
  const distance=indoor&&window.innerWidth<860?2.25*Math.abs(dx):0;
  return table+bonus-distance+(f.id===v.seat?1500:0)
 };
 const best=chairs.sort((a,b)=>score(b)-score(a))[0];
 if(!best&&!indoor)return false;
 v.seat=best?.id||0;
 // Unfurnished rooms still have standing service at the counter.
 v.tx=best?.x??(850+102*visits.indexOf(v));v.ty=best?.y??600;
 if(v.ticket){v.ticket.seat=v.seat;v.ticket.patio=!indoor}
 return true
}
function enter(v,s){
 detach(v);v.indoor=true;v.x=700;v.y=820;
 if(s.home.shop.boutique){
  const rack=s.home.shop.rack;
  if(!rack.length)return leave(v,s);
  const occupied=new Set(visits.filter(w=>w!==v&&w.indoor&&['browse','fitting','mirror'].includes(w.phase)).map(w=>w.garment.slot));
  const available=rack.filter(i=>!occupied.has(i.slot));
  const items=available.length?available:rack;
  const last=data().book.find(g=>g.p===v.i&&g.garment);
  const fresh=items.filter(i=>i.sku!==last?.sku);
  const choices=fresh.length?fresh:items;
  const item=v.garment=choices[(v.i+v.visit)%choices.length];
  v.tx=446+254*item.slot;v.ty=551+v.turn%3*23;
  phase(v,'browse');say(v,fittings[v.i][0],3200);return
 }
 seat(v,s,true);phase(v,'seat');
 say(v,v.visit>=2?spoken(v.n.regular,v):spoken(v.n.hello,v),3050);
}
function leave(v,s){
 if(present(v)&&v.a.seat)lounge.poseLocal(v.a,0);
 v.seat=0;
 if(v.indoor)phase(v,'exit');
 else{v.target=Math.max(65,Math.min(4815,s.home.x-v.dir*825));phase(v,'away')}
}
function choose(){
 const d=data(),invite=list().invite;
 if(!turn)cursor=d.book.reduce((count,g)=>count+Number(!!g.walkIn),0);
 if(invite!=null&&!find(invite))return invite;
 for(let k=0;k<route.length;k++){
  const i=route[(cursor+turn+k)%route.length];
  if(!find(i))return i
 }
}
function arrive(s){
 const i=choose();if(i==null)return;
 const n=cast[i],dir=s.home.x<550?1:s.home.x>4340?-1:turn%2?-1:1;
 const visit=data().visits[i];
 const v={i,n,turn,visit,dir,x:s.home.x+dir*(turn?555:338),y:661+(turn%3)*28,indoor:false,seat:0,
  reminder:0,voice:0,a:null,ticket:null,talked:false,patio:turn%3===1};
 if(list().invite===i){list().invite=null;changed()}
 turn++;visits.push(v);phase(v,'stroll');
 next=flow[list().pace][1]*(.92+.16*Math.random());
}
function request(v,s){
 const shop=s.home.shop,kind=shop.kind;
 const d=data(),r=ctx.requestFor(v.i,['cafe','florist','bakery'].indexOf(kind));
 const prior=d.book.find(g=>g.p===v.i&&g.kind===kind);
 const usual=!!prior&&v.visit%4!==3&&!(v.visit>=5&&(v.visit-5)%4===0);
 const picks=usual?[...prior.picks]:[...r.picks];
 const t=v.ticket={local:true,index:v.i,guest:-700-v.i,shop:s.home.id,id:-1000-++seq,
  hostInside:!!s.inside,hostHere:true,present:true,stage:0,seat:v.seat,patio:!v.indoor,
  kind,picks,usual,color:usual?prior.color:v.n.color,story:r.story,reply:r.reply,talked:v.talked,
  sent:0,via:'hand',price:0};
 phase(v,'wait',17);
 say(v,usual?'My usual, please!':window.DuskGoods.menu[kind].fields[0].options[picks[0]]+', please!',4100);
 if(present(v))ctx.gesture(v.a,'wave');
 ctx.sound();draw()
}
function payment(v,s){
 const t=v.ticket;
 if(!t||t.stage!==5)return;
 t.stage=6;
 const g=ctx.localSale(t,s.home.shop);
 phase(v,'enjoy',12+v.i%5);v.sip=1.7;
 paid(v,t,g)
}
function paid(v,t,g){
 if(present(v)){
  const e=document.createElement('strong');e.className='dkPaid';
  e.innerHTML=window.DuskPatronArt.coin()+' +'+g.stars;
  v.a.el.append(e);setTimeout(()=>e.remove(),3200);
  ctx.magic(v.a,'heart',0,.5)
 }
 say(v,t.garment?'I’ll wear it home!':spoken(v.n.thanks,v));
 const rank=data().visits[v.i];
 flash(v.n.name+' paid '+g.stars+' stars'+(t.talked?' including a tip':'')+
  (rank===3?' · New regular!':rank===5?' · Old friend!':'')+(g.unlock?' · Unlocked '+g.unlock:''));
 ctx.sound(true);draw();next=Math.min(next,4)
}
function advance(v,s,dt){
 const move=(x,y,k=1)=>ctx.nextTo(v,x,y,v.n.speed*k,dt);
 const home=s.home;
 v.timer-=dt;v.voice-=dt;
 if(v.ticket){
  const t=v.ticket;
  t.hostInside=!!s.inside;
  if(t.stage===5){
   t.sent=ctx.time()-(performance.now()-t.origin);
   if(performance.now()-t.origin>=(t.via==='buddy'?5400:t.patio?1350:1700)){payment(v,s);return}
  }
 }
 if(['seat','rest','wait','enjoy'].includes(v.phase)&&v.indoor===!!s.inside){
  const a=present(v);
  if(v.changed||v.seat&&([s.me,...s.remote.values()].some(p=>p.seat===v.seat)||a&&a.seat&&a.seat!==v.seat)){
   v.changed=false;const was=v.seat;
   if(!seat(v,s,v.indoor)){
    enter(v,s);
    if(v.ticket){v.ticket.patio=false;v.ticket.seat=v.seat}
   }
   if(v.seat!==was||a?.seat&&nearest({x:v.tx,y:v.ty},v)>2){
    if(v.ticket){v.x=v.tx;v.y=v.ty;phase(v,v.ticket.stage===6?'enjoy':'wait',12)}
    else phase(v,'seat')
   }
  }
 }
 switch(v.phase){
 case 'stroll':
  if(move(home.x+v.dir*106,605)){
   phase(v,'window',1.35);
   if(present(v))ctx.gesture(v.a,'wave');
   say(v,v.visit?spoken(v.n.regular,v):spoken(v.n.hello,v),3100)
  }break;
 case 'window':
  if(v.timer<=0){
   if(!home.shop.boutique&&v.patio&&seat(v,s,false))phase(v,'seat');
   else phase(v,'door')
  }break;
 case 'door':if(move(home.x,520))enter(v,s);break;
 case 'browse':
  if(move(v.tx,v.ty,1.2)){
   phase(v,'fitting',2.25);
   say(v,'Can I try '+v.garment.name+'?',2450)
  }break;
 case 'fitting':
  if(s.inside&&v.timer<=0){
   v.trying=true;
   if(present(v)){
    ctx.dress(v.a,window.DuskFit(ctx.residentLook(v.i),v.garment.design));
    ctx.gesture(v.a,'wave');ctx.magic(v.a,'heart',0,.45)
   }
   phase(v,'mirror',4.6);say(v,fittings[v.i][1],4100)
  }break;
 case 'mirror':
  if(v.timer<=0){phase(v,'checkout');say(v,'I’ll take it!',2700)}
  break;
 case 'checkout':
  if(move(588+112*(v.turn%3),676,1.16))phase(v,'pay',1.65);
  break;
 case 'pay':
  if(s.inside&&v.timer<=0){
   const sale={index:v.i,garment:v.garment,talked:v.talked,story:fittings[v.i][0],reply:fittings[v.i][1]};
   const g=ctx.localSale(sale,home.shop);
   v.trying=false;phase(v,'showOff',7);
   if(present(v)){ctx.dress(v.a,ctx.residentLook(v.i));ctx.gesture(v.a,'dance')}
   paid(v,sale,g)
  }break;
 case 'showOff':
  if(v.timer<=0){say(v,spoken(v.n.bye,v));leave(v,s)}
  break;
 case 'seat':
  if(move(v.tx,v.ty,1.22))phase(v,'rest',1.4);
  break;
 case 'rest':if(v.timer<=0)request(v,s);break;
 case 'wait':
  if(v.timer<=0){
   v.timer=26+v.i;
   if(present(v)&&v.voice<=0)say(v,v.n.wait[v.reminder++%2],3400)
  }break;
 case 'enjoy':
  v.sip-=dt;
  if(v.sip<0){
   if(present(v))lounge.action(v.a,'sip');
   v.sip=4.3
  }
  if(v.timer<=0){
   say(v,spoken(v.n.bye,v));leave(v,s);
   if(present(v))ctx.gesture(v.a,'wave')
  }break;
 case 'exit':
  if(move(700,828,1.15)){
   detach(v);v.indoor=false;v.x=home.x;v.y=525;leave(v,s)
  }break;
 case 'away':if(move(v.target,693))phase(v,'gone');break
 }
}
function frame(dt){
 const s=get();
 if(!s.mounted||!s.me||document.hidden||s.paused)return;
 if(!s.home||s.trial){
  if(current)reset();
  return
 }
 const shop=s.home.shop;
 const key=s.home.id+'-'+(shop.boutique?'boutique-'+(shop.rack||[]).map(i=>i.slot+':'+i.sku).join(','):shop.kind);
 if(key!==current){reset();current=key}
 if(shop.boutique&&!shop.rack?.length)return;
 if(!region(s)){
  for(const v of visits){
   detach(v);
   if(v.ticket?.stage===5&&performance.now()-v.ticket.origin>=(v.ticket.via==='buddy'?5400:1700))payment(v,s)
  }
  return
 }
 if(layKey!==lounge.items||lastShop!==s.home.slot){
  layKey=lounge.items;lastShop=s.home.slot;
  for(const v of visits)v.changed=true
 }
 const opts=list(),capacity=flow[opts.pace][0];
 const liveGuest=servingPlayers()||s.joined&&(s.inside?s.remote.size:s.travelers>1||[...s.remote.values()].some(a=>a.seat&&Math.floor(a.seat/1000)===s.home.slot));
 if(!liveGuest&&opts.open&&(s.inside||Math.abs(s.me.x-s.home.x)<960||opts.invite!=null)){
  next-=dt;
  if((next<=0||opts.invite!=null&&!find(opts.invite))&&visits.filter(v=>!['exit','away','enjoy'].includes(v.phase)).length<capacity&&visits.length<capacity+2)arrive(s)
 }
 for(const v of visits){
  advance(v,s,dt);
  appear(v,s,dt)
 }
 visits=visits.filter(v=>v.phase!=='gone');
 const count=visits.filter(active).length;
 const badge=count+'-'+data().stars+'-'+opts.open;
 if(lastCount!==badge){
  const b=document.querySelector('.dkBook');
  if(b){
   b.classList.toggle('dkWaiting',!!count);
   b.querySelector('span').textContent='Regulars'+(data().stars?' · '+data().stars+'★':'');
   b.title=opts.open?(count?count+' waiting':'Meet the locals'):'Arrivals paused'
  }
  lastCount=badge
 }
}
// When a traveler orders across a doorway they may not be in our scene.
 // Give them the counter and keep the locals at their tables until it frees up.
 function playerOrder(){
  priorityUntil=performance.now()+22000
 }
 function servingPlayers(){return get().joined&&performance.now()<priorityUntil}
 function orders(){
 const s=get();
 if(!region(s)||!s.mounted)return [];
 return visits.filter(v=>active(v)&&(!servingPlayers()||v.ticket.stage>0||v.selected)||v.ticket?.stage===6&&v.ticket.via==='buddy'&&performance.now()-v.ticket.origin<8500).map(v=>v.ticket)
}
function send(op,args,now){
 const v=visits.find(v=>v.ticket?.id===args.id);
 if(!v||!active(v))return;
 const t=v.ticket,s=get(),me=s.me;
 if(!region(s))return;
 const nearby=!v.indoor&&!s.inside&&nearest(me,v)<162&&!me.seat;
 if(op==='cancel'&&t.stage<5){
  t.stage=7;say(v,spoken(v.n.bye,v));leave(v,s);next=Math.min(next,6);return
 }
 if(op==='accept'&&t.stage===0&&(v.indoor?s.inside:nearby)){
  t.stage=1;
  ctx.bubble(me,'Coming right up!',2350);
  if(s.inside){const [x,y]=lounge.offset;walkTo(574+x,546+y)}
 }else if(op==='step'&&s.inside&&t.stage===args.step&&t.stage>=1&&t.stage<=3){
  t.stage++;me.gesture='wave';me.until=s.worldTime+1100;
 }else if(op==='hand'&&t.stage===4&&(v.indoor?s.inside:args.via==='buddy'?s.inside:nearby)){
  t.stage=5;t.sent=now;t.origin=performance.now();t.via=args.via||'hand';t.pet=me.buddy.design;
  ctx.bubble(me,t.via==='buddy'?'Off you go!':'For you ♡',1800);
  if(v.indoor)walkTo(Math.max(92,Math.min(1300,v.x+(v.x>700?-93:93))),Math.min(785,v.y+56));
 }else return;
 ctx.sound(t.stage===5)
}
function inspect(i){
 const v=find(i);if(!v)return null;
 const t=v.ticket,loc=v.indoor?'Inside':'Patio';
 const status=({stroll:'Walking over',window:'Window shopping',door:'Coming in',seat:v.seat?'Finding a seat':'At the counter',
 browse:'Browsing displays',fitting:'Trying on',mirror:'At the mirror',checkout:'Ready to buy',pay:'Checking out',showOff:'Wearing '+v.garment?.name,
 rest:v.seat?'Settling in':'Reading the menu',wait:t?.stage===5?'Being served':t?.stage?loc+' · Preparing':loc+' · Waiting',
 enjoy:v.ticket?.kind==='cafe'?'Sipping coffee':v.ticket?.kind==='florist'?'Admiring flowers':'Having a bite',exit:'Heading out',away:'Walking home'})[v.phase];
 const sameScene=!!present(v);
 return {status,hasOrder:!!active(v),canTalk:sameScene&&!['exit','away'].includes(v.phase),sameScene}
}
function talk(i,j){
 const v=find(i);
 if(!v||!inspect(i)?.canTalk||!v.n.chat[j])return '';
 v.talked=true;
 if(active(v)){v.ticket.talked=true;draw()}
 const text=v.n.chat[j].reply;
 say(v,text,5600);
 if(present(v))ctx.magic(v.a,'heart');
 return text
}
function focus(i){
 const v=find(i),s=get();
 if(!v){ctx.come();return}
 if(!region(s)){ctx.come();return}
 if(active(v)){
  v.selected=true;ctx.focusTicket(v.ticket.id);
  if(v.ticket.stage>=1&&v.ticket.stage<=3){if(!s.inside)ctx.enterHome();return}
  if(v.ticket.stage===4&&s.inside)return;
  if(v.ticket.patio){ctx.goOut(v.ticket);return}
 }
 if(v.indoor&&!s.inside)ctx.enterHome();
 else if(!v.indoor&&s.inside)ctx.goOut();
 else walkTo(v.x+(v.x>700?-88:88),Math.min(746,v.y+65))
}
const book=window.DuskRegularBook({residentLook:ctx.residentLook,style:ctx.style,
 esc:ctx.esc,show:ctx.show,close:ctx.close,icon:ctx.icon,flash,data,inspect,talk,focus,come:ctx.come,
 toggle(){list().open=!list().open;next=1;changed()},
 pace(value){if(Object.hasOwn(flow,value)){list().pace=value;next=Math.min(next,flow[value][1]/3);changed()}},
 invite(i){if(!cast[i])return;list().invite=i;list().open=true;next=0;changed()}
});
return {frame,orders,actors,playerOrder,lookup:id=>present(find(-700-id)),get owner(){const s=get();return s.home?.id??s.uid},send,book,reset};
};
