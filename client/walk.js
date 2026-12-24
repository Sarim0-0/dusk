window.DuskWalk=function(ctx){
'use strict';
const {api,live,street,esc,icon,show,close,flash,btn,sound,changed,data,setPage,active}=ctx;
const $=s=>document.querySelector(s),clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n)),now=()=>performance.now();
const modal=()=>!!$('#sheet[open]');
const ui=(name,label,sym='',id='',cls='')=>`<button type="button" data-q="${name}" data-value="${esc(id)}" class="${cls}" aria-label="${esc(label)}" title="${esc(label)}">${sym?icon(sym,20):''}<span>${esc(label)}</span></button>`;
const action=(key,label,sym,id)=>ui(key,label,sym,id,'primary');
const tip=(txt)=>`<p class="sub">${txt}</p>`;
const dialog=(title,body)=>show('walkDialog',title,body);
const town=[
 ['bakery','Bun & Bloom','#aa714d','#a34643','#6d3840'],
 ['cafe','Stargazer','#6f5f80','#6c5293','#4a304b'],
 ['post','Moonpost','#ac7058','#a24348','#66383e'],
 ['tailor','Velvet Thread','#725c81','#673363','#57364b'],
 ['florist','Wild Thyme','#ad7067','#bf5674','#713e4e'],
 ['cafe','Moonbeam','#ae6650','#20645f','#61333b'],
 ['bakery','Honeycrumb','#c18049','#bc5a36','#6e3c38'],
 ['music','Blue Note','#516783','#334173','#42354e'],
 ['cafe','Cloud Nine','#80687f','#584172','#56334b'],
 ['florist','Fern & Fig','#79906a','#35726b','#624537'],
 ['bakery','Daybreak','#b07b50','#bc7339','#613932']
];
let crowd={},nextShelf=0,invitePending=false,seenSale=0;
const townShop=([kind,name,wall,awning,wood],i)=>({kind,name,wall,awning,wood,trim:'#ffdf99',lights:true,stripe:true,plant:true,emblem:['star','leaf','heart','moon'][i%4]});
const spaces=[5,4,6,1,9,0,10,8],at=i=>222+i*444;
const poses={wave:'Wave',heart:'Heart',dance:'Dance',sit:'Sit',cheer:'Cheer',jump:'Hop',lantern:'Lantern',pet:'Pat'};
const glyph={wave:'Hand',heart:'Heart',dance:'Music2',sit:'Armchair',cheer:'Stars',jump:'Rabbit',lantern:'Lamp',pet:'PawPrint'};
const greetings={wave:'Hello!',heart:'♡',dance:'♫',sit:'Taking a break',jump:'Hop!',cheer:'Hooray!',lantern:'Make a wish',pet:'Good buddy!',bell:'Ding!'};
const defaults={skin:'#f3b98c',hair:'#5e3338',accent:'#f5b545',coat:'#2d9092',cut:1,hat:1};
const looks=()=>window.DuskStyle.clean(api.data.walkLook||defaults);
const streetStyles=[
   ['#d59070','#4a2d33','#ba5369','#ffd594',0,4],['#f8cba2','#6d433b','#6773b8','#ffcb71',2,3],
   ['#a7624d','#352538','#af6940','#ffe6a4',3,0],['#ffca99','#aa5a38','#29556a','#d997ae',1,2]
  ];
const passers=['Nia','Pipkin','Rin','Beau'].map((name,i)=>{
 const [skin,hair,coat,accent,cut,hat]=streetStyles[i];return {name,look:{skin,hair,coat,accent,cut,hat}}
});
const localPeople=[...window.DuskNeighbors,...passers];
const residentLook=i=>{
 if(api.data.localLooks?.[i])return window.DuskStyle.clean(api.data.localLooks[i]);
 const latest=i<10&&data().book.find(g=>g.p===i&&g.garment);
 return latest?window.DuskFit(localPeople[i].look,latest.garment):localPeople[i].look
};
const publicPet=()=>Object.fromEntries('animal pattern accessory headwear glasses fur mark bib ear eyes eye2 accent metal hatColor earSize eyeSize tailSize blush whiskers'.split(' ').map(k=>[k,api.data.pet[k]]));
const worldName=()=>lane?'Lantern Quay · '+(lane+1):'Lantern Quay';
const slotName=()=>inside?inside.shop.name:worldName();
const sceneID=()=>inside?inside.id:-lane*100;
let mounted=false,stage,root,ground,actorLayer,outside,inner,me,pet,inside=null,streetX=2442,streetY=654,lane=0,more=false;
let doors=[],remoteShops=[],scale=1,cam=0,offY=0,width=0,height=0,worldW=4884,frame=0,last=0;
let target=null,held=new Set(),joystick=null,fetching=null,remote=new Map(),npcs=[],status='',ready=false,uid=0;
let joined=false,session='',tick=0,joinNeeded=false,nextBeat=0,heartbeat=false,nextList=0,dirLoading=false;
let act='',say='',lastChat=-9999,destination=0,effectUntil=0,playing=false,audio,epoch=0,transition=0,worldTime=0;
let lastPrompt='',watching=null,emoteTime=0,lastPair=0,seenShow=0;
const input=()=>{held.clear();joystick=null;target=null;watching=null;if(me){me.vx=me.vy=0}};
let myShopOpen=false,publicShop=null,hosts=[];
const P=window.DuskParlor({icon,esc,sound,flash,request,recipes:()=>data().recipes});
let previewFront=null,homeLane=0,doorKey='',pendingSeat=0;
const T=window.DuskTerrace({P,esc,icon,flash,sound,request});
async function designFront(){
 if(T.editing||P.editing)return;
 const ticket=epoch;close();input();goal(null);
 try{
  if(live&&!ready)await directory();
  const publish=!!(live&&uid&&(myShopOpen||inside?.id===uid));
  const state=publish?await request('front',{shop:uid}):null;
  if(!mounted||ticket!==epoch)return;
  if(state?.login)throw Error('Reload the market to publish.');
  const d=data(),shop=state?.shop||d.shops[d.index];
  T.open({id:uid,shop,rev:state?.rev||0,publish,layout:previewFront?.plan||state?.layout,
   trial:(shop,plan)=>{
    if(joined)disconnect();
    previewFront={shop,plan};visitFront(5);
    flash('Private patio · Go live to return to the shared street.')
   },
   published:r=>{
    previewFront=null;homeLane=r.homeLane??homeLane;
    const row=remoteShops.find(s=>s?.id===uid);if(row)row.front={rev:r.rev,layout:r.layout};
    if(!inside)gotoPatio();else{drawDoors();directory()}
    flash('Storefront published on block '+(homeLane+1)+'.')
   }
  })
 }catch(e){flash(e.message)}
}
function visitFront(slot){
 close();input();
 if(inside){inside=null;sceneChange()}
 if(me.seat)lounge.leave();
 drawDoors();
 me.x=streetX=at(slot)+42;me.y=streetY=685;
 pet.x=me.x+87;pet.y=me.y+14;camera(1);lastPrompt='';pulseSoon()
}
async function gotoPatio(){
 if(drill)finishDrill();
 previewFront=null;close();
 if(homeLane!==lane){switchLane(homeLane);await directory()}
 let d=doors.find(s=>s.id===uid);
 if(!d){await directory();d=doors.find(s=>s.id===uid)}
 if(d)visitFront(d.slot);else{drawDoors();flash('Reopen the market map to find your shop.')}
}
function switchLane(n){
 if(drill)finishDrill();
 if(inside)back();
 if(me?.seat)lounge.leave();
 previewFront=null;lane=n;more=false;remoteShops=[];doorKey='';streetX=2442;streetY=675;
 drawDoors();resetCast();hud()
}
function restoreStreet(){
 if(drill){finishDrill();return}
 if(!previewFront)return;
 input();previewFront=null;drawDoors();lastPrompt='';pulseSoon()
}
function placeLots(force=false){
 if(inside||!me||!actorLayer||!mounted)return;
 const key=JSON.stringify([lane,doors.map(d=>[d.id,d.front?.rev,d.plan?.items])]);
 if(!force&&key===doorKey)return;
 doorKey=key;lounge.pavement(T.globalItems(doors));lastPrompt=''
}
// Patio service uses the same door and walking controls as normal street visits.
let drill=null;
function tableSpot(t){
 const slot=Math.floor(t.seat/1000),door=doors[slot];
 if(!door||door.id!==t.shop||!door.plan)return;
 const seat=door.plan.items.find(f=>f.id===t.seat%1000);if(!seat)return;
 const list=door.plan.items.map(f=>({...f,lot:slot}));
 const table=P.tableFor({...seat,lot:slot},list),tables=list.filter(f=>P.tables.includes(f.k));
 const number=1+tables.findIndex(f=>f.id===table);
 return {x:444*slot+seat.x,y:seat.y,door,label:number?'Table '+number:'Lounge'}
}
function findGuest(t){
 close();
 const spot=tableSpot(t);
 if(!spot||inside){flash('Waiting for the current patio layout.');directory();return}
 const {x,y,door}=spot;
 const side=x<door.x?-1:1;
 // Stand beside the chair, leaving the tabletop in view.
 let px=x+side*86;
 if(Math.abs(px-door.x)>279||px<60||px>4824)px=x-side*85;
 px=clamp(px,door.x-209,door.x+209);
 const py=clamp(y+(Math.abs(px-x)<70?102:70),561,722);
 if(Math.hypot(me.x-px,me.y-py)>1180){me.x=door.x;me.y=546;camera(1)}
 walkTo(px,py,()=>{me.dir=x<me.x?-1:1;pulseSoon();counter.draw()})
}
async function serviceOutside(t){
 close();
 if(!inside){if(t)findGuest(t);return}
 const current=inside;
 const leaveDoor=async()=>{
  if(!mounted||inside!==current)return;
  if(!drill&&homeLane!==lane){
   lane=homeLane;remoteShops=[];drawDoors();await directory()
  }
  if(!mounted||inside!==current)return;
  const door=doors.find(d=>d.id===current.id);
  streetX=door?.x||current.x;streetY=547;
  back();if(t)findGuest(t);else walkTo(streetX+108,645)
 };
 walkTo(700,787,leaveDoor)
}
const homeDoor=()=>doors.find(d=>d.localShop||uid>0&&d.id===uid);
async function welcome(){
 close();
 if(inside?.trial||inside&&!inside.localShop&&inside.id!==uid)back();
 restoreStreet();
 if(joined&&!myShopOpen)disconnect();
 const block=myShopOpen&&!fashion.local()?homeLane:0;
 if(block!==lane){switchLane(block);await directory()}
 if(!homeDoor()&&live)await directory();
 const d=homeDoor();
 if(!d){flash('Still finding a spot for your shop.');return}
 if(!inside)travel(d);else flash('You’re in your shop. Tap a local to say hello.')
}
function serviceInside(){
 close();const d=drill?doors.find(o=>o.id===-112):homeDoor();
 if(!d){gotoPatio();return}
 travel(d)
}
function finishDrill(){
 if(!drill)return;
 close();drill=null;previewFront=null;inside=null;drawDoors();sceneChange();directory()
}
async function practicePatio(){
 close();input();
 const ticket=epoch,local=data(),sample=local.shops[local.index];
 let shop=previewFront?.shop||sample,plan=previewFront?.plan;
 if(!plan&&myShopOpen&&live&&uid){
  try{const r=await request('front',{shop:uid});if(r.shop){shop=r.shop;plan=r.layout}}catch{}
 }
 if(!mounted||ticket!==epoch)return;
 if(joined)disconnect();
 plan=plan||T.draftFor(shop.kind)||T.preset(shop);
 if(!plan.items.some(f=>P.seats.includes(f.k))){plan=T.preset(shop);flash('Using a sample patio with seats for practice.')}
 const seat=plan.items.find(f=>P.seats.includes(f.k));
 drill={seat:5000+seat.id,shop,order:null};
 previewFront={shop,plan};inside=null;streetX=at(5)+98;streetY=678;
 drawDoors();sceneChange()
}
const lounge=window.DuskLounge({
 P,get:()=>({mounted,me,uid,remote,inside,doors,scene:sceneID(),joined,session,layer:actorLayer,trial:inside?.trial||!!drill,
  goods:data().received||[],current:data().shops[data().index],published:live&&myShopOpen,
  get locals(){return locals.actors()},owns:inside?.localShop||inside?.trial||inside?.id===uid}),
 icon,esc,request,show,close,flash,sound,walkTo,magic,bubble,perform,beat:pulseSoon,
 halt:()=>{input();goal(null)},trial:practice,front:designFront,inviteWalkers,copyPatio:copyInvite,visit:n=>travel(doors[n]),live:showLive,interact,chime,seatChange:()=>counter.draw(),sample:o=>counter.sample(o)
});
const boutiqueScene=()=>window.DuskBoutiqueScene(inside.shop,inside.shop.rack,inside.localShop||inside.id===uid);
const fashion=window.DuskFashion({api,esc,icon,show,close,flash,request,live,data,looks,
 get:()=>({mounted,me,joined,uid,inside,homeLane}),
 wear:o=>{
  api.data.walkLook=o;
  if(me&&mounted){dress(me,o);magic(me,'heart');pulseSoon()}
  api.saveMarketNow()
 },
 redraw(){
  if(!mounted)return;
  if(inside?.localShop&&inside.shop.boutique){
   inside.shop=fashion.face();inner.innerHTML=boutiqueScene();hud()
  }
  drawDoors()
 },
 async visit(mode){
  close();if(!mounted)return;
  if(mode==='local'&&joined)disconnect();
  drill=null;previewFront=null;inside=null;destination=0;
  if(mode==='local'&&lane!==0){lane=0;remoteShops=[]}
  drawDoors();sceneChange();
  await directory();if(!mounted||inside)return;
  if(mode==='public'&&lane!==homeLane){switchLane(homeLane);await directory()}
  if(mode==='street'||!mounted||inside)return;
  const d=mode==='local'?doors.find(d=>d.localShop):doors.find(d=>d.id===uid);
  if(d?.shop.boutique)await enter(d);
  else if(mode==='public'&&uid)await enter({id:uid,local:false,x:me.x});
  else flash('Still finding your storefront. Reopen Clothing shop to try again.')
 }
});
const locals=window.DuskRegulars({residentLook,dress,style:wardrobe,
 P,esc,icon,show,close,flash,changed:api.saveMarketNow,sound,data,requestFor:ctx.requestFor,localSale:ctx.localSale,
 get:()=>({mounted,inside,me,uid,home:homeDoor(),joined,remote,trial:!!(previewFront||drill||inside?.trial),
  paused:P.editing||T.editing,worldTime,travelers:crowd[uid]||0}),
 actor,position,nextTo,follow,bubble,magic,gesture,lounge,walkTo,spot:tableSpot,draw:()=>counter.draw(),
 time:()=>counter.time(),focusTicket:id=>counter.selectLocal(id),enterHome:serviceInside,goOut:serviceOutside,come:welcome
});
const counter=window.DuskService({locals,
 scene:()=>({mounted,inside,trial:!!inside?.trial||!!drill,joined,session,place:sceneID(),uid,me,guests:remote,layer:actorLayer,worldW,doors,drill,petName:api.data.pet.name,homeLane,lane}),
 spot:tableSpot,outside:serviceOutside,inside:serviceInside,endPractice:finishDrill,patioPractice:practicePatio,
 show,close,esc,icon,sound,flash,request,street,bubble,magic,offset:()=>lounge.offset,walkTo:(x,y)=>{
   if(lounge.seat())return;
   const [dx,dy]=lounge.offset;
   walkTo(x+dx,y+dy)
 },pulseSoon,showLive,
 copy:copyInvite,clearFetch:()=>{fetching=null;lounge.recall();goal(null)},hosts:liveShops
});
const chairCall='Pull up a chair!';
let patioStop=0;
function inviteWalkers(){
 if(!me?.seat||inside||!joined)return;
 if(worldTime-lastChat<3100){flash('Give your last message a moment.');return}
 lastChat=worldTime;say=chairCall;perform('wave');pulseSoon()
}
function streetStop(){
 return patioStop||doors[Math.floor((me?.x||2442)/444)]?.id||0
}
function meetPatio(){
 if(!patioStop||inside)return;
 const dest=doors.find(d=>d.id===patioStop);
 if(dest)visitFront(dest.slot);
 else flash('That patio moved. Check the market map.');
 patioStop=0;
}
function streetLife(){
 const boat=(x,y,i)=>`<div class="tfBoat" style="left:${x}px;top:${y}px;--tfDelay:-${i*7}s">
 <svg viewBox="0 0 94 68" fill="none" aria-hidden="true" stroke-linejoin="round">
 <ellipse cx="47" cy="51" rx="44" ry="4" fill="#251635" opacity=".63"/>
 <path d="M14 55h20m7 0h24m-41 5h18m6 0h19M32 64h18" stroke="#ffbe78" opacity=".74" stroke-width="2" stroke-linecap="round"/>
 <circle cx="46" cy="22" r="19" fill="#ff9659" opacity=".25"/><ellipse cx="46" cy="22" rx="10" ry="14" fill="#ffbd56" stroke="#70353a" stroke-width="2"/>
 <ellipse cx="46" cy="23" rx="5" ry="12" fill="#fff3a3"/><path d="M38 9h16m-14 26h12" stroke="#56283c" stroke-width="4" stroke-linecap="round"/>
 <path d="M5 28L35 38 76 34 88 26 72 49H21Z" fill="${i%2?'#ca7370':'#569993'}" stroke="#39233b" stroke-width="2"/>
 <path d="M6 29L36 40 23 48M88 26 64 40 70 48M25 48L47 35 68 48" fill="#ffdd9e" stroke="#732e48" stroke-width="1.5"/></svg></div>`;
 return '<div class="tfHarbor" aria-hidden="true">'+Array.from({length:7},(_,i)=>boat(690*i+140,789+i%3*11,i)).join('')+'</div>'
}
function copyInvite(){
 const url=location.origin+'/?walk='+lane+(inside?'&place='+inside.id:'&terrace='+streetStop());
 if(!navigator.clipboard){dialog('Meet here',`<input readonly value="${esc(url)}">`);return}
 navigator.clipboard.writeText(url).then(()=>flash('Meet-up link copied.')).catch(()=>dialog('Meet here',`<input readonly value="${esc(url)}">`));
}
async function liveShops(){
 if(!live||!uid){showLive();return}
 const ticket=epoch;
 try{
   const r=await request('directory',{lane});
   if(ticket!==epoch||!mounted)return;
   hosts=r.hosts||[];
   const list=hosts.filter(h=>h.id!==uid);
   dialog('Serving now',list.length?`<p>Take a seat outside or visit a counter to place an order.</p><div class="dlPlaces">${list.map(h=>`<div><b>${esc(h.name)}</b><small>${h.outside?'On the patio':'At the counter'} · Block ${h.lane+1}</small><div class="actions">${ui('visitPatio','Find a seat','Armchair',h.id,'primary')}${h.outside?'':ui('toHost','Go inside','HouseHeart',h.id,'outline')}</div></div>`).join('')}</div>`:`<p>No other shopkeepers are serving right now. You can browse shelves or practice with a local guest.</p><div class="actions">${ui('shops','Visit shops','HouseHeart','','outline')}${action('patioTrial','Practice patio service','PawPrint')}</div>`)
 }catch(e){flash(e.message)}
}
async function reachPatio(id){
 const h=hosts.find(h=>h.id===id);
 if(!h)return;
 close();if(drill)finishDrill();
 if(previewFront)restoreStreet();
 if(lane!==h.lane)switchLane(h.lane);
 if(inside)back();
 await directory();
 const d=doors.find(d=>d.id===id);
 if(!mounted||!d){flash('This shop just moved. Check Serving now.');return}
 visitFront(d.slot);
 if(!joined)showLive();else lounge.showSeats(0,d.slot)
}
function runShop(){
 if(drill){dialog('Patio practice',tip('Mira is waiting outside. Visit the table, prepare the order indoors and choose who brings it back.')+'<div class="actions">'+action('done','Keep practicing','Coffee')+ui('restore','End practice','X','','outline')+'</div>');return}
 if(fashion.local()||myShopOpen&&publicShop?.boutique)return fashion.open();
 const d=data(),own=inside?.id===uid&&uid>0,shop=own?inside.shop:publicShop||d.shops[d.index];
 dialog('Run your shop',`<div class="actions">${action('fashion','Clothing shop','Layers')}</div>${tip('Design clothes, dress mannequins and open a boutique.')}<div class="lvHostIntro">${window.DuskGoods.draw(shop.kind,[0,1,0],shop.awning)}<div><h3>${esc(shop.name)}</h3>${tip('Take custom orders in person. Each pickup earns one stamp, or you can treat your guest.')}</div></div>`+
 (live?`<div class="actions">${myShopOpen||own?action('shift',own&&joined?'Back to service':'Work live shift','HouseHeart'):action('mine','Open my shop','HousePlus')}${myShopOpen?ui('mine','Manage shop','Gift','','outline'):''}</div>`:
 tip('Go online to serve other travelers.'))+
 `<div class="actions">${action('welcome','Serve locals','Coffee')}${ui('regulars','Regulars','BookHeart','','outline')}</div>${tip('Locals drop in on their own. Earn stars, get to know them and remember their usuals.')}<div class="actions">${ui('furnish','Decorate interior','Armchair','','outline')}${ui('front','Design storefront','Palette','','outline')}${myShopOpen?ui('patio','Serve patio','Coffee','','outline'):''}</div><h3>Practice in private</h3>${tip('Serve Pip in your local shop. Practice uses no stamps and leaves live mode.')}<div class="qwGroup">${ui('patioTrial','Practice patio service','PawPrint','','outline')}${ui('trial','Practice shift','Coffee','','outline')}${ui('counter','Design & solo orders','Palette','','outline')}${!live?ui('live','Play online','Waypoints','','outline'):''}</div>`)
}
async function work(id){
 close();
 if(inside&&inside.id!==id)back();
 if(!inside)await enter(doors.find(d=>d.id===id)||{id,local:false,x:me.x});
 if(mounted&&inside?.id===id&&!joined)showLive()
}
function practice(){
 if(drill)finishDrill();
 close();if(joined)disconnect();if(inside)back();
 const d=data();
 enter({id:-112,x:me.x,local:true,trial:true,shop:d.shops[d.index]})
}

function drawDoors(){
 const slots=town.map((t,i)=>({id:-101-i,shop:townShop(t,i),local:true,x:at(i),slot:i}));
 remoteShops.forEach((d,i)=>{if(d&&spaces[i]!==undefined)slots[spaces[i]]={...d,local:false,x:at(spaces[i]),slot:spaces[i]}});
 // A private storefront is visible only while exploring solo. Keep all live
 // addresses intact, even when the block's usual storefronts are full.
 if(!joined&&(!myShopOpen||fashion.local())&&!previewFront&&lane===0&&(!live||ready||fashion.local())){
  const i=(uid&&slots.find(d=>d.id===uid)||{}).slot??[5,4,6,3,7,2].find(i=>slots[i].local&&remoteShops[spaces.indexOf(i)]!==null);
  if(i!=null)slots[i]={id:-113,local:true,localShop:true,slot:i,x:at(i),shop:fashion.local()?fashion.face():data().shops[data().index]}
 }
 if(previewFront)slots[5]={id:-112,local:true,preview:true,x:at(5),slot:5,shop:previewFront.shop};
 slots.forEach(d=>{
  d.visitors=crowd[d.id]||0;d.serving=hosts.some(h=>h.id===d.id);
  const blocked=d.local&&remoteShops[spaces.indexOf(d.slot)]===null;
  const style=[0,1,0,4,5,2,3,4,2,1,0][d.slot];
  d.plan=d.localShop?(T.draftFor(d.shop.kind)||T.preset(d.shop)):d.preview?previewFront.plan:blocked?null:d.front?.layout||T.preset(d.shop,d.local?style:-1);
  if(d.shop.boutique&&d.plan)d.plan={...d.plan,title:d.shop.name,caption:d.shop.tag.slice(0,36),awning:d.shop.awning};
  if(d.local&&!d.localShop&&!d.preview&&d.plan){
   // All unclaimed town terraces share the same default seating geometry.
   d.plan.items=d.plan.items.filter(f=>f.id<=3||!P.seats.includes(f.k)&&!P.tables.includes(f.k));
   if(d.slot===6)d.plan.items.push({ ...T.preset(d.shop,0).items.find(f=>f.k==='sandwich'),id:18,x:370,y:598 });
  }
 });
 const el=$('#qwDoors');if(!el)return;
 for(const d of slots){
   const i=d.slot;
   if(JSON.stringify(doors[i])===JSON.stringify(d)&&el.children[i])continue;
   let item=el.children[i];
   if(!item){item=document.createElement('button');item.className='qwFront';el.append(item)}
   item.dataset.shop=i;item.style.left=(d.x-210)+'px';
   item.setAttribute('aria-label','Enter '+d.shop.name+(d.localShop?' · Your shop':d.local?' · Town shop':' · Player shop '+d.id));
   item.innerHTML=T.facade(d.shop.boutique?{...d.shop,kind:'tailor'}:d.shop,d.plan,i)+(d.localShop?'<span class="dkMine">Your shop · Local</span>':d.preview?'<span class="qwReal">Private preview</span>':d.local&&!d.visitors?'':`<span class="qwReal">${icon('HouseHeart',16)} ${d.local?'':(d.id===uid?'Your shop':'Shop '+d.id)+' · '+d.stock+(d.shop.boutique?' designs':' on shelf')}${d.serving?' · Serving now':''}${d.visitors?(d.local?'':' · ')+d.visitors+' inside':''}</span>`);
 }
 doors=slots;placeLots();
}
function build(){
 root=api.main;
 root.innerHTML=`<div id="qwRoot">
 <div id="qwStage" role="region" aria-label="Walkable market">
 <div id="qwCamera">
 <div id="qwOut"><canvas id="qwGround"></canvas><div id="qwDoors"></div>${window.quayTrim()}<div id="qwWind"></div>${streetLife()}</div>
 <div id="qwIn" hidden></div>
 <div id="qwActors"></div><div id="qwMagic"></div><div id="qwGoal" hidden></div></div>
 <div id="qwJoy" hidden><i></i></div><div id="qwDust"></div>
 </div>
 <div class="qwTop">
 <div class="qwCluster"><button data-q="map" class="qwLocation" aria-label="Market map">${icon('MoonStar',30)}<div><b id="qwTitle"></b><small id="qwLoc"></small></div>${icon('ChevronDown',15)}</button>${ui('live','Go live','Waypoints','','qwPresence')}${ui('regulars','Regulars','BookHeart','','dkBook')}</div>
 <div class="qwCluster qwRight">${ui('run','Run shop','HousePlus','','lvRun')}${ui('counter','Counter','Coffee')}${ui('shops','Visit shops','HouseHeart')}${ui('menu','Menu','Menu','','qwIcon')}</div></div>
 <div class="qwBottom">
 <div id="qwPrompt"></div>
 <div class="qwDock">${ui('wardrobe','Style','Palette')}${ui('emotes','Emotes','Hand')}${ui('pet','Buddy','PawPrint')}${ui('chat','Say hi','MessageCircleHeart')}${ui('map','Map','Waypoints')}${ui('sound','Sound','AudioLines')}</div>
 </div>
 <div id="qwTip" class="qwHint">Click to walk · Tap a chair to sit · E to enter</div>
 ${window.duskAccount.chip()}
 <div id="qwHelp">${ui('help','Help','CircleHelp','','qwIcon')}</div>
 </div>`;
 stage=$('#qwStage');ground=$('#qwCamera');outside=$('#qwOut');inner=$('#qwIn');actorLayer=$('#qwActors');
 window.drawQuay($('#qwGround'));
 $('#qwDust').innerHTML=Array.from({length:32},(_,i)=>`<i style="left:${(i*31)%101}%;top:${(i*59)%82+8}%;--d:${(i%6)+6}s;animation-delay:-${i%9}s"></i>`).join('');
 $('#qwWind').innerHTML=Array.from({length:25},(_,i)=>`<i style="left:${i*200}px;top:${789+i%5*21}px;animation-delay:-${i%7}s"></i>`).join('');
 if(matchMedia('(pointer:coarse)').matches)$('#qwTip').textContent='Tap to walk · Hold & drag to steer · Tap a door to enter';
 me=null;doors=[];drawDoors();resize();
 stage.addEventListener('pointerdown',pointerDown);
 stage.addEventListener('pointermove',pointerMove);
 stage.addEventListener('pointerup',pointerEnd);
 stage.addEventListener('pointercancel',pointerEnd);
 stage.addEventListener('lostpointercapture',pointerEnd);
}
function hud(){
 if(!mounted)return;
 $('#qwTitle').textContent=slotName();
 $('#qwLoc').textContent=inside?(inside.trial?'Private practice':inside.localShop?'Your shop · Local':inside.local?'Town shop':inside.id===uid?'Your shop':'Shop '+inside.id):'Market map';
 const button=$('.qwPresence');
 const n=remote.size+1;
 button.classList.toggle('online',joined&&status==='live');
 button.querySelector('span').textContent=joined?(status==='live'?`${n} here`:status==='lag'?'Retrying…':'Joining…'):'Go live';
 button.title=button.ariaLabel=joined?'Live players and privacy':'Join live players';
}
function placement(){
 worldW=inside?1400:4884;
 const natural=height/900;
 scale=inside?Math.max(natural*.80,Math.min(natural,width/1400)):Math.max(natural*.84,Math.min(natural,width/740));
 if(width>height*2.25)scale=height/825;
 offY=(height-900*scale)/2;
 if(width<600)offY=Math.max(0,offY-6);
 ground.style.width=worldW+'px';
 ground.style.top=offY+'px';
}
function resize(){
 if(!mounted)return;
 width=stage.clientWidth;height=stage.clientHeight;placement();if(me)camera(1);
}
function camera(smooth){
 const lim=width-worldW*scale;
 let desired=lim>=0?lim/2:clamp(width/2-counter.center()*scale,lim,0);
 cam+=(desired-cam)*smooth;
 ground.style.transform=`translate3d(${cam.toFixed(1)}px,0,0) scale(${scale})`;
}

function actor(id,x,y,kind,design,name){
 const el=document.createElement('button');el.className='qwActor dwActor '+kind;
 el.dataset.pawn=id;el.type='button';el.setAttribute('aria-label',name);el.style.setProperty('--dwDelay',(-Math.random()*4).toFixed(1)+'s');
 el.innerHTML=`<div class="qwShade"></div><div class="qwBody"></div><b class="qwName"></b><div class="qwBubble" hidden></div>`;
 actorLayer.append(el);
 const a={id,el,name,kind,x,y,vx:0,vy:0,dir:1,gesture:'',until:0,sayUntil:0,face:el.querySelector('.qwBody'),words:el.querySelector('.qwBubble'),tag:el.querySelector('.qwName')};
 a.tag.textContent=name;dress(a,design);position(a);return a;
}
function dress(a,design){
 const key=JSON.stringify(design);
 if(key===a.key)return;
 a.key=key;a.design=design;
 if(a.kind==='friend'||a.kind==='theirPet'){a.pose='idle';a.face.innerHTML=window.duskCritter(design,'idle')}
 else{
  a.face.innerHTML=window.DuskWalker(design);
  const raise=design.v===2?Math.max(0,-window.DuskStyle.proportions(window.DuskStyle.clean(design)).head):0;
  a.words.style.bottom=raise>3?(153+raise)+'px':''
 }
}
function position(a){
 if(a.seat)lounge.pin(a);
 const moving=Math.abs(a.vx)+Math.abs(a.vy)>5;
 const g=worldTime<a.until?a.gesture:'';
 if(Math.abs(a.vx)>4)a.dir=a.vx>0?1:-1;
 const z=clamp(.86+(a.y-530)*.0009,.8,1.13);
 a.el.style.zIndex=Math.round(a.y);
 a.el.style.transform=`translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0) scale(${z.toFixed(3)})`;
 a.face.style.transform=`scaleX(${a.dir})`;
 if(a.kind==='friend'||a.kind==='theirPet'){
   const pose=moving?'run':g==='pet'||g==='heart'?'love':g==='sit'?'sleep':g==='jump'||g==='dance'?'jump':'idle';
   if(a.pose!==pose){a.pose=pose;a.face.innerHTML=window.duskCritter(a.design,pose)}
 }else{
   a.el.classList.toggle('walking',moving);a.el.classList.toggle('back',a.vy< -80&&Math.abs(a.vx)<70);
   a.el.classList.toggle('waving',g==='wave'||g==='cheer'||g==='heart');
   a.el.classList.toggle('dancing',g==='dance'||g==='jump'||g.startsWith('chime'));
   a.el.classList.toggle('sitting',!!a.seat||!moving&&g==='sit');
 }
 if(!a.words.hidden&&worldTime>a.sayUntil)a.words.hidden=true;
}
function bubble(a,str,ms=4200){
 a.words.classList.remove('tfAside');a.words.classList.toggle('tfCall',!!str&&str===chairCall&&!inside&&a!==me);a.words.textContent=str;a.words.hidden=false;a.sayUntil=worldTime+ms;
}
function pair(id,x,y,look,buddy,label,mine=false){
 const a=actor(id,x,y,mine?'me':'other',look,label);
 a.buddy=actor('pet-'+id,x-88,y+12,mine?'friend':'theirPet',buddy,mine?api.data.pet.name:'Companion');
 return a;
}
function follow(a,dt){
 const p=a.buddy;let x=a.x-a.dir*91,y=a.y+12;
 const spot=a===me&&lounge.petTarget();
 if(a.seat){x=a.x+a.dir*30;y=clamp(a.y+137,540,742)}
 if(spot){
   x=spot.x;y=spot.y;
   if(Math.hypot(x-p.x,y-p.y)<15){
    if(spot.sleep){p.gesture='sit';p.until=worldTime+420}
    else{magic(p,'heart');lounge.recall()}
   }
 }else if(a===me&&fetching){
   x=fetching.x;y=fetching.y;
   if(Math.hypot(p.x-x,p.y-y)<14){
     fetching=null;goal(null);bubble(p,'♡',1800);p.gesture='pet';p.until=worldTime+1800;
   }
 }
 if(x<50||x>worldW-55)x=a.x+a.dir*75;
 const d=Math.hypot(x-p.x,y-p.y);
 if(d>600){p.x=x;p.y=y}
 const speed=d<7?0:Math.min(385,d*5);
 p.vx=(x-p.x)/Math.max(d,1)*speed;p.vy=(y-p.y)/Math.max(d,1)*speed;
 p.x+=dt*p.vx;p.y+=dt*p.vy;position(p);
}
function release(a){a.drink?.remove();a.el.remove();a.buddy?.el.remove()}
function wipeGuests(){
 remote.forEach(release);remote.clear();watching=null;hud()
}
function resetCast(){
 input();fetching=null;goal(null);wipeGuests();npcs=[];actorLayer.replaceChildren();
 me=pair('me',inside?.trial?546:inside?.shop.boutique&&inside.localShop&&width>825?986:inside?(joined?(inside.id===uid?490:809+uid%4*64):700):streetX,inside?.trial?558:inside?(inside.id===uid&&joined?585:680):streetY,looks(),api.data.pet,'You',true);pet=me.buddy;
 if(!inside){
  placeLots(true);
  passers.forEach(({name},i)=>{
   const x=[1900,2910,1020,4010][i],y=[613,573,627,667][i];
   const n=actor('npc'+i,x,y,'npc',residentLook(10+i),name+' · Local');
   n.stops=[[5,3,1,4],[4,6,7,5],[2,0,1,3],[8,10,9,6]][i];
   n.route=0;n.speed=[84,99,72,91][i];n.wait=worldTime+650+i*783;npcGoal(n);npcs.push(n);
   if(i===1||i===3){
    n.buddy=actor('npc'+i,x+76,y+4,'theirPet',{...api.data.pet,animal:i===1?'rabbit':'cat',fur:i===1?'#f7caa8':'#af989e',headwear:'none',accessory:'none'},'Local companion');
   }
  });
 }
 if(drill?!inside:inside?.trial){
   const regular=pair(-500,875,640,{...defaults,coat:'#93385a',cut:2,hat:3,hair:'#bd6a46'},{...api.data.pet,animal:'rabbit',fur:'#f4cdb8'},drill?'Mira · Local':'Pip · Local');
   regular.el.classList.add('npc');remote.set(-500,regular);if(drill)lounge.seatPip(regular,drill.seat)
 }
 lastPrompt='';placement();camera(1);hud();pulseSoon();counter.draw();if(drill||inside?.trial)counter.trialOrder()
}
function npcGoal(n){
 const index=n.stops[n.route++%n.stops.length];
 n.stop=index;n.mode='cross';
 n.gx=at(index)+(n.route%2?123:-121);n.gy=657+Math.random()*60;
}
function nextTo(a,x,y,speed,dt){
 const d=Math.hypot(a.x-x,a.y-y);
 const v=Math.min(d/dt,speed)/Math.max(1,d);
 a.vx=(x-a.x)*v;a.vy=(y-a.y)*v;
 if(d<3){a.vx=a.vy=0;return true}
 a.x+=a.vx*dt;a.y+=a.vy*dt;return false;
}
function simulate(dt){
 if(!modal()&&!P.editing&&!T.editing){
   let x=Number(held.has('d')||held.has('arrowright'))-Number(held.has('a')||held.has('arrowleft'));
   let y=Number(held.has('s')||held.has('arrowdown'))-Number(held.has('w')||held.has('arrowup'));
   if(joystick?.drag){x=joystick.dx;y=joystick.dy}
   if(watching){
     const p=remote.get(watching);
     if(!p)watching=null;
     else{const side=p.x>worldW-190?-1:1;target={x:p.x+111*side,y:p.y+5}}
   }
   if(x||y){
    if(me.seat)lounge.leave();
    target=null;const speed=held.has('shift')?320:236,len=Math.max(1,Math.hypot(x,y));
    me.vx=x*speed/len;me.vy=y*speed/len;me.x+=me.vx*dt;me.y+=me.vy*dt;
   }else if(target){
     if(nextTo(me,target.x,target.y,263,dt)){
       const done=target.done;target=null;goal(null);if(done)done()
     }
   }else me.vx=me.vy=0;
   me.x=clamp(me.x,inside?105:56,worldW-(inside?105:56));me.y=clamp(me.y,inside?510:539,inside?794:744);
 }else{me.vx=me.vy=0}
 if(!mounted)return;
 if(me.seat)lounge.pin(me);
 const moving=Math.abs(me.vx)+Math.abs(me.vy)>5;
 if(moving!==me.moving){me.moving=moving;pulseSoon()}
 locals.frame(dt);
 const engaged=counter.frame(dt,worldTime);
 position(me);if(engaged.has(uid))position(me.buddy);else follow(me,dt);
 for(const n of npcs){
  if(n.mode==='shopping'){
   if(n.wait>=worldTime)continue;
   n.el.hidden=false;if(n.buddy)n.buddy.el.hidden=false;
   n.mode='return';n.gy=660;n.gx+=n.route%2?85:-85;
   if(n.route%2===0)bubble(n,['Just the right shade!','Got the last one!','A letter for me!','Smells so good.'][npcs.indexOf(n)],2500)
  }
  if(n.wait<worldTime&&nextTo(n,n.gx,n.gy,n.speed,dt)){
   const stop=doors[n.stop];
   if(n.mode==='door'){
    n.mode='shopping';n.wait=worldTime+6800+Math.random()*8200;
    n.el.hidden=true;if(n.buddy)n.buddy.el.hidden=true;continue
   }
   if(n.mode==='cross'&&stop?.local&&!stop.localShop&&!stop.preview&&n.route%3!==0){
    n.mode='door';n.gx=stop.x;n.gy=524;n.wait=worldTime+950
   }else{
    npcGoal(n);n.wait=worldTime+2500+Math.random()*5100
   }
   const neighbor=locals.actors().find(a=>Math.hypot(a.x-n.x,a.y-n.y)<240&&a.words.hidden);
   if(neighbor&&worldTime>n.until){
    gesture(n,'wave');bubble(n,'Hi, '+neighbor.name.split(' · ')[0]+'!',2700);
    gesture(neighbor,'wave')
   }else if(Math.abs(n.x-me.x)<285&&me.words.hidden){
    gesture(n,'wave');
    if(me.seat&&Math.random()<.65)bubble(n,['Enjoy your tea!','What a cozy spot!','Evening, neighbors!','Room for one more?'][npcs.indexOf(n)],2400)
   }
  }
  position(n);if(n.buddy)follow(n,dt);
 }
 remote.forEach(a=>{
   if(a.id===-500){position(a);if(engaged.has(a.id))position(a.buddy);else follow(a,dt);return}
   const prediction=Math.min(.65,(worldTime-a.updated)/1000);
   const tx=clamp(a.gx+a.dx*prediction,50,worldW-50),ty=clamp(a.gy+a.dy*prediction,510,790);
   const step=1-Math.exp(-dt*6.5);
   a.vx=(tx-a.x)*step/dt;a.vy=(ty-a.y)*step/dt;
   a.x+=a.vx*dt;a.y+=a.vy*dt;position(a);if(engaged.has(a.id))position(a.buddy);else follow(a,dt);
   if(worldTime-a.updated>13500){release(a);remote.delete(a.id);hud()}
 });
 camera(1-Math.exp(-dt*8));prompt();
}
function loop(t){
 if(!mounted)return;
 frame=requestAnimationFrame(loop);
 if(t-last<(document.hidden?400:!held.size&&!target&&!joystick&&!remote.size?30:15))return;
 const dt=clamp((t-last)/1000,.001,.066);last=t;worldTime=t;
 simulate(dt);
 if(joined&&!document.hidden&&t>nextBeat&&!heartbeat)beat();
 if(live&&ready&&!inside&&!dirLoading&&t>nextList&&!document.hidden)directory();
}

async function request(action,payload={}){
 const res=await window.duskAccount.street({action,...payload},{signal:AbortSignal.timeout(7500)});
 if(res.status>=500)throw Error('Street connection interrupted.');
 const r=await res.json();
 if(!res.ok)throw Object.assign(new Error(r.error||'Please try again.'),{code:res.status});
 return r;
}
let directoryVersion=0;
async function directory(){
 if(!live)return;
 const ticket=epoch,index=lane,seq=++directoryVersion;
 dirLoading=true;nextList=now()+14000;
 try{
   const r=await request('directory',{lane:index});
   if(seq!==directoryVersion||ticket!==epoch||index!==lane||!mounted)return;
   if(r.login){ready=true;uid=0;myShopOpen=false;publicShop=null;if(joined)disconnect();drawDoors();return}
   uid=r.uid;homeLane=r.homeLane??0;myShopOpen=r.open;publicShop=r.personal;hosts=r.hosts||[];crowd=Object.fromEntries((r.crowd||[]).map(d=>[d.place,d.people]));more=r.next;remoteShops=r.shops;ready=true;drawDoors();
   if(patioStop&&!destination)meetPatio();
   if(destination){
    const id=destination;destination=0;
    const spot=doors.find(d=>d.id===id);
    if(spot)await enter(spot);
    else if(id>0)await enter({id,local:false,x:me.x})
   }
 }catch{if(!ready){ready=true;drawDoors();flash('Shop directory unavailable. You can still explore the town.');nextList=now()+6500}}
 finally{if(ticket===epoch&&seq===directoryVersion){dirLoading=false;if(invitePending&&mounted){invitePending=false;showLive()}}}
}
function pulseSoon(){if(mounted)nextBeat=Math.min(nextBeat,now()+38)}
function connect(){
 if(inside?.localShop)back();
 pendingSeat=(!inside&&!previewFront&&me.seat)||0;restoreStreet();
 lounge.disconnect();
 heartbeat=false;
 if(inside&&me.x===700){
  me.x=inside.id===uid?490:809+uid%4*64;me.y=inside.id===uid?585:680;pet.x=me.x-88;pet.y=me.y+12;
 }
 if(!inside&&Math.abs(me.x-2442)<4){
  const offset=[-165,71,-76,157][uid%4];me.x+=offset;pet.x+=offset;me.y=638+uid%3*22;
 }
 joined=true;drawDoors();session=crypto.randomUUID();counter.draw();tick=0;joinNeeded=true;nextBeat=0;status='joining';hud();
}
function depart(){
 if(!joined||!session)return;
 window.duskAccount.street({action:'depart',session},{keepalive:true}).catch(()=>{});
}
function disconnect(){
 pendingSeat=0;depart();joined=false;session='';nextBeat=0;act='';say='';lounge.disconnect();counter.reset();wipeGuests();if(mounted)drawDoors();hud();counter.draw()
}
async function beat(){
 const scene=sceneID(),sent=session,number=++tick,start=now(),a=act,s=say,position={x:Math.round(me.x),y:clamp(Math.round(me.y),485,830)},atScene=transition;
 act='';say='';heartbeat=true;nextBeat=start+(me.moving?550:1200);
 try{
   const r=await request('move',{session:sent,tick:number,place:scene,rev:lounge.rev,...position,dx:Math.round(me.vx),dy:Math.round(me.vy),
    outfit:looks(),pet:publicPet(),act:a,say:s,join:joinNeeded,shelf:scene>0&&start>=nextShelf});
   if(!mounted||!joined||sent!==session||scene!==sceneID()||atScene!==transition)return;
   if(r.replaced||r.login){joined=false;lounge.disconnect();counter.reset();wipeGuests();drawDoors();counter.draw();flash(r.login?'Reload the market to reconnect.':'You joined from another tab.');return}
   if(r.closed){close();back();flash('This shop has closed.');return}
   if(r.retry){if(a&&!act)act=a;if(s&&!say)say=s;nextBeat=now()+310;return}
   status='live';joinNeeded=false;uid=r.uid;me.reported=position;
   if(r.shelf){
    if(r.recentSale&&r.recentSale.id>seenSale){
      seenSale=r.recentSale.id;
      const sale=r.recentSale;
      if(r.now-sale.sold<10000){
       flash('Sold '+sale.title+' · +'+sale.price+' stamp'+(sale.price>1?'s':''));
       magic(me,'heart')
      }
    }
    if(inside&&('rackShop' in r)&&!!r.rackShop!==!!inside.shop.boutique){
      close();back();flash('The shop changed. Step back inside to see the new display.');return
    }
    if(r.rackShop&&JSON.stringify(inside.shop)!==JSON.stringify(r.rackShop)){
      inside.shop=r.rackShop;inner.innerHTML=boutiqueScene();
      const door=doors.find(d=>d.id===inside.id);if(door)door.shop=r.rackShop
    }
    paintShelf(r.shelf);nextShelf=now()+5000
   }
   if(s){if(r.chatOK)bubble(me,s,8800);else flash('Wait three seconds between messages.')}
   if(!inside&&r.fronts&&JSON.stringify(r.fronts)!==JSON.stringify(remoteShops.map(d=>d&&[d.id,d.front?.rev||0])))nextList=0;
   sync(r.players,r.now);hud();lounge.update(r);counter.update(r);
   if(pendingSeat){const id=pendingSeat;pendingSeat=0;if(!inside)lounge.tap(id)}
   if(counter.fast()||lounge.seat())nextBeat=Math.min(nextBeat,start+615);
   if(!me.moving&&r.players.some(p=>p.dx||p.dy))nextBeat=Math.min(nextBeat,start+585);
   if(!me.moving&&!r.players.length)nextBeat=Math.min(nextBeat+600,start+1800);
 }catch(e){
   if(sent!==session||!mounted)return;
   if(e.code===400){flash(e.message);nextBeat=now()+780;return}
   if(e.code===403){disconnect();flash(e.message);return}
   status='lag';hud();nextBeat=now()+2500;
 }finally{if(sent===session||!joined)heartbeat=false}
}
function sync(players,serverTime){
 const seen=new Set();
 for(const r of players){
  seen.add(r.id);
  let a=remote.get(r.id);
  const name=r.username||(inside?.id===r.id?'Shopkeeper':'Traveler '+r.id);
  if(!a){
   a=pair(r.id,r.x,r.y,r.outfit,r.pet,name);
   remote.set(r.id,a);
  }else{dress(a,r.outfit);dress(a.buddy,r.pet)}
  if(a.name!==name){a.name=name;a.el.setAttribute('aria-label',name);a.tag.textContent=name}
  a.open=r.open;
  if(a.time!==r.time){
    a.gx=r.x;a.gy=r.y;a.dx=r.dx;a.dy=r.dy;a.updated=now();a.time=r.time;
    if(r.act&&a.gestured!==r.gestured){
     a.gestured=r.gestured;gesture(a,r.act);
     if(r.act==='lantern'&&worldTime-emoteTime<5400&&emoteTime>0)festival();
    }
    if(r.say&&a.said!==r.said){
     a.said=r.said;bubble(a,r.say,Math.max(500,9000-serverTime+r.said))
    }
  }
 }
 remote.forEach((a,id)=>{if(!seen.has(id)){release(a);remote.delete(id);if(watching===id){input();flash('This traveler left the area.')}}});
}
function showLive(){
 if(inside?.trial||drill){runShop();return}
 if(live&&!ready&&dirLoading){invitePending=true;return}
 const sessionNote=tip('Nearby players can see your username or traveler number, avatar, companion, location, speech and order choices. Leave live mode whenever you like.');
 if(!live){
   dialog('Market Street',tip('Explore solo here. Open a hosted game to meet other travelers.')+
    (window.DUSK_LIVE_URL?`<a class="primary stLogin" rel="noopener noreferrer" target="_blank" href="${esc(window.DUSK_LIVE_URL)}">Play online</a>`:''));
   return
 }
 if(!joined){
   dialog('Join the live street',sessionNote+`<div class="actions">${action('join',window.duskAccount.session.guest?'Join as guest':'Join live','Waypoints')}${ui('account','Account & profile','BadgeCheck','','outline')}</div>`);
   return
 }
 dialog('Here with you',`<p>You’re ${esc(window.duskAccount.session.username||'Traveler '+uid)}. ${remote.size?'Choose someone to meet.':'There are no other players in this area yet. The locals are story characters.'}</p>
 <div class="qwGroup">${[...remote.values()].map(a=>ui('person',a.name,'MessageCircleHeart',a.id,'outline')).join('')}</div>
 ${sessionNote}<div class="actions">${ui('solo','Go solo','Moon','','outline')}${action('invite','Copy meet-up link','Copy')}</div>`)
}
function pageVisible(){
 if(!mounted)return;
 if(document.hidden){input();if(joined)depart()}
 else if(joined){joinNeeded=true;nextBeat=0}
}
function worldBlock(e){
 if(!mounted)return;
 const id=+e.detail,other=remote.get(id);
 if(other){release(other);remote.delete(id);hud()}
 if(inside?.id===id)back();else{lounge.hideChat();counter.reset();counter.draw();pulseSoon()}
 directory()
}
function paintShelf(items=street.wares()){
 if(inside?.shop.boutique)return;
 if(!inside||inside.local||!mounted)return;
 let box=$('#qwGoods');
 if(!box){box=document.createElement('div');box.id='qwGoods';inner.append(box)}
 const k=items.map(o=>o.id).join('-');
 if(box.dataset.key===k)return;
 box.dataset.key=k;
 box.innerHTML=items.slice(0,3).map((o,i)=>`<span style="left:${[475,885,585][i]}px">${window.DuskGoods.draw(o.kind,o.picks,o.color)}</span>`).join('');
}
const refreshGoods=()=>paintShelf();
function sceneChange(){
 counter.reset();const decor=lounge.prepare(inside?.shop.boutique?null:inside);
 const run=$('#qwRoot [data-q=run]');run.querySelector('span').textContent='Run shop';run.title=run.ariaLabel='Run shop';
 nextShelf=0;
 transition++;act=say='';emoteTime=0;
 ground.classList.remove('qwArrive');void ground.offsetWidth;ground.classList.add('qwArrive');
 outside.hidden=!!inside;inner.hidden=!inside;
 $('#qwMagic').innerHTML='';inner.innerHTML=inside?(inside.shop.boutique?boutiqueScene():window.DuskInside(inside.shop,decor||undefined)):'';
 if(inside&&!inside.local)paintShelf();
 resetCast();if(inside&&!inside.shop.boutique)lounge.place();sound();
}
async function enter(d){
 if(!mounted||inside||!d||playing)return;
 if(drill&&!d.preview){runShop();return}
 if(d.preview){
  if(!drill){practice();return}
  streetX=d.x;streetY=546;inside={...d,trial:true};sceneChange();return
 }
 const t=transition;
 playing=true;
 const sx=d.x,sy=620;
 try{
   const [s,floor]=d.local?[d.shop,null]:await Promise.all([street.browse(d.id,d.id===uid,false),request('layout',{shop:d.id})]);
   if(!mounted||t!==transition||!s)return;
   streetX=sx;streetY=sy;inside={...d,shop:s,floor};
   sceneChange();
 }catch(e){flash(e.message);directory()}
 finally{playing=false}
}
function back(){
 if(!inside)return;
 inside=null;sceneChange();directory();
}
function travel(d){
 close();input();if(inside)back();
 if(d.id>0&&!d.local&&d.slot===undefined){enter(d);return}
 const delta=Math.abs(me.x-d.x);
 if(delta>1000){me.x=d.x-284;me.y=662;pet.x=me.x-91;camera(1)}
 walkTo(d.x,544,()=>enter(d));
}

function goal(point,ball=false){
 const el=$('#qwGoal');if(!el)return;el.hidden=!point;
 if(point){el.style.left=point.x+'px';el.style.top=point.y+'px';el.className=ball?'qwToy':''}
}
function walkTo(x,y,done){
 if(me.seat)lounge.leave();
 hideHint();watching=null;held.clear();joystick=null;fetching=null;
 target={x:clamp(x,inside?105:56,worldW-(inside?105:56)),y:clamp(y,inside?510:539,inside?794:744),done};
 goal(target)
}
function hideHint(){$('#qwTip')?.classList.add('qwHide')}
function point(e){
 const r=stage.getBoundingClientRect();return {x:(e.clientX-r.left-cam)/scale,y:(e.clientY-r.top-offY)/scale}
}
function pointerDown(e){
 if(e.button!==0||joystick||modal())return;
 hideHint();const d=e.target.closest('[data-shop]'),p=e.target.closest('[data-pawn]');
 joystick={id:e.pointerId,x:e.clientX,y:e.clientY,fixture:e.target.closest('[data-pf]')?.dataset.pf,invite:!!e.target.closest('.tfCall'),shop:d?.dataset.shop,pawn:p?.dataset.pawn,drag:false,point:point(e)};
 stage.setPointerCapture(e.pointerId)
}
function pointerMove(e){
 if(joystick?.id!==e.pointerId)return;
 const j=joystick,x=e.clientX-j.x,y=e.clientY-j.y,d=Math.hypot(x,y);
 if(!j.drag&&d<10)return;
 j.drag=true;j.dx=x/Math.max(44,d);j.dy=y/Math.max(44,d);watching=null;target=null;goal(null);
 const joy=$('#qwJoy');joy.hidden=false;joy.style.left=j.x+'px';joy.style.top=j.y+'px';joy.firstElementChild.style.transform=`translate(${j.dx*28}px,${j.dy*28}px)`
}
function pointerEnd(e){
 if(joystick?.id!==e.pointerId)return;
 const j=joystick;joystick=null;$('#qwJoy').hidden=true;
 if(j.drag||e.type!=='pointerup')return;
 if(j.fixture)return lounge.tap(+j.fixture);
 if(j.pawn){
   const k=j.pawn;
   if(j.invite&&remote.get(+k)?.seat)return lounge.joinTable(remote.get(+k));if(k==='me')return wardrobe();
   if(k==='-500'||k==='pet--500')return drill?counter.inspect(-500):counter.pals(-500);
   if(k==='pet-me')return perform('pet');
   if(k.startsWith('resident'))return locals.book.person(+k.slice(8));
   if(k.startsWith('npc'))return meetLocal(npcs[+k.slice(3)]);
   if(!inside&&counter.inspect(+k))return;
   return meet(+k.replace('pet-',''));
 }
 if(j.shop!==undefined)return travel(doors[+j.shop]);
 const {x,y}=j.point;
 if(inside?.shop.boutique&&y<505&&x>316&&x<1084){
  const slot=clamp(Math.round((x-446)/254),0,2),here=inside;
  return walkTo(446+254*slot,550,()=>{if(here===inside)fashion.trySlot(slot)})
 }
 if(inside&&y<495)return walkTo(700,535,interact);
 if(inside&&y>=800&&Math.abs(700-x)<220)return walkTo(700,790,back);
 walkTo(x,y);
}
function keydown(e){
 if(!mounted||modal()||P.editing||T.editing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'&&lounge.chatting){lounge.hideChat();return}
 if(e.target.closest('#pqChat,input,textarea'))return;
 if(e.key==='Escape'&&me.seat){lounge.leave();return}
 const k=e.key.toLowerCase();
 if(['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){
   e.preventDefault();hideHint();watching=null;target=null;goal(null);held.add(k);return
 }
 if(e.repeat)return;
 if(k==='e'){e.preventDefault();interact()}
 if(k==='escape'){if(inside)back();else menu()}
 if(k==='m')map();
 if(k==='t'){e.preventDefault();if(me.seat)lounge.openChat();else chat()}
 if(k==='f')perform('wave');
 if(k==='l')perform('lantern');
 if(k===' '&&e.target===document.body){e.preventDefault();perform('jump')}
}
function keyup(e){held.delete(e.key.toLowerCase())}
function nearest(){return doors[clamp(Math.floor(me.x/444),0,10)]}
function prompt(){
 const d=inside||nearest();
 if(!d)return;
 const k=(inside?'in'+inside.id:d.slot+'-'+d.id+String(d.shop.name))+'-'+String(watching)+'-'+!!previewFront;
 if(k===lastPrompt)return;lastPrompt=k;
 let label='',sym='Coffee';
 if(!inside){label='Enter '+(d.plan?.title||d.shop.name);sym='House'}
 else if(drill){label='Return to patio';sym='Armchair'}
 else if(inside.shop.boutique){label='Try on clothes';sym='Layers'}
 else if(inside.localShop){label='Meet the locals';sym='BookHeart'}
 else if(inside.trial){label='Play together';sym='PawPrint'}
 else if(!inside.local){label=inside.id===uid?'Manage shelf':'Browse shelf';sym='Gift'}
 else{
   [label,sym]=({post:['Read mail','Mail'],tailor:['Try on outfits','Palette'],music:['Play piano','Music2'],
    cafe:['Brew coffee','Coffee'],bakery:['Bake a pastry','Flame'],florist:['Make a bouquet','Flower2']})[d.shop.kind]
 }
 if(watching){$('#qwPrompt').innerHTML=ui('stay','Stop following','Hand','','qwExit');return}
 $('#qwPrompt').innerHTML=(inside?ui('exit','Exit','ChevronLeft','','qwExit'):(previewFront?ui('restore',drill?'End practice':'End preview','X','','qwExit'):'')+(d.plan?ui('sitOut','Patio','Armchair','','qwExit'):''))+
  `<button data-q="interact" class="qwEnter">${icon(sym,18)}<span>${esc(label)}</span><kbd>E</kbd></button>`;
}
function interact(){
 if(!inside){travel(nearest());return}
 const kind=inside.shop.kind;
 if(drill){serviceOutside(drill.order);return}
 if(inside.shop.boutique){fashion.showRack();return}
 if(inside.localShop){locals.book.open();return}
 if(inside.trial){counter.pals(-500);return}
 if(!inside.local){
   const here=inside;
   street.browse(here.id,here.id===uid,true).catch(e=>{flash(e.message);if(e.message.includes('closed'))back()});return
 }
 switch(kind){
  case 'tailor':wardrobe();return;
  case 'post':streetPage('mailbox');return;
  case 'music':music();return;
  default:{
   const i=['cafe','florist','bakery'].indexOf(kind);
   data().index=i;changed();
   dialog(inside.shop.name,`<p>${['Fresh coffee, a little latte art and a letter for the road.','Put a bouquet together for someone passing by.','Pick a pastry, a filling and a finishing touch.'][i]}</p>
   ${tip('This town workshop uses your own supplies. You can stock the finished gift at your shop.')}
   <div class="actions">${btn('free','Start making','Gift','','primary')}</div>`);break
  }
 }
}
function map(){
 const patioCount=d=>inside?0:[me,...remote.values()].filter(a=>a.seat&&Math.floor(a.seat/1000)===d.slot).length;
 const buttons=doors.map(d=>`<button type="button" class="qwMapDoor" data-q="travel" data-value="${d.slot}">${icon(({cafe:'Coffee',bakery:'Flame',florist:'Flower2',music:'Music2',post:'Mail',tailor:'Palette'})[d.shop.boutique?'tailor':d.shop.kind],23)}<b>${esc(d.plan?.title||d.shop.name)}</b><small>${d.localShop?'Your shop · Local':d.local?'Town':d.id===uid?'Your shop':'Player '+d.id+(d.stock?' · '+d.stock+(d.shop.boutique?' designs':' items'):'')}${d.visitors?' · '+d.visitors+' inside':''}${d.serving?' · Serving now':''}${patioCount(d)?' · '+patioCount(d)+' seated outside':''}</small></button>`).join('');
 dialog(worldName(),tip('Pick a stop to walk there. Town shops are always open. Player shops appear when their owners publish them.')+
 `<div class="lvMapActions">${action('run','Run shop','HousePlus')}${live?ui('hosts','Serving now','Waypoints','','outline'):''}</div><div class="qwMap">${buttons}</div><div class="actions">${lane?ui('lane','Previous block','ChevronLeft',lane-1,'outline'):''}${more?ui('lane','More shops','ChevronRight',lane+1,'outline'):''}${ui('shops','Visit shops','House','','outline')}${action('mine','My shop','HousePlus')}</div>`)
}
function streetPage(which){close();street.openView(which)}
function menu(){
 dialog('Dusk',`${live?'<button class="daSetting" data-q="account">'+icon('BadgeCheck',21)+'Account &amp; profile<small>'+esc(window.duskAccount.session.guest?'Save guest progress':window.duskAccount.session.username||'Signed in')+'</small>'+icon('ChevronRight',16)+'</button>':''}<div class="qwMenu">${ui('fashion','Clothing shop','Layers')}${ui('run','Run shop','HousePlus')}${ui('hosts','Serving now','Waypoints')}${ui('counter','Run the counter','Coffee')}${ui('mine','My shop','HousePlus')}${ui('shops','Visit shops','HouseHeart')}${ui('mail','Mailbox','Mail')}${ui('album','Passport','BookMarked')}${ui('book','Guestbook','BookHeart')}${ui('help','How to play','CircleHelp')}${ui('sound','Soundscape','AudioLines')}
 ${[['room','Room','House'],['companion','Companion','PawPrint'],['tonight','Tonight','Moon'],['journal','Journal','BookOpen'],['settings','Settings','Settings']].map(([k,n,i])=>ui('app',n,i,k)).join('')}</div>`);
}
function meetLocal(n){
 if(!n)return;
 const i=npcs.indexOf(n);
 const lines=['The tailor has a hat that looks like a little night sky.','You can play a tune at the Blue Note. I’m still learning the high notes.','Moonpost keeps letters warm until they’re read.','Have you tried lighting two lanterns at once with a friend?'];
 gesture(n,'wave');bubble(n,lines[i],6000);n.wait=worldTime+6200;n.vx=n.vy=0;
 dialog(n.name,`<p>${lines[i]}</p>${tip('Story character')}<div class="actions">${ui('greet','Wave back','Hand',i,'outline')}${ui('styleLocal','Style '+passers[i].name,'Palette',i,'outline')}${i===3?action('perform','Release a lantern','Lamp','lantern'):action('travel','Show me','Waypoints',[3,7,2][i])}</div>`);
}
async function toDisplay(v){
 const [id,sku]=v.split(':');close();
 if(inside&&inside.id!==+id)back();
 if(!inside)await enter(doors.find(d=>d.id===+id)||{id:+id,local:false,x:me.x});
 if(!mounted||inside?.id!==+id)return;
 const item=inside.shop.rack?.find(i=>i.sku===sku);
 if(item)return fashion.trySlot(item.slot);
 flash('This display has just changed. Try another piece.')
}
function meet(id){
 const a=remote.get(id);if(!a){flash('This traveler moved on.');return}
 dialog(a.name,`<div class="qwPortrait">${window.DuskWalker(a.design)}${window.duskCritter(a.buddy.design,'love')}</div>
 ${tip('Speech bubbles can be read by everyone here.')}<div class="qwGroup">
 ${ui('profile','Public profile','BadgeCheck',id,'outline')}${a.seat&&!inside?action('shareTable','Join table','Armchair',id):''}${action('playdate','Play together','PawPrint',id)}${ui('hello','Wave hello','Hand',id,'outline')}${ui('follow','Walk together','PawPrint',id,'outline')}${ui('chat','Say something','MessageCircleHeart','','outline')}
 ${a.design.garment?action('findDesign','Find this design','Layers',id):''}${ui('tryOutfit','Try their outfit','Palette',id,'outline')}${a.open&&inside?.id!==id?ui('visit','Visit their shop','HouseHeart',id,'outline'):''}
 ${ui('safety','Block or report','ShieldCheck',id,'mSoft')}</div>`)
}
function chat(){
 if(!joined){showLive();return}
 dialog('Say something',`<label class="field">Public speech bubble<input maxlength="88" id="qwSpeech" autocomplete="off" placeholder="Anyone want to play a duet?"></label>
 ${tip('Visible here for nine seconds. Keep contact details and links out. A reported message may be saved for review.')}
 <div class="qwGroup">${['Hi there!','Nice outfit!','Let’s light lanterns!','Follow me!','Thank you!'].map(t=>ui('phrase',t,'',t,'outline')).join('')}</div>
 <div class="actions">${action('speak','Say it','Send')}</div><p class="error" id="qwError"></p>`);
 $('#qwSpeech').focus();$('#qwSpeech').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();speak()}}
}
function speak(){
 const line=$('#qwSpeech').value.trim();
 if(!line||!joined)return;
 if(worldTime-lastChat<3100){$('#qwError').textContent='Give your last message a moment.';return}
 if(/https?:|www\.|@|(?:\d[ .-]?){7,}/i.test(line)){$('#qwError').textContent='Please leave out contact details and links.';return}
 say=line;lastChat=worldTime;close();pulseSoon()
}

function wardrobe(i,tryOn){
 input();goal(null);
 const person=Number.isInteger(i)?localPeople[i]:null,npc=!!person;
 const previous=()=>i<10?locals.book.person(i):meetLocal(npcs[i-10]);
 window.DuskStudio({api,esc,icon,show,close,flash,returnToPerson:previous,tryOn,openPieces:npc?null:()=>fashion.open(),
  name:person?.name,look:npc?residentLook(i):looks(),original:person?.look,
  apply:o=>{
    if(npc){
      api.data.localLooks||={};
      if(o)api.data.localLooks[i]=o;else delete api.data.localLooks[i];
      const a=i<10?locals.lookup(-700-i):npcs[i-10];
      if(a)dress(a,residentLook(i));
      previous()
    }else{
      api.data.walkLook=o;dress(me,o);close();pulseSoon()
    }
    api.saveMarketNow()
  }
 })
}
function music(){
 dialog('The Blue Note',`<p>${joined?'Play for everyone inside this shop.':'Try a tune solo, or go live and play a duet.'}</p>
 <div class="qwPiano">${['C','D','E','F','G','A','B','C'].map((t,i)=>ui('key',t,'',i)).join('')}</div>
 ${tip('Play the keys with a tap. A simple first melody is C E G A G E D C.')}
 <div class="actions">${ui('perform','Dance','Music2','dance','outline')}${action('done','Done','Check')}</div>`);
}
function chime(i){
 if(!window.AudioContext||api.data.prefs.shopChimes===false)return;
 try{
  audio||=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type='sine';osc.frequency.value=[262,294,330,349,392,440,494,524][i];
  gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.084,t+.02);gain.gain.exponentialRampToValueAtTime(.001,t+.95);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+1);
 }catch{}
}
function magic(a,k='lantern',dx=0,delay=0){
 const e=document.createElement('i');e.className='qwEffect '+k;
 e.style.cssText=`left:${a.x+dx}px;top:${a.y-96}px;animation-delay:${delay}s;--drift:${Math.random()*106-53}px`;
 e.innerHTML=k==='lantern'?'<b></b>':icon(k==='dance'?'Music2':k==='heart'?'Heart':'Stars',31);
 $('#qwMagic').append(e);setTimeout(()=>e.remove(),5400+delay*1000)
}
function festival(){
 if(worldTime-lastPair<7200&&lastPair)return;
 lastPair=worldTime;stage.classList.add('qwFestival');
 for(let i=0;i<19;i++)magic(me,'lantern',(Math.random()-.5)*Math.min(1200,width/scale),Math.random()*2);
 flash('Lantern duet! You lit up the market together.');sound(true);
 setTimeout(()=>stage?.classList.remove('qwFestival'),5900)
}
function gesture(a,k){
 if(k==='sip'||k==='toast'||k.startsWith('song')){lounge.action(a,k);return}
 a.gesture=k;a.until=worldTime+(k==='sit'?5100:3200);
 if(a.buddy){a.buddy.gesture=k;a.buddy.until=a.until}
 if(k.startsWith('chime')){chime(+k.slice(5));magic(a,'dance');return}
 if(k==='lantern'){magic(a);if(a===me)emoteTime=worldTime}
 if(['heart','dance','cheer'].includes(k))for(let i=0;i<3;i++)magic(a,k,i*30-30,i*.26);
 if(k==='pet'&&a.buddy)magic(a.buddy,'heart');
 if(k!=='sit'&&k!=='jump'&&a.sayUntil-worldTime<2400)bubble(a,greetings[k]||'',2250)
}
function perform(k){
 if(inside&&['dance','wave','heart'].includes(k)){
   const neighbor=locals.actors().find(a=>a.words.hidden&&Math.hypot(a.x-me.x,a.y-me.y)<405);
   if(neighbor)gesture(neighbor,k==='dance'&&neighbor.seat?'cheer':k)
 }
 if(!inside&&['dance','wave','lantern','heart'].includes(k)){
  const n=[...npcs.filter(n=>!n.el.hidden),...locals.actors()].filter(n=>Math.abs(n.x-me.x)<390).sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x))[0];
  if(n&&n.words.hidden){
   n.wait=worldTime+2800;n.vx=n.vy=0;n.dir=me.x>n.x?1:-1;
   gesture(n,k==='lantern'?'cheer':k)
  }
 }
 if(k==='sit'){input();goal(null)}
 gesture(me,k);
 if(k==='lantern'&&[...remote.values()].some(a=>a.gesture==='lantern'&&a.until>worldTime))festival();
 if(joined){act=k;pulseSoon()}
}
function buddy(){
 dialog(api.data.pet.name,`<div class="qwPortrait">${window.duskCritter(api.data.pet,'play')}</div>
 <div class="qwGroup">${action('playdate','Play together','PawPrint')}${ui('perform','Pat','Heart','pet','outline')}${ui('fetch','Play fetch','CircleDot','','outline')}${ui('guide','Find a shop','PawPrint','','outline')}${ui('app','Customize','Palette','companion','outline')}</div>`);
}
function emotes(){
 dialog('Express yourself',`<div class="qwMenu">${Object.entries(poses).map(([k,t])=>ui('perform',t,glyph[k],k)).join('')}</div>${tip('Release a lantern within a few seconds of another traveler to light up the sky together.')}`);
}
function help(){
 dialog('Walking around',`<p>Click or tap a spot to walk there. Hold and drag to steer. Tap a storefront to walk to the door and enter. Tap a chair to sit outside or choose Patio for all nearby seats. While seated, Table talk is for your table and Say hi is public.</p><p>Choose Run shop, then Design storefront to edit your sign, display windows and outdoor furniture. During live shifts, seated guests can order on the patio. Meet them outside, prepare their order inside and bring it back or send your buddy.</p>
 <p>Use WASD or the arrow keys to move, Shift to run, E to interact, M for the map, T to talk, F to wave and L to light a lantern.</p>
 ${tip('Go live to meet real players. Tap a traveler to walk together. Locals are fictional and are labeled separately. The counter, journal and room are in Menu.')}
 <div class="actions">${action('done','Got it','Check')}</div>`);
}
function handle(k,v,el){
 hideHint();const n=+v;
 switch(k){
  case 'done':close();break;
  case 'map':map();break;
  case 'help':help();break;
  case 'menu':menu();break;
  case 'lane':close();switchLane(n);directory();break;
  case 'front':designFront();break;
  case 'patio':gotoPatio().then(()=>{if(!joined&&mounted&&live)showLive()});break;
  case 'restore':restoreStreet();break;
  case 'sitOut':lounge.showSeats();break;
  case 'shareTable':lounge.joinTable(remote.get(n));break;
  case 'travel':travel(doors[n]);break;
  case 'live':showLive();break;
  case 'account':window.duskAccount.home();break;
  case 'profile':if(remote.has(n))window.duskAccount.profile(n,remote.get(n).design);else flash('This traveler moved on.');break;
  case 'regulars':locals.book.open();break;
  case 'welcome':welcome();break;
  case 'findDesign':if(remote.get(n)?.design.garment)fashion.findDesign(remote.get(n).design.garment);break;
  case 'toDisplay':toDisplay(v);break;
  case 'fashion':fashion.open();break;
  case 'run':if(inside?.shop.boutique&&(inside.localShop||inside.id===uid))fashion.open();else if(drill)runShop();else if((inside?.localShop||inside?.trial||inside?.id===uid)&&el?.classList.contains('lvRun'))lounge.edit();else runShop();break;
  case 'furnish':lounge.edit();break;
  case 'shift':work(uid);break;
  case 'toHost':work(n);break;
  case 'visitPatio':reachPatio(n);break;
  case 'hosts':liveShops();break;
  case 'trial':practice();break;
  case 'patioTrial':practicePatio();break;
  case 'playdate':counter.pals(n);break;
  case 'solo':close();disconnect();break;
  case 'join':close();connect();break;
  case 'invite':copyInvite();break;
  case 'person':meet(n);break;
  case 'safety':street.safety(n);break;
  case 'follow':close();lounge.leave();watching=n;break;
  case 'stay':input();goal(null);break;
  case 'hello':close();perform('wave');break;
  case 'visit':close();if(inside)back();enter({id:n,x:me.x,local:false});break;
  case 'chat':chat();break;
  case 'phrase':$('#qwSpeech').value=v;break;
  case 'speak':speak();break;
  case 'counter':close();setPage('counter');break;
  case 'book':close();setPage('journal');break;
  case 'shops':streetPage('home');break;
  case 'mine':streetPage('shop');break;
  case 'mail':streetPage('mailbox');break;
  case 'album':streetPage('album');break;
  case 'sound':api.soundscape();break;
  case 'app':close();if(v==='settings')document.querySelector('#bar [data-do=settings]').click();else api.openPage(v);break;
  case 'interact':interact();break;
  case 'exit':back();break;
  case 'emotes':emotes();break;
  case 'pet':buddy();break;
  case 'greet':close();perform('wave');break;
  case 'perform':close();perform(v);break;
  case 'key':perform('chime'+v);break;
  case 'fetch':{
   lounge.recall();
   close();input();const dir=me.x>worldW-350?-1:1;
   fetching={x:me.x+dir*245,y:clamp(me.y-40,555,722)};goal(fetching,true);break
  }
  case 'guide':{
    close();if(inside)back();const open=doors.filter(d=>!d.local&&d.id!==uid&&d.stock>0);
    const list=open.length?open:doors;const d=list[Math.floor(Math.random()*list.length)];
    flash(api.data.pet.name+' picked '+d.shop.name+'.');travel(d);break
  }
  case 'wardrobe':wardrobe();break;
  case 'styleLocal':wardrobe(10+n);break;
  case 'tryOutfit':{
   const peer=remote.get(n);
   if(peer)wardrobe(undefined,peer.design);
   else{close();flash('This traveler moved on.')}
   break
  }
 }
}

function mount(){
 if(mounted)stop();
 mounted=true;epoch++;transition++;heartbeat=false;playing=false;dirLoading=false;worldTime=now();last=0;
 document.body.classList.add('isWalking');
 const q=new URLSearchParams(location.search);
 if(q.has('walk')){
   invitePending=live;
   const n=Number(q.get('walk')),d=Number(q.get('place'));
   if(Number.isInteger(n)&&n>=0&&n<=99999)lane=n;
   if(Number.isInteger(d)&&d>=-111&&d<=1e9)destination=d;
   const spot=Number(q.get('terrace'));if(Number.isInteger(spot)&&spot>=-111&&spot<=1e9&&!d)patioStop=spot;
   history.replaceState(null,'',location.pathname);
 }
 build();inside=null;resetCast();worldTime=now();last=worldTime;frame=requestAnimationFrame(loop);
 if(destination<0){const d=doors.find(d=>d.id===destination);if(d)enter(d);destination=0}
 if(live)directory();
 if(joined)connect();
 window.addEventListener('resize',resize);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
 window.addEventListener('blur',input);window.addEventListener('pagehide',depart);
 document.addEventListener('visibilitychange',pageVisible);document.addEventListener('streetBlock',worldBlock);document.addEventListener('shopChange',refreshGoods);
}
function stop(){
 if(!mounted)return;
 if(me&&!inside){streetX=me.x;streetY=me.y}
 locals.reset();T.finish();drill=null;previewFront=null;pendingSeat=0;patioStop=0;P.finish();lounge.clean();counter.reset();epoch++;transition++;mounted=false;document.body.classList.remove('isWalking');cancelAnimationFrame(frame);
 depart();session='';heartbeat=false;act=say='';input();remote.clear();npcs=[];inside=null;
 window.removeEventListener('resize',resize);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
 window.removeEventListener('blur',input);window.removeEventListener('pagehide',depart);
 document.removeEventListener('visibilitychange',pageVisible);document.removeEventListener('streetBlock',worldBlock);document.removeEventListener('shopChange',refreshGoods);
}
document.addEventListener('click',e=>{
 if(!mounted)return;
 const button=e.target.closest('[data-q]');
 if(button){handle(button.dataset.q,button.dataset.value,button);return}
 if(e.detail===0&&e.target.closest('[data-pawn^=resident]'))locals.book.person(+e.target.closest('[data-pawn]').dataset.pawn.slice(8));
 if(e.detail===0&&e.target.closest('[data-shop]'))travel(doors[+e.target.closest('[data-shop]').dataset.shop])
});
return {mount,stop,destination:id=>{destination=id}};
};
