window.DuskStreet=function(api){
'use strict';
const {live,icon,esc,show,close,flash,btn,art,card,desc,V,seal,safeGift,current,data,display,setPage,sound,changed,receipt,active}=api;
const $=s=>document.querySelector(s);
let state,view='home',pending=false,host=0,mail=true,prepared=null,keep=null,postSeal='moon',clock,kind='',failure='',login=false,sub='notes',draftShop=null;
const I=(k,n=18)=>icon(k,n);
const labels={cafe:'Coffee',florist:'Flowers',bakery:'Bakery',boutique:'Clothing'};
const B=(key,label,glyph='',value='',cls='outline',selected=null)=>`<button data-st="${key}" data-id="${esc(value)}" type="button" class="${cls}" ${selected===null?'':`aria-pressed="${selected}"`} ${label?'':`aria-label="${key}" title="${key}"`}>${glyph?I(glyph):''}${esc(label)}</button>`;
const muted=(line)=>`<p class="sub">${line}</p>`;
const mark=s=>window.DuskStamp(s.kind,s.emblem,s.awning);
const doorIcon=(s)=>`<div class="stPort">${V.draw(s.host,true)}</div>`;
const windowView=(s)=>window.DuskStorefront(s,V.draw(s.host,true),esc).slice(0,-6)+display.layer(s)+'</svg>';
const tray=(g)=>`<div class="stLine"><div class="stThumb">${art(g)}</div><div><b>${esc(g.title)}</b><span>${esc(desc(g))}</span></div></div>`;
const when=n=>new Date(n).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const status=()=>`<p class="stError" role="alert">${esc(failure)}</p>`;
const dialog=(title,body)=>{failure='';show('streetModal',title,body+status())};
const actions=(body)=>`<div class="actions">${body}</div>`;
const signIn=()=>`<a class="primary stLogin" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent('/'+location.hash)}">Sign in with ChatGPT</a>`;
const pager=()=>`<div class="stTabs">${[['home','Wander','Shuffle'],['shop','My shop','House'],['album','Passport','BookMarked'],['mailbox','Mail','Mail']].map(([key,t,i])=>B('view',t,i,key,'stTab',view===key)).join('')}<span id="stCount"></span></div>`;
const timestamp=()=>`<div class="stBalance" title="Game currency only">${I('Stars')} ${state.me.balance} stamp${state.me.balance===1?'':'s'}</div>`;
const panel=()=>$('#marketContent');
const hashId=()=>Number(location.hash.match(/^#shop-(\d{1,12})$/)?.[1]||0);
const lead=()=>`<div class="stHero"><div class="stScene">${window.DuskLane()}</div>
 <div class="stOverlay"><span class="stLabel">${I('MoonStar')} Market street</span><h2>Where to tonight?</h2>
 ${!live?`<p>Make a gift here, or join the online market to visit other players.</p>${onlineLink()}`:
 login?`<p>Step into shops made by real people. Sign in to visit, collect keepsakes and trade. Your ChatGPT name and email stay off the street.</p>${signIn()}`:
 !state?`<p>${failure?'We couldn’t open the street.':'Lighting the lanterns…'}</p>${failure?B('view','Try again','RefreshCw','home','primary'):''}`:
 `<p>${state.me.others?'Step inside a stranger’s shop. Find something made for you, or leave a gift for the next visitor.':'You’re first on this street. Open your shop and share its address so the next visitor has a door to discover.'}</p>
 ${state.me.others?`<div class="stFilters">${Object.entries({'':'Any shop',...labels}).map(([k,t])=>B('filter',t,'',k,'',kind===k)).join('')}</div>`:''}
 <div class="stCta">${state.me.others?B('wander','Visit a random shop','Shuffle','','primary'):B('view',state.me.open?'Share my shop':'Open my shop','House','shop','primary')}${B('view','Refresh','RefreshCw','home','stGhost')}</div>`}
 </div></div>`;
function onlineLink(){return window.DUSK_LIVE_URL?`<a href="${esc(window.DUSK_LIVE_URL)}" target="_blank" rel="noopener noreferrer" class="primary stLogin">Open online market</a>`:muted('Online visits need the shared edition. Gift codes still work here.')}
function home(){
 const me=state?.me;
 return `<div class="stStart">${lead()}<aside class="stSide">
 ${me?`<section class="stPanel"><div class="stRow"><h3>Your storefront</h3><span class="stBadge">${me.open?'Open':'Private'}</span></div>
 <button class="stMini" data-st="view" data-id="shop">${windowView(me.open?me.shop:publicCopy())}</button>
 <div class="stRow"><b>${esc(me.open?me.shop.name:current().name)}</b>${B('view',me.open?'Manage':'Set up','House','shop','mSoft')}</div>
 ${me.open?muted(`${me.shop.boutique?me.shop.rack.length:state.stock?.length||0} on display · ${me.visitors} unique visitors`):muted('Only you can see this design until you publish it.')}</section>`:login?`<section class="stPanel"><h3>Make it yours</h3><button class="stMini" data-m="tab" data-mv="counter">${windowView(publicCopy())}</button>${muted('Start with a café, a bakery or a flower shop. Choose what you want strangers to see.')}${btn('tab','Try the counter','Coffee','counter','outline')}</section>`:''}
 <section class="stPanel"><h3>${me?'Travel souvenirs':'A little gift'}</h3>
 <div class="stStamps">${(state?.album?.length?state.album.slice(0,3):[{kind:'cafe',emblem:'moon',awning:'#306d76'},{kind:'florist',emblem:'heart',awning:'#a45167'},{kind:'bakery',emblem:'leaf',awning:'#a7613d'}]).map(mark).join('')}</div>
 ${muted(me?(state.album?.length?'Visit a favorite again from your passport.':'Each shop you visit adds a stamp to your passport.'):'Send a creation with a note. Anyone with its code can open it in Dusk.')}
 <div class="stFlex">${btn('redeem','Open gift','MailOpen','','outline')}${btn('free','Make a gift','Gift','','outline')}</div></section>
 </aside></div>`;
}
function publicCopy(){
 const {kind,name,tag,sign,emblem,wood,wall,trim,awning,stripe,lights,plant,sky,weather,display=[]}=current();
 return {kind,name,tag,sign,emblem,wood,wall,trim,awning,stripe,lights,plant,sky,weather,host,
    display:display.map(({k,x,y,r,size,flip,a,b,recipe})=>({k,x,y,r,size,flip,a,b,...(recipe?{recipe:{kind:recipe.kind,picks:recipe.picks,title:recipe.title,seal:recipe.seal,color:recipe.color}}:{})}))};
}
function stock(items,mine){
 return items.length?`<div class="stStock">${items.map(o=>`<button data-st="${mine?'manage':'item'}" data-id="${o.id}">
 ${art(o.gift)}<b>${esc(o.gift.title)}</b><span>${o.paidAhead?'Paid forward':o.price?'1 stamp':'Free gift'}</span></button>`).join('')}</div>`:
 muted(mine?'Choose a creation to put it on the shelf. Each item can be collected once.':'The shelf is empty just now. You can still save this shop or leave a card if its mailbox is open.');
}
function outfits(s,id,label){
 return '<div class="ftPreview">'+s.rack.map(item=>'<button data-st="enter" data-id="'+id+'">'+window.DuskGarment(item.design,'form')+'<b>'+esc(item.name)+'</b><span>'+item.price+' stamp'+(item.price===1?'':'s')+'</span></button>').join('')+'</div>'+B('enter',label,'Layers',id,'primary')
}
function shop(){
 const {me}=state,design=me.open?me.shop:publicCopy();
 if(design.boutique)return `<div class="stStart"><div class="stPanel"><h2>${esc(design.name)}</h2>${muted(esc(design.tag))}${outfits(design,me.id,'Enter boutique')}</div>
 <aside class="stPanel stShop"><span class="stBadge">Open to visitors</span><h2>Clothing shop</h2>${muted(me.visitors+' visitors · '+me.balance+' stamps')}
 <p>Step inside and choose Run shop to design clothes, change your displays or switch back to your previous shop.</p>
 <div class="stFlex">${B('share','Copy link','Copy','','mSoft')}${B('blocks','Blocked players','ShieldCheck','','mSoft')}</div></aside></div>`;
 return `<div class="stStart"><div><div class="stScene stWindow">${windowView(design)}</div>
 <div class="stRow stUnder"><div><h2>${esc(design.name)}</h2>${muted(esc(design.tag))}</div>${B('publishForm',me.open?'Update shop':'Open shop','HousePlus','','primary')}</div></div>
 <aside class="stPanel stShop"><span class="stLabel">${me.open?'Open to visitors':'Private preview'}</span>
 <h2>${me.open?'Your shelf':'Open your doors'}</h2>
 ${me.open?`<div class="stRow">${muted(`${me.visitors} visitors · ${state.stock.length} of 8 spots filled`)}${B('enter','Run my shop','House',me.id,'primary')}${B('share','Copy link','Copy','','mSoft')}</div>
 ${stock(state.stock,true)}<div class="stFlex">${B('choose','Stock shelf','Plus','','primary')}${btn('free','Make a gift','Gift','','outline')}</div>
 ${muted('Your online shop keeps this look until you update it.')}
 <div class="stFlex">${B('closeShop','Close shop','Moon','','mSoft')}${B('blocks','Blocked players','ShieldCheck','','mSoft')}</div>`:
 `<p>Pick a shop in Counter and use Design shop to make it yours. When you’re ready, choose a host and preview what strangers will see.</p>
 <div class="stFlex">${btn('tab','Choose shop','Coffee','counter','outline')}${btn('style','Design shop','Palette','','outline')}</div>
 ${muted('Your journal and room stay on this device. You can close your shop at any time.')}
 ${B('publishForm','Preview & open','House','','primary')}`}
 </aside></div>`;
}
function visit(){
 const d=state.door,s=d.shop;
 return `<div class="stStart"><div><div class="stScene stWindow">${windowView(s)}</div>
 <div class="stUnder stRow"><div class="stFlex">${B('enter','Step inside','House',d.id,'primary')}${B('save',d.saved?'Saved':'Save shop','Heart','','outline',d.saved)}${B('share','Copy link','Copy','','mSoft')}${B('safety','Safety','ShieldCheck',d.id,'mSoft')}</div>
 ${B('wander','Next shop','Shuffle','','primary')}</div></div>
 <aside class="stPanel stShop"><div class="stRow"><span class="stLabel">${doorIcon(s)}${labels[s.boutique?'boutique':s.kind]} · Shop ${d.id}</span><div class="stMark">${mark(s)}</div></div>
 <h2>${esc(s.name)}</h2><p>${esc(s.tag)}</p>
 ${d.first?`<span class="stBadge">New passport stamp</span>`:''}
 <div class="stRow"><h3>${s.boutique?'On display':'On the shelf'}</h3>${B('visit','Refresh','RefreshCw',d.id,'mSoft')}</div>
 ${s.boutique?outfits(s,d.id,'Try on clothes'):stock(d.items,false)}
 ${d.mail?B('write','Leave a postcard','PenLine','','primary'):muted('The owner has closed their mailbox.')}
 </aside></div>`;
}
function album(){
 return `<div class="stRow"><h2>My passport</h2>${B('blocks','Blocked players','ShieldCheck','','mSoft')}</div>
 ${muted('Tap a stamp to visit again. Saved shops come first. Only open shops appear here.')}
 <div class="stAlbum">${state.album.map(s=>`<button data-st="visit" data-id="${s.id}">${mark(s)}<b>${s.saved?I('Heart',15):''} ${esc(s.name)}</b><span>${labels[s.boutique?'boutique':s.kind]} · ${when(s.first)}</span></button>`).join('')}</div>
 ${!state.album.length?B('wander','Visit a random shop','Shuffle','','primary'):''}`;
}
function mailbox(){
 let body='';
 if(sub==='notes')body=state.cards.map(c=>{
  const mine=c.sender===state.me.id;
  return `<article class="stCard"><div class="stRow"><b>${mine?'To':'From'} ${esc(c.name)}</b>${I(seal[c.seal],25)}</div>
   <blockquote>${esc(c.body)}</blockquote>
   ${c.answer?`<section><b>${mine?'Reply':'You wrote'}</b><p>${esc(c.answer)}</p></section>`:''}
   <div class="stRow"><span>${when(c.sent)}</span><div class="stFlex">
   ${!mine&&!c.answer?B('reply','Reply','PenLine',c.id,'stInk'):''}${c.open?B('visit','Visit','House',c.other,'stInk'):''}${B('safety','Safety','ShieldCheck',c.other,'stInk')}</div></div></article>`;
 }).join('');
 else body=state[sub].map(x=>`<article class="stPanel">${tray(x.gift)}
 ${sub==='received'?`<p>${esc(x.gift.note)}</p>${x.dedication?`<p>From a stranger · ${esc(x.dedication)}</p>`:''}
 <div class="stFlex">${B('keepsake','Keep','Bookmark',x.id,'outline')}${B('visit','Visit','House',x.seller,'mSoft')}${B('safety','Safety','ShieldCheck',x.seller,'mSoft')}${x.sponsor?B('safety','Gift safety','ShieldCheck',x.sponsor,'mSoft'):''}</div>`:
 sub==='sales'?muted(`${x.paid?'+1 stamp':'Free gift'} · ${x.paidAhead?'Paid forward':'Collected'} · ${when(x.sold)}`):
 `<p>${esc(x.dedication)}</p>${muted(x.collected?'Picked up on '+when(x.collected):'Waiting for the next visitor.')}`}</article>`).join('');
 return `<div class="stRow"><h2>Mailbox</h2>${B('view','Refresh','RefreshCw','mailbox','outline')}</div>
 <div class="stFlex stSub">${Object.entries({notes:'Postcards',received:'Purchases',sales:'Sales',sponsored:'Paid forward'}).map(([k,t])=>B('sub',t,'',k,'stTab',sub===k)).join('')}</div>
 ${body?`<div class="stLetters">${body}</div>`:`<div class="stPanel stEmpty">${I('MailOpen',42)}<h3>${({notes:'Your first postcard goes here',received:'Your purchases will appear here',sales:'No sales yet',sponsored:'Surprise the next visitor'})[sub]}</h3>
 ${muted(sub==='sponsored'?'Choose a one-stamp item and pay it forward. You’ll see when another player collects it.':'Your mailbox keeps your latest activity. Visit a shop to start an exchange.')}${B('wander','Visit a random shop','Shuffle','','primary')}</div>`}`;
}
function draw(){
 if(!active()||!panel())return;
 panel().innerHTML=`<section class="street">${state?`<div class="stBar">${pager()}${timestamp()}</div>`:''}${status()}
 ${state&&view==='door'&&state.door?visit():state&&view==='shop'?shop():state&&view==='album'?album():state&&view==='mailbox'?mailbox():home()}</section>`;
 showBadge();
}
function showBadge(){
 const k=$('#stCount'),n=(state?.unread||0)+(state?.sales||0);
 if(k)k.textContent=n?String(n):'';
}
function pause(){clearInterval(clock)}
async function call(action,args={}){
 const res=await fetch('/dusk/street',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...args}),signal:AbortSignal.timeout(14000)});
 const body=await res.json();
 if(body.login){login=true;state=null;return null}
 if(!res.ok)throw new Error(body.error||'Try again later.');
 login=false;return body;
}
async function go(action,args={},next='home',callback){
 if(pending)return;
 pending=true;failure='';
 const el=$('#marketContent');const original=$('dialog[open] .sheetHead');
 el?.setAttribute('aria-busy','true');
 try{
  const s=await call(action,args);
  if(!s){close();if(!active())setPage('exchange');else draw();return}
  state=s;
  if(!s.door&&next==='door')next='home';
  if(original&&original===$('dialog[open] .sheetHead'))close();
  if(s.empty)failure='No other open shops match right now. Try a different kind, or share your shop link.';
  view=s.empty?'home':next;
  if(!active()){
    if(['post','publish'].includes(action))setPage('exchange');
    else if(!api.walking())return;
    else if(['block','report'].includes(action))document.dispatchEvent(new CustomEvent('streetBlock',{detail:args.shop}));
    else document.dispatchEvent(new CustomEvent('shopChange'));
  }
  else draw();
  if(!['save','reply','write','withdraw'].includes(action))window.scrollTo(0,0);
  if(s.door?.first)sound();
  if(callback)callback(s);
 }catch(e){
  failure=e.name==='Error'?e.message:'Can’t reach the street. Refresh before trying again.';
  const msg=$('dialog[open] .stError')||$('.street .stError');
  if(msg&&state)msg.textContent=failure;else if(active()){if(hashId())history.replaceState(null,'',location.pathname);draw()}else flash(failure);
 }finally{el?.removeAttribute('aria-busy');pending=false}
}
function mount(){
 pause();
 if(!live){draw();return}
 clock=setInterval(async()=>{
  if(!active()||!state||pending||document.hidden)return;
  try{const pulse=await call('pulse');if(pulse&&state){Object.assign(state,pulse);showBadge()}}catch{}
 },35000);
 const deep=hashId();
 if(deep){view='home';draw();go('visit',{shop:deep},'door',()=>history.replaceState(null,'',location.pathname));return}
 if(!state&&!login&&!pending){draw();go('home');return}
 draw();
}
window.addEventListener('hashchange',()=>{if(live&&hashId()&&active())mount()});
function offer(){return live?`<h3>Market street</h3>${muted('Sell this at your public shop or leave it for free. The maker’s note opens on collection.')}${btn('stockOnline','Put on shelf','House','','primary')}`:onlineLink()}
function sell(g){
 if(state?.me?.open&&state.me.shop?.boutique)return dialog('Boutique open',muted('Switch back to your previous shop in Clothing shop to offer gifts on its shelf.'));
 prepared=safeGift(g);
 if(!state||!state.me.open){
   if(!state){close();view='shop';setPage('exchange');return}
   publishForm();return;
 }
 dialog('Put on your shelf',`${tray(prepared)}${muted('At '+esc(state.me.shop.name)+' · One visitor can claim this. Your note opens on collection.')}
 ${prepared.note?`<blockquote>${esc(prepared.note)}</blockquote>`:''}
 ${actions(B('post','Offer free','Gift',0)+B('post','Sell for 1 stamp','Stars',1,'primary'))}`);
}
function publishForm(){
 host=state.me.shop?.host??0;mail=state.me.mail;draftShop=publicCopy();
 dialog(state.me.open?'Update public shop':'Open a public shop',
 `<div id="stPreview">${windowView(draftShop)}</div><p><b>${esc(draftShop.name)}</b> · ${esc(draftShop.tag)}</p>
 <h3>Choose a shopkeeper</h3><div class="stHosts">${Array.from({length:10},(_,i)=>`<button data-st="host" data-id="${i}" aria-label="Host ${i+1}" aria-pressed="${i===host}">${V.draw(i)}</button>`).join('')}</div>
 <label class="switch">Accept postcards<input type="checkbox" id="stMail" ${mail?'checked':''}></label>
 ${muted('Strangers will see this shop, its sign, tagline, display and listings. Changing shops keeps your current stock. Your room, journal and ChatGPT profile stay private.')}
 ${actions(B('publish',state.me.open?'Update public shop':'Publish shop','House','','primary'))}`);
}
function showItem(o){
 const me=state.me,d=state.door;
 dialog(o.paidAhead?'Someone paid for you':d.shop.name,`${card(o.gift)}
 ${muted(o.paidAhead?'Collect this to open notes from the maker and a stranger.':'The maker’s note, if included, opens once you collect it.')}
 ${o.price&&me.balance<1?muted('Out of stamps. Offer something for sale to earn more.'):
 actions((o.price?B('dedicate','Pay it forward','Gift',o.id):'')+B('buy',o.price?'Buy for 1 stamp':'Collect for free','HandHeart',o.id,'primary'))}`);
}
function collect(o,account=state?.me?.id){
 const received=data().received;
 let r=received.find(g=>g.order===o.id&&g.account===account);
 if(!r){
   r={...safeGift(o.gift),id:crypto.randomUUID(),date:Date.now(),order:o.id,account,incoming:true};
   received.unshift(r);changed();
 }
 receipt(r);
}
function openMail(id){
 const isReply=!!id;
 const c=isReply?state.cards.find(c=>c.id===id):null;
 postSeal=state.door?.shop?.emblem||'moon';
 dialog(isReply?'Write a reply':'Leave a postcard',`${isReply?`<blockquote>${esc(c.body)}</blockquote>`:
 `<div class="stRow"><h3>To ${esc(state.door.shop.name)}</h3><div class="stMark">${mark(state.door.shop)}</div></div>`}
 <label class="field">Your message<textarea id="stNote" rows="4" maxlength="160" placeholder="${isReply?'A few words for your visitor…':'What made you stop here tonight?'}"></textarea></label>
 ${!isReply?`<div class="stFlex">${Object.entries(seal).map(([k,name])=>B('seal',k,name,k,'stTab',k===postSeal)).join('')}</div>`:''}
 ${muted('Only the two players and the site operator can read this. You’ll appear as '+esc(state.me.open?state.me.shop.name:'Traveler '+state.me.id)+'. Leave out links and contact details. Each postcard has room for one reply.')}
 ${actions(B(isReply?'answer':'send',isReply?'Send reply':'Send postcard','Send',id,'primary'))}`);
}
function choose(){
 prepared=null;
 const choices=data().book.filter(g=>!g.garment).slice(0,24);
 dialog('Stock your shelf',`${muted('Put a recent creation on display or make something new. Review the note and price before posting.')}
 ${btn('free','Make a gift','Gift','','primary')}<div class="stStock">${choices.map((g,i)=>`<button data-st="pick" data-id="${i}">${art(g)}<b>${esc(g.title)}</b></button>`).join('')}</div>`);
}
function safety(n){
 dialog('Keep your distance',`<p>Blocking hides both players’ shops and messages from each other. A report also records the shop and recent exchanges for review by the site operator.</p>
 <label class="field">Report reason<select id="stReason"><option value="abuse">Harmful content</option><option value="spam">Spam</option><option value="contact">Contact information</option><option value="other">Other</option></select></label>
 ${actions(B('block','Block only','ShieldCheck',n)+B('report','Report & block','ShieldCheck',n,'primary'))}`);
}
async function handle(k,v,t){
 const n=+v,d=state?.door,me=state?.me;
 if(pending)return;
 switch(k){
 case 'enter':close();api.enter(n);break;
 case 'view':prepared=null;if(v==='mailbox')sub='notes';go(v==='shop'?'home':v,{},v);break;
 case 'filter':kind=v;document.querySelectorAll('[data-st=filter]').forEach(x=>x.setAttribute('aria-pressed',x===t));break;
 case 'wander':go('random',{skip:d?.id||0,kind},'door');break;
 case 'visit':go('visit',{shop:n},'door');break;
 case 'save':go('save',{shop:d.id,saved:!d.saved},'door',()=>flash(d.saved?'Removed from favorites.':'Saved in your passport.'));break;
 case 'publishForm':prepared=null;publishForm();break;
 case 'host':draftShop.host=n;$('#stPreview').innerHTML=windowView(draftShop);document.querySelectorAll('[data-st=host]').forEach(x=>x.setAttribute('aria-pressed',x===t));break;
 case 'publish':go('publish',{shop:draftShop,mail:$('#stMail').checked},'shop',()=>{flash('Your shop is open.');if(prepared)sell(prepared)});break;
 case 'closeShop':dialog('Close your shop?',`<p>Visitors won’t find your shop or buy anything until you reopen. Existing mail, stamps and stock stay saved.</p>${actions(B('close','Close shop','Moon','','primary'))}`);break;
 case 'close':go('close',{},'shop');break;
 case 'choose':choose();break;
 case 'pick':sell(data().book.filter(g=>!g.garment)[n]);break;
 case 'post':go('post',{gift:prepared,price:n},'shop',()=>{prepared=null;flash('On the shelf.');sound()});break;
 case 'manage':{
  const o=state.stock.find(g=>g.id===n);
  dialog('On your shelf',card(o.gift)+(o.paidAhead?muted('A stranger paid for this. The next visitor can collect it for free.'):actions(B('withdraw','Withdraw','Trash2',n))));break
 }
 case 'withdraw':go('withdraw',{id:n},'shop');break;
 case 'item':showItem(d.items.find(g=>g.id===n));break;
 case 'buy':go('buy',{id:n},'door',s=>{
   const o=s.receipt;keep=o;sound(true);
     document.dispatchEvent(new CustomEvent('parlorReceipt',{detail:o}));
   dialog('Yours to keep',`${card(o.gift)}${o.dedication?`<h3>A stranger wrote</h3><blockquote>${esc(o.dedication)}</blockquote>`:''}
   ${muted('Saved in Mail under Purchases.')}
   ${actions(B('keep','Keep in guestbook','Bookmark')+(s.door?.mail?B('write','Write back','PenLine','','primary'):'')+B('safety','Safety','ShieldCheck',o.seller,'mSoft')+(o.sponsor?B('safety','Gift safety','ShieldCheck',o.sponsor,'mSoft'):''))}`);
 });break;
 case 'keep':collect(keep);break;
 case 'keepsake':collect(state.received.find(o=>o.id===n));break;
 case 'dedicate':dialog('Pay it forward',`${tray(d.items.find(o=>o.id===n).gift)}<p>Pay the maker one stamp. A stranger can collect the item for free and read your note. Check Mail to see when it reaches someone.</p>
 <label class="field">For the next visitor<textarea id="stForward" rows="3" maxlength="120" placeholder="A little gift for whoever comes next."></textarea></label>${muted('Leave out links and personal details.')}
 ${actions(B('sponsor','Give for 1 stamp','Gift',n,'primary'))}`);break;
 case 'sponsor':go('sponsor',{id:n,note:$('#stForward').value},'door',()=>{sound(true);flash('Waiting on the shelf for someone new.')});break;
 case 'write':openMail(0);break;
 case 'seal':postSeal=v;document.querySelectorAll('[data-st=seal]').forEach(x=>x.setAttribute('aria-pressed',x===t));break;
 case 'send':go('write',{shop:d.id,text:$('#stNote').value,seal:postSeal},'door',()=>{flash('Postcard delivered.');sound()});break;
 case 'reply':openMail(n);break;
 case 'answer':go('reply',{id:n,text:$('#stNote').value},'mailbox',()=>flash('Reply sent.'));break;
 case 'sub':sub=v;draw();break;
 case 'share':{
  const url=location.origin+'/#shop-'+(d?.id||me.id);
  try{await navigator.clipboard.writeText(url);flash('Shop link copied.')}catch{dialog('Shop link',`<input aria-label="Shop address" readonly value="${esc(url)}">`)}break
 }
 case 'safety':safety(n);break;
 case 'block':case 'report':go(k,{shop:n,reason:$('#stReason').value},'home',()=>flash(k==='report'?'Reported and blocked.':'Player blocked.'));break;
 case 'blocks':dialog('Blocked players',state.blocks.length?state.blocks.map(p=>`<div class="stRow">Traveler ${p.id} ${B('unblock','Unblock','',p.id)}</div>`).join(''):muted('You haven’t blocked anyone.'));break;
 case 'unblock':go('unblock',{shop:n},'album');break;
 }
}
document.addEventListener('click',event=>{
 const t=event.target.closest('button[data-st]');
 if(t)handle(t.dataset.st,t.dataset.id,t);
});
async function browse(id,own,showShelf=true){
 const result=await call(own?'home':'visit',own?{}:{shop:id});
 if(!result||!api.walking())return null;
 state=result;view=own?'shop':'door';
 const d=state.door,s=own?state.me.shop:d?.shop;
 if(!s)return null;
 if(showShelf)dialog(s.name,`<div class="stRow"><p>${esc(s.tag)}</p>${timestamp()}</div>
 ${stock(own?state.stock:d.items,own)}
 <div class="stFlex">${own?B('choose','Stock shelf','Plus','','primary'):(d.mail?B('write','Postcard','PenLine','','primary'):'')+B('save',d.saved?'Unsave':'Save shop','Heart','','outline')+B('safety','Safety','ShieldCheck',d.id,'mSoft')}</div>`);
 return s;
}
function openView(name){
 prepared=null;view='home';sub='notes';
 if(name!=='home'&&live&&!pending){
   go(name==='shop'?'home':name,{},name);
 }
 setPage('exchange');
}
function wares(){return (state?.door?.items||state?.stock||[]).map(o=>({id:o.id,...o.gift}))}
return {mount,offer,sell,pause,browse,openView,safety,wares,collect};
};
