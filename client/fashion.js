// The boutique keeps design drafts on this device. Opening a shop sends only
// its three displays. Completed purchases have their own permanent receipt.
window.DuskFashion=function(ctx){
'use strict';
const {api,esc,icon,show,close,flash,request,live,get,looks}=ctx;
const $=q=>document.querySelector(q), S=window.DuskStyle;
const money=n=>n+' stamp'+(n===1?'':'s');
const art=(i,mode='piece')=>window.DuskGarment(i.design,mode);
const btn=(k,t,v='',cls='',img='')=>'<button type="button" class="ftBtn '+cls+'" data-ft="'+k+'" data-v="'+esc(v)+'">'+(img?icon(img,17):'')+'<span>'+esc(t)+'</span></button>';
const primary=(k,t,v='',sym='Check')=>btn(k,t,v,'ftPrimary',sym);
const row=html=>'<div class="ftRow">'+html+'</div>';
const tip=s=>'<p class="ftTip">'+esc(s)+'</p>';
const pad=(n,w=2)=>String(n).padStart(w,'0');
const presets=[
 ['Marigold',2,2,2,4,2,0,'#a04463','#782a50','#ffe39e',['00100','01110','11411','01110','00100','00300','03300']],
 ['Starling',6,3,5,3,5,1,'#3e3a76','#6566ab','#f7c779',['00400','01410','44144','01410','00400']],
 ['Fern walk',3,1,3,1,1,0,'#257574','#19515a','#ffe2ab',['3000003','3300033','0330330','0033300','0003000','0003000','0011100']]
].map(([name,cut,sleeve,neck,hem,detail,repeat,base,arm,trim,rows],slot)=>{
 const pixels=Array(144).fill('0');rows.forEach((r,y)=>[...r].forEach((v,x)=>pixels[(y+Math.floor((12-rows.length)/2))*12+x+Math.floor((12-r.length)/2)]=v));
 return {name,price:slot===1?2:1,sku:crypto.randomUUID(),design:{cut,sleeve,neck,hem,detail,repeat,base,arm,trim,ink:['#fff1bf','#ee866e','#72beb2','#ffcb58','#bd4272','#372744'],pixels:pixels.join('')}}
});
const state=()=>api.data.boutique||={name:'Velvet Finch',tag:'Small runs, stitched by the quay',color:'#aa536e',solo:false,designs:presets,slots:presets.map(i=>i.sku),bought:[]};
const rack=()=>state().slots.map((key,slot)=>{const i=state().designs.find(x=>x.sku===key);return i?{...i,slot}:null}).filter(Boolean);
const face=()=>({kind:'cafe',boutique:true,name:state().name,tag:state().tag,rack:rack(),wall:'#965c68',awning:state().color,wood:'#653847',trim:'#ffe1a5',emblem:'heart',sign:'arch',sky:'dusk',weather:'petals',stripe:true,lights:true,plant:true,display:[],host:6});
const storage=()=>api.saveMarketNow();
let ledger=null,selected=null,working=false,warning='',check=0;
function screen(title,html){
 show('fashion',title,'<div class="ftPanel">'+html+'<div class="ftWarning" role="alert">'+esc(warning)+'</div></div>');warning=''
}
function error(message){
 const target=$('#sheet[open] .ftWarning');
 if(target)target.textContent=message;else flash(message)
}
async function sync(){
 if(!live)return;
 const result=await request('fashion');
 if(result.login){ledger=null;return}
 ledger=result;
 if(!api.data.boutique&&ledger.shop)recover(ledger.shop);
 if(JSON.stringify(result.purchases)!==JSON.stringify(state().bought)){
  state().bought=result.purchases;storage()
 }
}
const owned=(id,sku)=>state().bought.find(i=>i.seller===id&&i.sku===sku);
const mine=()=>get().inside?.localShop||get().inside?.id===get().uid;
const shelf=()=>get().inside?.shop?.rack||[];
const local=()=>!!api.data.boutique?.solo&&!get().joined;
function slots(items,manager=false){
 return '<div class="ftRack">'+[0,1,2].map(slot=>{
  const i=items.find(a=>a.slot===slot);
  return '<section><button class="ftForm" data-ft="'+(manager?'choose':'try')+'" data-v="'+slot+'" '+(!manager&&!i?'disabled':'')+'><span class="ftIndex">'+pad(slot+1)+'</span>'+
   (i?art(i,'form'):'<div class="ftEmpty">'+icon('Plus',32)+'</div>')+
   '<b>'+esc(i?i.name:'Empty form')+'</b><small>'+(i?money(i.price):manager?'Choose a design':'Coming soon')+'</small></button>'+
   (manager?row(btn('choose','Dress',slot)+(i?btn('edit','Edit',i.sku):'')):'')+'</section>'
 }).join('')+'</div>'
}
function manage(){
 const d=state(),active=ledger?.shop;
 const pending=active&&(d.name!==active.name||d.tag!==active.tag||d.color!==active.awning||JSON.stringify(active.rack.map(x=>[x.sku,x.price,x.name,x.slot]))!==JSON.stringify(rack().map(x=>[x.sku,x.price,x.name,x.slot])));
 screen('Clothing shop',
  '<div class="ftIntro"><div><small>'+(local()?'Private visit':!active?'Private collection':pending?'Unpublished changes':'Public boutique')+'</small><h3>'+esc(d.name)+'</h3></div>'+btn('settings','Shop details','','','Settings2')+'</div>'+
  slots(rack(),true)+
  row(primary('new','Design clothes','','Plus')+btn('collection','My pieces','','','Layers')+btn('sales','Sales','','','BookOpen'))+
  '<div class="ftRule"></div>'+row(primary('local','Visit privately','','House')+(live?btn('confirmOpen',active?'Update public shop':'Publish boutique','','ftRose','Waypoints'):'')+
  (active?btn('goLiveShop','Enter public shop','','','HouseHeart'):'') )+
  tip(!live?'Visit privately to sell to local customers for stars. Use the online edition to sell to players.':active?'Your public shop keeps the last collection you published. Private changes stay on this device.':'Private visits let local customers shop with stars. Publish your collection to sell for stamps, even while you’re away.')+
  row((local()?btn('leavePrivate','Leave private boutique'):'')+(active?btn('confirmRestore','Switch back / close'):'')+(active?btn('share','Copy shop link','','','Copy'):'')+btn('orders','Purchases','','','Bookmark')))
}
async function open(){
 const n=++check;
 if(!live){manage();return}
 screen('Clothing shop',tip('Opening the collection…'));
 try{await sync()}catch{warning='Can’t sync right now. Your local designs are available.'}
 if(get().mounted&&n===check&&$('#sheet[open][data-modal=fashion]'))manage()
}
function settings(){
 screen('Shop details','<div class="ftSettings"><label>Shop name<input id="ftName" maxlength="22" value="'+esc(state().name)+'"></label><label>Tagline<input id="ftTag" maxlength="60" value="'+esc(state().tag)+'"></label><label>Awning color<input type="color" id="ftColor" value="'+esc(state().color)+'"></label></div>'+row(btn('manage','Cancel')+primary('saveInfo','Save details'))+
 (ledger?.shop?row(btn('recover','Load published collection','','','Download'))+tip('Bring your published pieces to this browser and reset the three displays. Your other drafts will stay in My pieces.'):''))
}
function collection(slot=null,orders=false){
 const items=orders?state().bought:state().designs;
 const html=items.map((i,n)=>'<article class="ftCard"><div>'+art(i)+'</div><b>'+esc(i.name)+'</b><small>'+esc(orders?i.brand:money(i.price))+'</small>'+
  row(slot!==null?primary('assign',state().slots[slot]===i.sku?'On display':'Display',slot+'-'+n):
    orders?btn('owned','Try on',n,'ftPrimary'):btn('piece','View',i.sku)+btn('edit','Edit',i.sku))+'</article>').join('');
 screen(orders?'Purchased clothes':slot===null?'My pieces':'Dress mannequin '+(slot+1),
  row(btn('manage','Back','','','ChevronLeft')+(orders?btn('collection','My pieces'):primary('new','New design',slot??'','Plus'))+
   (slot!=null?btn('clear','Leave empty',slot):''))+
   (items.length?'<div class="ftCards">'+html+'</div>':tip('Items you buy from other clothing shops appear here.')))
}
function edit(item,slot=null,copy=false){
 const last=item?.sku;
 window.DuskLoomEditor({esc,icon,flash,show,close,look:looks(),initial:item?structuredClone(item):undefined,
  cancel:manage,save:value=>{
   const d=state(),piece={...value,design:S.garment(value.design),sku:crypto.randomUUID()};
   if(!piece.design){flash('Check the design and try again.');return}
   if(item&&!copy){
    if(JSON.stringify(S.garment(item.design))===JSON.stringify(piece.design))piece.sku=last;
    d.designs=d.designs.map(x=>x.sku===last?piece:x);
    d.slots=d.slots.map(x=>x===last?piece.sku:x)
   }else d.designs.unshift(piece);
   if(slot!==null)d.slots[slot]=piece.sku;
   storage();ctx.redraw();showPiece(piece,'draft')
  }
 })
}
function showPiece(i,source,seller=0){
 selected={item:i,source,seller};
 const bought=source==='shop'&&owned(seller,i.sku);
 const free=source!=='shop'||!!bought;
 const avatar=window.DuskFit(looks(),i.design,i.receipt||bought?.receipt);
 const side=source==='draft'||source==='home';
 const drawer=side?row(state().slots.map((id,slot)=>btn('place',id===i.sku?'On '+(slot+1):'Display '+(slot+1),slot,id===i.sku?'ftRose':'')).join(''))+row(btn('edit','Edit',i.sku)+btn('duplicate','Make a copy',i.sku)+btn('askDelete','Delete',i.sku)):'';
 screen(i.name,'<div class="ftFit"><div class="ftMirror dwActor">'+window.DuskWalker(avatar)+'</div><div><small>'+esc(source==='shop'?get().inside?.shop.name||'Boutique':i.brand||state().name)+'</small><h3>'+esc(window.DuskLoomOptions.cut[i.design.cut])+'</h3>'+
 tip([['sleeve',' sleeves'],['neck',' collar'],['hem',' hem']].map(([key,s])=>window.DuskLoomOptions[key][i.design[key]]+s).join(' · '))+
 '<div class="ftCost">'+(free?(side?'Your design · '+money(i.price):'Owned'):money(i.price)+' · '+(ledger?ledger.balance+' available':'Sign in to buy'))+'</div>'+
 row(btn('turn','Turn around','','','FlipHorizontal2')+(free?primary('wear','Wear it','','Check'):primary('buy','Buy & wear','','Bookmark')))+drawer+
 (free?'':tip('One purchase adds this edition to your collection. The designer receives the stamps.'))+'</div></div>'+
 row(btn(side?'manage':source==='shop'?'browse':'orders',side?'My boutique':source==='shop'?'Collection':'Purchases','','','ChevronLeft')+btn('done','Done')))
}
function showRack(){
 const s=get().inside?.shop;if(!s?.boutique)return;
 screen(s.name,tip(s.tag)+slots(s.rack)+row((mine()?primary('open','Manage boutique','','Settings2'):'')+btn('orders','My purchases')+btn('done','Back to shop')))
}
async function trySlot(slot){
 const inside=get().inside;
 if(!inside?.shop.boutique)return;
 const i=shelf().find(x=>x.slot===slot);
 if(mine()){
  if(!inside.localShop&&!api.data.boutique)recover(inside.shop);
  const mineItem=state().designs.find(p=>p.sku===i?.sku);
  if(!i)return collection(slot);
  if(!mineItem){state().designs.unshift(i);storage()}
  return showPiece(mineItem||i,'home')
 }
 if(!i)return showRack();
 try{await sync()}catch{warning='Couldn’t refresh your balance. Please try again.'}
 if(get().inside===inside)showPiece(i,'shop',inside.id)
}
function sales(){
 const locals=ctx.data().book.filter(x=>x.garment);
 screen('Boutique sales','<div class="ftTotals">'+
 [[ledger?.sold||0,'Player sales'],[ledger?.earned||0,'Stamps earned'],[locals.length,'Local sales'],[locals.reduce((n,g)=>n+g.stars,0),'Stars earned']].map(([v,k])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>'+
 '<div class="ftSales">'+[...(ledger?.sales||[]).map(s=>[s.sold,s.title,'Player',money(s.price)]),...locals.map(g=>[g.date,g.title,window.DuskNeighbors[g.p].name,g.stars+' stars'])].sort((a,b)=>b[0]-a[0]).slice(0,40).map(([date,title,guest,paid])=>'<div><strong>'+esc(title)+'</strong><span>'+esc(guest)+'</span><small>'+new Date(date).toLocaleDateString()+'</small><b>'+paid+'</b></div>').join('')+'</div>'+row(btn('manage','Back to boutique')))
}

function signIn(){
 screen('Open the online market',tip('Sign in to trade for stamps. You can also design and wear your own pieces privately.')+
 '<a class="primary stLogin" target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent(location.pathname+location.search+location.hash)+'">Sign in with ChatGPT</a>'+row(btn('manage','My boutique')))
}
function recover(s){
 const d=state();
 d.name=s.name;d.tag=s.tag;d.color=s.awning;d.slots=[null,null,null];
 for(const {slot,...i} of s.rack){
  const old=d.designs.findIndex(x=>x.sku===i.sku);
  if(old!==-1)d.designs[old]=i;else d.designs.unshift(i);
  d.slots[slot]=i.sku
 }
 storage()
}
async function findDesign(design){
 const n=++check;
 screen('Find this design',tip('Looking through public shop windows…'));
 try{
  const {matches}=await request('findFashion',{design});
  if(n!==check||!get().mounted||!$('#sheet[open][data-modal=fashion]'))return;
  const cards=matches.map(i=>'<article class="ftCard"><div>'+art({design})+'</div><b>'+esc(i.title)+'</b><small>'+esc(i.brand)+' · '+money(i.price)+'</small>'+
   '<button class="ftBtn ftPrimary" data-q="toDisplay" data-value="'+esc(i.id+':'+i.sku)+'">Visit &amp; try on</button></article>').join('');
  screen('Find this design',tip(cards?'These shops have a matching design on display.':'No matching piece is on display right now.')+
   '<div class="ftCards">'+cards+'</div>'+row(btn('done','Back')))
 }catch(err){error(err.message)}
}
async function handle(k,v){
 const d=state(),n=+v,p=d.designs.find(x=>x.sku===v);
 function assign(slot,sku){
  d.slots=d.slots.map((x,j)=>j===slot?sku:sku===x?null:x);
  storage();ctx.redraw();manage()
 }
 switch(k){
 case 'open':return open();
 case 'manage':return manage();
 case 'settings':return settings();
 case 'saveInfo':{
  const name=$('#ftName').value.trim();
  if(!name)return error('Give your boutique a name.');
  d.name=name;d.tag=$('#ftTag').value.trim();d.color=$('#ftColor').value;
  storage();ctx.redraw();return manage()
 }
 case 'recover':recover(ledger.shop);ctx.redraw();return manage();
 case 'choose':return collection(n);
 case 'collection':return collection();
 case 'orders':
  try{await sync()}catch{warning='Showing purchases saved on this device.'}
  return collection(null,true);
 case 'owned':return showPiece(d.bought[n],'owned');
 case 'piece':return showPiece(p,'draft');
 case 'edit':return edit(p);
 case 'new':return edit(undefined,v===''?null:n);
 case 'duplicate':return edit(p,null,true);
 case 'place':return assign(n,selected.item.sku);
 case 'assign':{const [slot,index]=v.split('-').map(Number);return assign(slot,d.designs[index].sku)}
 case 'clear':return assign(n,null);
 case 'askDelete':return screen('Delete “'+p.name+'”?',tip('This removes your local draft and takes it off your private display. Your public shop stays as it is until you update it. Purchased pieces stay with their owners.')+row(btn('piece','Keep it',v)+primary('delete','Delete design',v,'Trash2')));
 case 'delete':
  d.designs=d.designs.filter(x=>x!==p);d.slots=d.slots.map(x=>x===v?null:x);
  storage();ctx.redraw();return collection();
 case 'turn':return $('.ftMirror').classList.toggle('back');
 case 'try':return trySlot(n);
 case 'browse':return showRack();
 case 'sales':return sales();
 case 'done':return close();
 case 'wear':
 case 'buy':{
  let {item:i,source,seller}=selected;
  if(k==='buy'){
   if(source!=='shop'||get().inside?.id!==seller)return error('Step back inside the shop first.');
   if(!ledger)return signIn();
   const r=await request('buyFashion',{shop:seller,sku:i.sku,price:i.price,design:i.design});
   if(r.login)return signIn();
   ledger=r;d.bought=r.purchases;storage();
   i=owned(seller,i.sku);
   if(!i)throw Error('Open Purchases to refresh your collection.')
  }else if(source==='shop'){
   i=owned(seller,i.sku);if(!i)return
  }
  ctx.wear(window.DuskFit(looks(),i.design,i.receipt));
  close();flash('Wearing '+i.name+(k==='buy'?' · '+money(ledger.balance)+' left':''));return
 }
 case 'confirmOpen':
  if(!ledger)return signIn();
  if(!rack().length)return error('Dress a mannequin before publishing.');
  return screen(ledger.shop?'Update your collection?':'Publish your boutique?',tip('Visitors can see '+d.name+', its tagline and these designs. They can spend stamps to keep and wear a copy. Your other drafts stay private.')+slots(rack(),true)+
   tip(ledger.shop?'This replaces your current public collection. Past sales stay in buyers’ closets.':ledger.open?'Your current shop and its stock will be set aside. You can switch back from Clothing shop.':'You can close the boutique whenever you like.')+
   row(btn('manage','Back')+primary('publish',ledger.shop?'Update shop':'Publish shop','','HouseHeart')));
 case 'confirmRestore':
  return screen('Take the boutique offline?',tip('Your previous shop will return if you had one. Your saved designs, sales and purchased pieces will stay available.')+row(btn('manage','Keep open')+primary('restore','Switch back / close')));
 case 'publish':
 case 'restore':{
  const r=k==='publish'?await request('openBoutique',{shop:face()}):await request('restoreShop');
  if(r.login)return signIn();
  ledger.shop=r.shop||null;ledger.open=r.open;d.solo=false;storage();
  await ctx.visit(k==='publish'?'public':'street');
  return flash(k==='publish'?'Your collection is on display.':r.open?'Your previous shop is back.':'Your boutique is closed.')
 }
 case 'local':
 case 'goLiveShop':
 case 'leavePrivate':
  d.solo=k==='local';storage();return ctx.visit(k==='local'?'local':k==='goLiveShop'?'public':'street');
 case 'share':{
  const url=location.origin+'/?walk='+get().homeLane+'&place='+ledger.uid;
  try{await navigator.clipboard.writeText(url);flash('Shop link copied.')}
  catch{screen('Share your boutique','<input aria-label="Shop link" readonly value="'+esc(url)+'">'+row(btn('manage','Back')))}
  return
 }
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('#sheet[open][data-modal=fashion] [data-ft]');
 if(!b||working)return;
 working=true;b.disabled=true;
 try{await handle(b.dataset.ft,b.dataset.v)}
 catch(err){error(err.message)}
 finally{working=false;b.disabled=false}
});
return {face,local,open,manage,showRack,trySlot,collection,findDesign}
};
