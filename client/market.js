// Dusk Market. The journal is never used as a source for a gift or a listing.
window.createMarket=function market(api){
'use strict';
const {esc,icon,main,show,close,download,changed,flash,openPage}=api,$=s=>document.querySelector(s);
const G=window.DuskGoods,V=window.DuskVisitors,menu=G.menu;
const shops=['cafe','florist','bakery'],plural=['Coffee','Flowers','Bakery'];
const goods=['coffee','bouquet','pastry'],verbs=['Brew','Arrange','Bake'];
const palettes={
 jade:['Teahouse','#995e4b','#316662','#744437','#ffce83'],
 rose:['Rosewater','#bc746d','#b45368','#613d4a','#ffdec3'],
 lilac:['Iris','#826786','#514573','#593958','#ffd8ad'],
 ocean:['Harbor','#516a8b','#2b4867','#4d3838','#ffcd91'],
 rust:['Paprika','#bd6746','#963e35','#623a35','#ffd18c'],
 fern:['Wild thyme','#77927b','#435540','#694336','#ffdf95'],
 honey:['Marigold','#ce9446','#b96032','#643b31','#ffde8b'],
 night:['Ink','#48405b','#373046','#513548','#dfc2e9']
};
const inks=['#e5b58b','#87b19c','#f2a0a0','#728dad','#edbf60','#967aa5','#f7ead5','#834556','#598a8a'];
const paint=(s,k)=>{const [,wall,awning,wood,trim]=palettes[k];Object.assign(s,{wall,awning,wood,trim})};
function shop(kind){
 const n=shops.indexOf(kind);
 const s={kind,name:['Moonbeam','Wild Thyme','Butter & Bloom'][n],stripe:true,plant:true,lights:true,sign:['arch','oval','board'][n],weather:['rain','petals','still'][n],sky:'dusk',emblem:['moon','leaf','heart'][n],tag:['Coffee for the long way home','A little wildness to take home','Warm from the oven'][n]};
 paint(s,['jade','rose','honey'][n]);return s
}
const cast=[
 ['Clover','Late-shift florist',['I just closed the shop. I kept one tiny rose for myself this time.','That rose took root in a jam jar. I’m taking its first cutting to a friend.','My friend put our two roses in the window. Yesterday someone asked if we sold them.'],['This one is just for me.','I’ll tell her you helped.','Maybe we’ll open a second little shop.']],
 ['Finn','Night bus driver',['It’s the last bus. There’s one passenger who always waves at the moon.','The moon-waver brought a telescope tonight. We looked at Saturn at the end of the line.','Now we stop for two minutes at the hill. The whole bus looks up.'],['I’ll wave back tonight.','It really does have rings!','Come for a ride sometime.']],
 ['Bram','Harbor keeper',['My little one starts school tomorrow. We packed the lunch bag twice.','The school bag came back full of pebbles. Every single one had a name.','We made a tiny lighthouse out of those pebbles. It lives on my desk.'],['This will go in the bag.','I think this one will be a favorite.','I saved a blue pebble for you.']],
 ['Miso','Bookseller',['I found a recipe written on the back of an old train ticket. I wonder who left it.','A regular recognized the handwriting. Apparently her grandfather made it every Sunday.','She brought the finished recipe to the shop. We shared it between the shelves.'],['I’ll use the ribbon as a bookmark.','I’ll save her a seat.','Here’s to the things people leave in books.']],
 ['Orla','Observatory guide',['The sky’s been cloudy for a week. I’m giving tonight’s star tour with a flashlight.','Someone on the tour made me a constellation out of paper stars.','The clouds cleared at last. We kept the paper stars up anyway.'],['A little light goes a long way.','I know exactly where to put this.','There’s a star in the window for you.']],
 ['Sora','Window gardener',['I’m moving tomorrow. The tallest thing I own is a basil plant.','We made it. The basil gets the best window in the apartment.','Someone downstairs smelled the basil. We made dinner together.'],['One more treasure to pack.','My windowsill is starting to feel like home.','Next time I’ll bring a leaf.']],
 ['Hazel','Costume maker',['It’s opening night. I sewed a secret pocket into every costume for good luck.','The lead left a tiny thank-you in her pocket. I only found it doing laundry.','It’s the last show tonight. I’ve hidden a note in every pocket.'],['I’m taking this backstage.','I’m keeping that note forever.','The curtain is going up. Wish us luck!']],
 ['Otis','Ferry cook',['The foghorn broke so we played a trumpet. The gulls weren’t impressed.','A trumpet player took the ferry. The gulls got a proper concert.','Sunday crossings have a little band now. I’m on the spoons.'],['My break just got better.','I think you’d like our trumpet player.','That deserves a round of applause.']],
 ['Mae','Apprentice painter',['I’ve been trying to paint the color of a street just after rain.','I mixed too much blue. My rainy street turned into a river.','I hung the painting at the laundromat. Someone added a paper boat.'],['I’m keeping this color in mind.','Maybe I’ll leave the river in.','I think the painting is finished.']],
 ['Kit','Radio host',['My first show starts at midnight. I hope at least one kitchen radio is on.','Someone requested a song for the people still doing dishes.','A whole bakery sings along now. I can hear them through the studio window.'],['This will get me to midnight.','I’ll play one for your shop.','Thank you for listening from the start.']]
];
const neighbors=[
 [5,"Sora and I put a sign between our pots. ‘Take a cutting, leave a cutting.’","I’ve been saving jam jars all week.","Someone left a whole potato in a teacup. Sora found it a spot between the roses.","It’s got two leaves. We’re keeping it."],
 [4,"Orla made a little timetable for my night bus. It’s got the moonrise in the last column.","I’m putting it right behind my seat.","A passenger said the moon was running late. I got to use my best driver voice.","‘We apologize for the delay in the sky.’"],
 [8,"Mae asked my little one to name a paper boat. We spent an hour on it over breakfast.","The shortlist was twelve names long.","We christened the boat Little Crumb. Its namesake is still stuck to the hull.","I’m on strict orders to leave it there."],
 [6,"I wonder how far the books I sell travel. Hazel sewed a little pocket inside one for me.","I slipped in a train ticket and a pencil.","The book came back with a sketch of the view from seat 14. I know that bend in the river.","I used to sit on that side too."],
 [1,"Finn lets me give a two-minute star tour on the night bus. I’ve timed it with a kitchen timer.","I can just fit in Saturn.","I asked the bus for a new constellation. A man in the back picked out a coat hanger.","Once you see it, it’s all you can see."],
 [0,"Clover showed me how to root basil in water. My downstairs neighbor wants six jars.","I suspect there’s a pesto plan.","We had enough basil for the whole building. Clover came over with a tiny spoon to taste it.","She went home with the big jar."],
 [3,"Miso gave me a stack of worn-out book jackets. I’m dressing a detective on a budget.","I’ve got just the mystery in mind.","The detective’s coat got a laugh on its own. The back says ‘Find out who did it on page 9.’","We had to give the coat a curtain call."],
 [9,"Kit wants to record my spoons for the radio. I’ve spent all morning auditioning cutlery.","The soup spoons have excellent timing.","My solo aired at midnight. This morning every passenger brought a spoon.","I’ve never had to conduct breakfast before."],
 [2,"Bram lent me a pebble to mix paint against. The label on the bottom said ‘Please return Ed.’","I’ve never painted a portrait this small.","I painted Ed on the riverbank in my laundromat picture. Bram’s kid spotted him straight away.","Apparently I got his good side."],
 [7,"I asked Otis to play spoons on my show. The studio clock kept ticking in the wrong key.","I put the clock in a sock.","A caller knew those spoons by ear. She used to cook on the same ferry as Otis.","Turns out she taught him the solo."]
];
const letters=['A small thing, made just for you.','I hope you find a little room to breathe tonight.','Take the long way if the sky is good.','Someone in a little shop is cheering you on.','You can rest here for a minute.','For the next good thing, however small.'];
const mini=(k,v,i,name)=>btn(k,name,i,v,'mTiny');
function btn(k,t,i='',v='',cls='',on=null){
 return `<button type="button" data-m="${k}" data-mv="${esc(v)}" class="${cls}" aria-label="${esc(t)}" title="${esc(t)}" ${on===null?'':`aria-pressed="${on}"`}>${i?icon(i,18):''}<span>${esc(t)}</span></button>`;
}
const orderList=[[0,0,0],[1,3,2],[3,1,3],[2,2,1],[0,2,2],[2,3,1],[1,0,0],[3,1,1],[0,3,3],[2,2,3]];
const original=()=>({index:0,shops:shops.map(shop),shift:0,queue:[0,1,2],served:[],visits:Array(10).fill(0),stars:0,recipes:[],book:[],drafts:{},picked:0,sound:true,received:[],presets:[]});
function data(){const d=api.data.market||=original();d.drafts||={};d.locals||={open:true,pace:'steady',invite:null};return d}
const current=()=>data().shops[data().index];
const person=()=>data().queue[data().picked]??data().queue[0];
const fields=k=>menu[k].fields;
const art=g=>g.garment?window.DuskGarment(g.garment):G.draw(g.kind,g.picks,g.color);
const desc=g=>g.garment?'Boutique · '+window.DuskLoomOptions.cut[g.garment.cut]:fields(g.kind).map((f,i)=>f.options[g.picks[i]]).join(' · ');
const pet=()=>window.duskCritter(api.data.pet,'idle');
const display=window.makeShopDisplay({art,esc,btn,scene,stylePanel,getShop:()=>drawShop,getRecipes:()=>data().recipes,flash,safeGift});
const shopScene=(s,editing=false)=>window.DuskStorefront(s,pet(),esc).slice(0,-6)+display.layer(s,editing)+'</svg>';
const active=()=>api.active&&!api.busy;
const seal={moon:'Moon',heart:'Heart',leaf:'Leaf',star:'Stars'};
const live=document.documentElement.hasAttribute('data-street');
let tab=live&&location.hash.startsWith('#shop-')?'exchange':'walk',drawShop=null,making=null,opened=null,chapter=0,preview=0,turn=0,ring,box='visitors',timeout,customTab='front',pressed=false;
const street=window.DuskStreet({live,icon,esc,main,show,close,flash,btn,art,card,desc,V,seal,safeGift,current,data,display,setPage,sound,changed,receipt,active:()=>active()&&tab==='exchange',walking:()=>active()&&tab==='walk',enter:id=>{world.destination(id);setPage('walk')}});
const world=window.DuskWalk({requestFor,localSale,api,live,street,esc,icon,show,close,flash,btn,sound,changed,data,setPage,active:()=>active()&&tab==='walk'});
function requestFor(p=person(),i=data().index){
 const d=data(),v=d.visits[p],pick=orderList[p].map((n,j)=>(n+v*(j+1)+i+j*i)%4);
 const [friend,a,b,c,e]=neighbors[p],last=d.book.find(g=>g.p===p&&!g.garment);
 let story=cast[p][2][v],reply=cast[p][3][v],need=v===0?2:3;
 if(v===3){story=a;reply=b}
 if(v===4){story=c;reply=e}
 if(v>=5){
   const title=last?.title||'your house special';
   const regular=[
    [`I told ${cast[friend][0]} about ‘${title}’. Could we try a new twist on it?`,'I’ll bring them here next time.'],
    [`I’m off early. Could you make something for two? ${cast[friend][0]} is waiting outside.`,'Good thing I brought the big bag.'],
    [`The last time I ordered ‘${title}’ I missed my bus. Worth it.`,'I checked the timetable this time.'],
    [`I’ve been telling everyone I know the best shop in town. Show me your favorite.`,'I’ll add it to my list of things to recommend.']
   ];
   [story,reply]=regular[(v-5)%4];need=[2,3,2,0][(v-5)%4];
 }
 return {kind:shops[i],picks:pick,visit:v,story,reply,need,person:p};
}
// A neighbor settles a ticket here once. Walk-ins share stories and stars with
// the counter without changing the counter's separate three-person queue.
function localSale(t,shop){
 const d=data(),p=t.index,stars=t.talked?3:2;
 const item=t.garment;
 const product=item?{kind:'boutique',garment:window.DuskStyle.garment(item.design),color:item.design.base,title:item.name,sku:item.sku}:
  {kind:t.kind,picks:[...t.picks],color:t.color,title:menu[t.kind].fields[0].options[t.picks[0]]};
 const g={id:crypto.randomUUID(),date:Date.now(),p,visit:d.visits[p],shift:d.shift,...product,note:'',
  story:t.story,reply:t.reply,shop:shop.name,seal:['moon','star','heart','leaf'][p%4],
  stars,walkIn:true,match:true,unlock:rewards.find(x=>x[0]>d.stars&&x[0]<=d.stars+stars)?.[1]||''};
 d.visits[p]++;d.stars+=stars;d.book.unshift(g);
 if(item&&api.data.localLooks?.[p])api.data.localLooks[p]=window.DuskFit(api.data.localLooks[p],g.garment);
 if(!item)for(const kind of shops)delete d.drafts[kind+'-'+p];
 api.saveMarketNow();return g
}
function sound(done=false){
 if(!api.data.prefs.shopChimes||!window.AudioContext)return;
 try{
   ring||=new AudioContext();if(ring.state==='suspended')ring.resume().catch(()=>{});
   (done?[392,523,659,784]:[490,733]).forEach((f,i)=>{
     const t=ring.currentTime+i*.11,g=ring.createGain(),osc=ring.createOscillator();osc.type='sine';osc.frequency.value=f;
     g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(done?.046:.022,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.72);
     osc.connect(g).connect(ring.destination);osc.start(t);osc.stop(t+.73);
   });
 }catch{}
}
function headerBtn(){return btn('style','Design shop','Palette','','pill glass mDesign')}
function rowChoices(action,obj,pick){
 return `<div class="mChoices">${Object.entries(obj).map(([k,v])=>btn(action,v,'',k,'',pick===k)).join('')}</div>`
}
function setPage(key){if(key!=='exchange')street.pause();tab=key;render();window.scrollTo(0,0)}
function head(){
 const d=data(),s=current();
 return `<div class="mTop"><div class="mName"><button data-m="shops" class="mChange"><span class="mSign">${icon(seal[s.emblem],18)}</span><h1>${esc(s.name)}</h1>${icon('ChevronDown',17)}</button><small>${esc(s.tag)}</small></div>
 <div class="mNav">${[['walk','Walk','PawPrint'],['counter','Counter','Coffee'],['exchange',live?'Visit shops':'Exchange',live?'Waypoints':'Mail'],['journal','Guestbook','BookHeart']].map(([k,t,i])=>btn('tab',t,i,k,'',tab===k)).join('')}</div>
 <div class="mStats">${btn('progress',String(d.stars)+' stars','Stars','','mStars')}${mini('sounds','','AudioLines','Soundscape')}</div></div>`
}
function render(){
 if(!api.active)return;
 const d=data(),s=current();
 document.body.classList.add('inMarket');
 if(tab==='walk'){world.mount();return}
 world.stop();
 main.innerHTML=`<section class="marketShell">${head()}<div id="marketContent"></div></section>`;
 if(tab==='exchange'){street.mount();return}
 if(tab==='journal'){guestbook();return}
 $('#marketContent').innerHTML=`<div class="mLayout">
 <div class="mVisual"><div id="shopScene">${shopScene(s)}</div>
 <div class="mFoot"><div class="mKinds">${shops.map((k,i)=>btn('switch',plural[i],['Coffee','Flower2','Flame'][i],i,'',i===d.index)).join('')}</div>
 ${btn('free','Create a gift','Gift','','mSoft')}</div></div>
 <div class="mSide" id="mSide"></div></div>`;
 counter();
}
function leave(){world.stop();street.pause();document.body.classList.remove('inMarket');clearTimeout(timeout);turn++;pressed=false}
function counter(){
 const d=data(),p=person();
 const slot=$('#mSide');if(!slot)return;
 const queue=`<div class="mQueue"><div class="mLine"><small>Shift ${d.shift+1}</small><span>${d.served.length} / 3 served</span></div><div class="mSeats">
 ${d.queue.map((n,i)=>`<button data-m="seat" data-mv="${i}" aria-pressed="${d.picked===i}" aria-label="Take ${cast[n][0]}’s order">${V.draw(n)}<b>${cast[n][0]}</b></button>`).join('')}
 ${d.served.map(x=>`<button class="mFinished" data-m="receipt" data-mv="${x.id}" aria-label="See ${cast[x.p][0]}’s order">${V.draw(x.p,true)}${icon('CircleCheck',19)}</button>`).join('')}
 </div></div>`;
 if(!d.queue.length){
   slot.innerHTML=`<div class="mTicket mClose"><div class="mKicker">${icon('MoonStar')}Shift ${d.shift+1} complete</div>
   <h2>Three small stories.</h2><div class="mGroup">${d.served.map(g=>`<span>${V.draw(g.p,true)}</span>`).join('')}</div>
   <p>You served ${d.served.map(g=>cast[g.p][0]).join(', ')} and earned ${d.served.reduce((a,b)=>a+b.stars,0)} stars. Their notes are in your guestbook.</p>
   ${btn('another','Open next shift','Sunrise','','mMain')}${btn('rest','Close up and write','Feather','','mInk')}</div>${queue}`;return;
 }
 const r=requestFor(),[name,job]=cast[p],need=fields(r.kind);
 slot.innerHTML=`<article class="mTicket">
 <div class="mKicker"><span>${icon('ScrollText',15)}Order ${String(d.book.length+1).padStart(3,'0')}</span><span>${r.visit?'Returning guest':'First visit'}</span></div>
 <div class="mGuest">${V.draw(p)}<div><h2>${name}</h2><span>${job}</span></div></div>
 <blockquote>“${esc(r.story)}”</blockquote>
 <div class="mPerf"></div>
 <div class="mOrder"><h3>${['Coffee order','Flower order','Bakery order'][d.index]}</h3>
 ${need.map((f,i)=>`<div><small>${esc(f.name)}</small><b>${i<r.need?esc(f.options[r.picks[i]]):'Surprise me'}</b></div>`).join('')}</div>
 ${btn('order',verbs[d.index]+' for '+name,'',p,'mMain')}
 <small class="mStoryTag">${icon('BookOpen',13)}Fictional guest · ${r.visit<5?'Chapter '+(r.visit+1)+' of 5':'Regular · Visit '+(r.visit+1)}</small></article>${queue}`;
}
function shopMenu(){
 const d=data();
 show('shops','Your shops',`<p class="sub">Three storefronts, one guestbook. Each shop remembers its own design.</p>
 <div class="mSelectShops">${d.shops.map((s,i)=>`<button data-m="switch" data-mv="${i}" aria-pressed="${i===d.index}"><div>${shopScene(s)}</div><b>${esc(s.name)}</b><small>${plural[i]}</small></button>`).join('')}</div>
 <div class="actions">${btn('photo','Shop photo','Camera','','outline')}${btn('style','Design this shop','Palette','','primary')}</div>`)
}
function style(focus=-1){
 drawShop=structuredClone(current());display.start(focus);customTab=focus>=0?'display':'front';
 show('shopStyle','Design your shop',`<div class="mDesigner"><div id="previewShop"></div><div class="mDesignerRight"><div class="mSub" id="designTabs"></div><div id="designControls"></div></div></div>
 <div class="mDesignDone">${btn('random','Surprise me','Shuffle','','outline')}${btn('apply','Save design','Check','','primary')}</div>`);
 stylePanel();scene();
}
function scene(){if($('#previewShop'))$('#previewShop').innerHTML=shopScene(drawShop,customTab==='display').replace('xMidYMid slice','xMidYMid meet')}
function stylePanel(){
 const s=drawShop;
 $('#designTabs').innerHTML=rowChoices('customTab',{front:'Shop',color:'Colors',mood:'Mood',display:'Display',saved:'Saved'},customTab);
 let html='';
 if(customTab==='front')html=`<label class="field">Shop name<input data-edit-shop="name" maxlength="22" value="${esc(s.name)}"></label>
 <label class="field">Tagline<input data-edit-shop="tag" maxlength="60" value="${esc(s.tag)}"></label>
 <h3>Sign</h3>${rowChoices('sign',{arch:'Arch',board:'Board',oval:'Oval'},s.sign)}
 <h3>Emblem</h3>${rowChoices('emblem',{moon:'Moon',heart:'Heart',star:'Star',leaf:'Leaf'},s.emblem)}`;
 if(customTab==='color')html=`<h3>Paint collections</h3><div class="mPaintGrid">${Object.entries(palettes).map(([k,[title,a,b,c,e]])=>`<button data-m="theme" data-mv="${k}"><i style="background:linear-gradient(118deg,${a} 30%,${b} 30% 56%,${c} 56% 80%,${e} 80%)"></i>${title}</button>`).join('')}</div><h3>Mix your own</h3><div class="mColors">${['wall','awning','wood','trim'].map(k=>`<label><input type="color" data-edit-shop="${k}" value="${s[k]}">${k}</label>`).join('')}</div>`;
 if(customTab==='mood')html=`<h3>Time of day</h3>${rowChoices('sky',{dusk:'Dusk',night:'Night',morning:'Morning'},s.sky)}
 <h3>Weather</h3>${rowChoices('weather',{rain:'Rain',petals:'Petals',snow:'Snow',still:'Clear'},s.weather)}
 <h3>Finishing touches</h3>${[['stripe','Striped canopy'],['lights','String lights'],['plant','Plants']].map(([k,t])=>`<label class="switch">${t}<input type="checkbox" data-edit-shop="${k}" ${s[k]?'checked':''}></label>`).join('')}`;
 if(customTab==='display')html=display.panel();
 if(customTab==='saved')html=`<p class="sub">Keep a look to use in any of your shops. Your shop name and tagline stay the same.</p>
 <label class="field">Look name<input id="styleTitle" placeholder="Sunday morning" maxlength="26"></label>
 ${btn('keepStyle','Keep this look','Plus','','outline mKeep')}
 ${data().presets.map((p,i)=>`<div class="mPreset"><button data-m="loadStyle" data-mv="${i}"><i style="background:${p.awning}"></i>${esc(p.title)}</button>${mini('deleteStyle',i,'Trash2','Remove')}</div>`).join('')}`;
 $('#designControls').innerHTML=html;
}
function lookOnly(s){
 const {kind,name,tag,title,...rest}=s;return structuredClone(rest)
}
function safeGift(g){
 if(!g||!shops.includes(g.kind)||!Array.isArray(g.picks)||g.picks.length!==3||g.picks.some(x=>!Number.isInteger(x)||x<0||x>3))throw Error('Invalid gift');
 const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 return {kind:g.kind,picks:[...g.picks],color:typeof g.color==='string'&&/^#[a-f\d]{6}$/i.test(g.color)?g.color:'#e5b58b',title:text(g.title,34)||'House special',shop:text(g.shop,22)||'Dusk',note:text(g.note,160),seal:typeof g.seal==='string'&&Object.hasOwn(seal,g.seal)?g.seal:'heart'};
}
function readMarket(src){
 const d=original(),fail=()=>{throw new Error('Invalid market')};
 const list=v=>Array.isArray(v)?v:fail();
 const integer=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:fail();
 const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:fail();
 const one=(v,keys)=>keys.includes(v)?v:fail();
 const prop=o=>{
  const v={x:integer(o.x,960),y:integer(o.y,710),r:integer(o.r,180,-180),size:integer(o.size,225,25),flip:!!o.flip,a:color(o.a),b:color(o.b)};
  if(o.recipe)v.recipe={...safeGift(o.recipe),note:''};
  else v.k=one(o.k,display.eligible);
  return v;
 };
 const theme=o=>({
  wall:color(o.wall),awning:color(o.awning),wood:color(o.wood),trim:color(o.trim),
  stripe:!!o.stripe,plant:!!o.plant,lights:!!o.lights,
  sign:one(o.sign,['oval','board','arch']),emblem:one(o.emblem,Object.keys(seal)),
  weather:one(o.weather,['still','rain','snow','petals']),sky:one(o.sky,['dusk','night','morning']),
  display:list(o.display||[]).slice(0,40).map(prop)
 });
 d.index=integer(src.index,2);
 if(src.locals)d.locals={open:src.locals.open!==false,pace:one(src.locals.pace,['steady','slow','busy']),invite:src.locals.invite==null?null:integer(src.locals.invite,9)};
 d.shops=shops.map((kind,i)=>{
   const s=src.shops[i];if(s.kind!==kind)fail();
   return {kind,...theme(s),name:text(s.name,22)||shop(kind).name,tag:text(s.tag,60)}
 });
 d.presets=list(src.presets).map(p=>({...theme(p),title:text(p.title,26)}));
 d.recipes=list(src.recipes).map(r=>({...safeGift(r),note:''}));
 d.received=list(src.received).map(g=>({...safeGift(g),id:crypto.randomUUID(),date:Number.isSafeInteger(g.date)?g.date:0,incoming:true}));
 d.shift=integer(src.shift,1000000);
 d.queue=list(src.queue).map(n=>integer(n,9));
 d.picked=integer(src.picked,Math.max(0,d.queue.length-1));
 if(src.invited!=null)d.invited=integer(src.invited,9);
 d.book=list(src.book).map(g=>{
   let item;
   if(g.kind==='boutique'){
     const garment=window.DuskStyle.garment(g.garment);
     if(!garment||g.p==null||g.walkIn!==true)fail();
     item={kind:'boutique',garment,color:garment.base,title:text(g.title,28),sku:text(g.sku,36),shop:text(g.shop,22),seal:'heart',note:''};
   }else item=safeGift(g);
   const rec={...item,id:crypto.randomUUID(),date:Number.isSafeInteger(g.date)?g.date:0,p:g.p===null?null:integer(g.p,9)};
   if(rec.p!==null){
     Object.assign(rec,{story:text(g.story,190),reply:text(g.reply,150),visit:integer(g.visit,1000000),shift:integer(g.shift,d.shift),stars:integer(g.stars,3,1),unlock:text(g.unlock,30),match:!!g.match});
     d.stars+=rec.stars;d.visits[rec.p]++;
     rec.walkIn=g.walkIn===true;
     if(!rec.walkIn&&rec.shift===d.shift)d.served.unshift({p:rec.p,id:rec.id,stars:rec.stars});
   }
   return rec
 });
 const waiting=[...d.queue,...d.served.map(o=>o.p)];
 if(waiting.length!==3||new Set(waiting).size!==3)fail();
 for(const g of Object.values(src.drafts||{})){
   const p=g.p===null?null:one(g.p,d.queue),key=g.kind+'-'+(p??'free');
   d.drafts[key]={...safeGift(g),key,p,done:!!g.done,title:text(g.title,34)};
 }
 return d;
}
async function storefrontPhoto(s){
 const image=new Image();
 const source=shopScene(s).replace('<svg ','<svg width="1920" height="1420" ');
 const path=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
 try{
   image.src=path;await image.decode();
   const c=document.createElement('canvas');c.width=1920;c.height=1420;
   c.getContext('2d').drawImage(image,0,0,c.width,c.height);
   c.toBlob(b=>{if(b)download(b,'Dusk-shop.png')},'image/png');
 }catch{flash('Couldn’t save this picture. Try a recent browser.')}
 finally{URL.revokeObjectURL(path)}
}
function draft(forOrder=false){
 const s=current(),d=data(),p=person(),key=s.kind+'-'+(forOrder?p:'free');
 const r=forOrder?requestFor():null;
 making=d.drafts[key]||{key,p:forOrder?p:null,kind:s.kind,picks:[0,0,0],color:inks[d.index],title:'',note:'',seal:s.emblem,shop:s.name,done:false};
 making.shop=s.name;d.drafts[key]=making;preview=-1;pressed=false;
 show('make',r?verbs[d.index]+' for '+cast[p][0]:'Make a gift',`
 <div class="mMaker"><div class="mMade" id="mMade"></div><div class="mWorkshop">
 ${r?`<div class="mRequest">${V.draw(p)}<div><b>${cast[p][0]} would like</b><span>${fields(s.kind).map((f,i)=>i<r.need?esc(f.options[r.picks[i]]):'Your choice').join(' · ')}</span></div></div>`:''}
 <div id="mRecipeOptions"></div></div></div><div id="mSteps"></div>`);
 refreshDraft();
}
function workingGift(){
 const g=safeGift(making);
 if(!making.title.trim())g.title=fields(g.kind)[1].options[g.picks[1]]+' '+fields(g.kind)[0].options[g.picks[0]];
 return g;
}
function refreshDraft(){
 const g=workingGift(),d=data(),step=making.done,order=making.p!==null;
 const r=order?requestFor(making.p):null;
 $('#mMade').innerHTML=`<div class="mMedal">${icon(seal[g.seal],25)}</div>${art(g)}<h2 id="mGiftTitle">${esc(g.title)}</h2><span>${esc(desc(g))}</span>
 ${step?`<blockquote id="mNoteView">${esc(g.note||'A note for the road…')}</blockquote>`:''}`;
 const field=$('#mRecipeOptions');
 if(!step){
   field.innerHTML=fields(g.kind).map((f,j)=>`<h3>${esc(f.name)}${order&&j<r.need?`<small>${r.picks[j]===g.picks[j]?'✓ Match':esc(f.options[r.picks[j]])+' requested'}</small>`:''}</h3>
   <div class="mChoices">${f.options.map((s,i)=>btn('mix',s,'',j+'-'+i,'',g.picks[j]===i)).join('')}</div>`).join('')+
   `<h3>${['Cup','Wrap','Plate'][d.index]} color</h3><div class="mTints">${inks.map(c=>`<button data-m="tint" data-mv="${c}" style="background:${c}" aria-label="Choose ${c}" aria-pressed="${c===g.color}"></button>`).join('')}<input aria-label="Custom color" id="mTint" type="color" value="${g.color}"></div>
   <label class="field">Name your creation<input id="mCustom" maxlength="34" value="${esc(making.title)}" placeholder="${esc(g.title)}"></label>`;
 }else{
   field.innerHTML=`<label class="field">Slip in a note <small>Optional</small><textarea id="mNote" rows="3" maxlength="160" placeholder="For a rainy walk home…">${esc(g.note)}</textarea></label>
   <div class="mIdeas">${[0,1,2].map(i=>btn('phrase',['A little warmth','A quiet wish','Something else'][i],i===2?'Shuffle':'',i)).join('')}</div>
   <h3>Seal</h3><div class="mChoices">${Object.entries(seal).map(([k,i])=>btn('seal',k,i,k,'',g.seal===k)).join('')}</div>
   <p class="sub">${order?'This order stays in your guestbook. You choose what to share.':'You can save a private copy, make a gift code or offer it on a shared counter.'}</p>`;
 }
 $('#mSteps').innerHTML=`<div>${step?btn('back','Recipe','ChevronLeft','','outline'):btn('recipes','Recipe book','BookOpen','','outline')}</div>
 <div>${!step?btn('wrap','Wrap & add note','Mail','','primary'):order?btn('serve','Serve '+cast[making.p][0],'HandHeart','','primary'):btn('saveGift','Finish gift','Gift','','primary')}</div>`;
}

const rewards=[[0,'Moonbeam','jade'],[3,'Midnight tea','night'],[8,'Apricot lane','honey'],[15,'Berry cordial','rose'],[23,'Sage & cedar','fern'],[33,'Sea glass','ocean'],[48,'Lavender fields','lilac'],[65,'Spiced apple','rust']];
function progress(){
 const d=data(),next=rewards.find(x=>d.stars<x[0]);
 show('shopRewards','House specials',`<p>You have ${d.stars} stars. Walk-ins pay two stars and tip one more if you chat. At the Counter, get one for each order, one for matching the request and one for a note. Stars never expire.</p>
 <div class="mMeter"><span style="width:${Math.min(100,d.stars/(next?.[0]||65)*100)}%"></span></div>
 <p class="sub">${next?`${next[0]-d.stars} more for ${next[1]}.`:'Every special is yours.'} These keepsake recipes are extra designs. All ingredients are available from the start.</p>
 <div class="mBoxGrid">${rewards.map(([n,t,k],i)=>{
 const g=special(i);
 return `<button data-m="special" data-mv="${i}" ${d.stars<n?'disabled':''}>${art(g)}<b>${t}</b><small>${d.stars<n?'At '+n+' stars':'Make this'}</small></button>`
 }).join('')}</div>`);
}
function special(i){
 return {kind:current().kind,picks:[i%4,(Math.floor(i/4)+i)%4,(i*3)%4],title:rewards[i][1],color:palettes[rewards[i][2]][2],seal:['moon','leaf','heart','star'][i%4]};
}
function recipes(){
 const d=data(),list=d.recipes.filter(g=>g.kind===making.kind);
 show('shopRecipes','Recipe book',`<p class="sub">Pick a favorite from this shop or try an earned house special.</p>
 <div class="mBoxGrid">${list.map(g=>`<button data-m="useRecipe" data-mv="${d.recipes.indexOf(g)}">${art(g)}<b>${esc(g.title)}</b><small>${esc(desc(g))}</small></button>`).join('')}
 ${rewards.map(([n,t],i)=>d.stars>=n?`<button data-m="loadSpecial" data-mv="${i}">${art(special(i))}<b>${t}</b><small>House special</small></button>`:'').join('')}</div><div class="actions">${btn('returnDraft','Back','ChevronLeft','','outline')}</div>`);
}
function bookmark(g){
 const st=data(),id=st.recipes.findIndex(r=>r.kind===g.kind&&r.color===g.color&&r.picks.join()===g.picks.join());
 if(id>=0)st.recipes.splice(id,1);
 else{
   const recipe=safeGift(g);recipe.note='';st.recipes.unshift(recipe)
 }
 changed();if($('#mFav'))$('#mFav').innerHTML=fav(g);
}
function fav(g){
 const saved=data().recipes.some(r=>r.kind===g.kind&&r.color===g.color&&r.picks.join()===g.picks.join());
 return btn('bookmark',saved?'Recipe saved':'Save recipe',saved?'Check':'Bookmark','','mSoft',saved)
}
function serve(isOrder){
 if(pressed||!making||isOrder!==(making.p!==null)||!making.done)return;
 pressed=true;
 const d=data(),g=workingGift(),p=making.p;
 g.id=crypto.randomUUID();g.date=Date.now();g.p=p;
 if(isOrder){
   const r=requestFor(p);if(p!==person())return;
   g.match=g.picks.slice(0,r.need).every((v,i)=>v===r.picks[i]);
   g.stars=1+Number(g.match)+Number(!!g.note);
   const old=d.stars;d.stars+=g.stars;
   g.unlock=rewards.find(x=>x[0]>old&&x[0]<=d.stars)?.[1]||'';
   g.reply=g.match?r.reply:['I usually take it a little differently. I’ll give this one a try.','I hadn’t pictured these colors together. I’ll find them a vase.','A different flavor today! I’m taking it home for later.'][d.index];
   g.story=r.story;g.visit=r.visit;g.shift=d.shift;d.visits[p]++;d.served.push({p,id:g.id,stars:g.stars});
   d.queue.splice(d.picked,1);d.picked=0;
 }
 d.book.unshift(g);
 if(isOrder)for(const kind of shops)delete d.drafts[kind+'-'+p];
 else delete d.drafts[making.key];
 making=null;changed();sound(true);render();receipt(g,true);
}
function card(g){
 return `<div class="keepsake" style="--seal:${g.color}"><div class="kepTop">${icon(seal[g.seal],19)}${esc(g.shop)}</div>${art(g)}<h2>${esc(g.title)}</h2><small>${esc(desc(g))}</small>${g.note?`<blockquote>${esc(g.note)}</blockquote>`:''}</div>`
}
function receipt(g,fresh=false){
 if(!g)return;
 opened=g;
 const local=Number.isInteger(g.p),d=data();
 if(g.garment){
  show('shopReceipt','Boutique sale',`<div class="mReceipt">${card(g)}
   <div class="mSummary"><div class="mThanks">${V.draw(g.p,true)}<div><b>${cast[g.p][0]}</b><small>Visit ${g.visit+1} · Local customer</small></div></div>
   <p>“${esc(g.reply)}”</p><div class="mEarnings">${icon('Stars',18)}+${g.stars} stars${g.stars===3?' · Includes a tip':''}</div>
   ${g.unlock?`<p class="sub">New house special · ${esc(g.unlock)}</p>`:''}</div></div>
   <div class="actions">${btn('done','Done','Check','','primary')}</div>`);
  return
 }
 show('shopReceipt',fresh?(local?'Order served':'Your gift is ready'):'Keepsake',`<div class="mReceipt">${card(g)}
 <div class="mSummary">${local?`<div class="mThanks">${V.draw(g.p,true)}<div><b>${cast[g.p][0]}</b><small>Visit ${g.visit+1} · Story guest</small></div></div><p>“${esc(g.reply)}”</p>
 <div class="mEarnings">${icon('Stars',18)}+${g.stars} stars${g.match?' · Matched order':''}</div>
 ${g.unlock?`<p class="sub">New house special · ${esc(g.unlock)}</p>`:''}`:`<p>${g.incoming?'Someone made this for you. Keep it on your shelf or make something in return.':'Give this creation to someone, offer it at your counter or keep a copy for your room.'}</p>`}
 <div class="mSaveList"><span id="mFav">${fav(g)}</span>${btn('toRoom','Put in room','HousePlus','','mSoft')}
 ${btn('displayGift','Display in shop','Stars','','mSoft')}
 ${btn('print','Save postcard','ImageDown','','mSoft')}
 ${btn('send','Give or sell','Gift','','mSoft')}</div></div></div>
 <div class="actions">${btn('done',fresh&&local?(d.queue.length?'Next guest':'Finish shift'):'Done','Check','','primary')}</div>`);
}
function guestbook(){
 const d=data();
 const list=box==='received'?d.received:box==='recipes'?d.recipes:d.book;
 $('#marketContent').innerHTML=`<article class="mCollection">
  <div class="mRow"><h2>Guestbook</h2>${btn('progress',d.stars+' stars','Stars','','mSoft')}</div>
  <div class="mSub">${rowChoices('book',{visitors:'Regulars',orders:'Creations',recipes:'Recipes',received:'Gifts'},box)}</div>
  ${box==='visitors'?`<p class="sub">Ten regulars, five chapters each. After three visits, their stories start to cross paths.</p>
  <div class="mCast">${cast.map(([name,job],i)=>`<button data-m="person" data-mv="${i}">${V.draw(i,!!d.visits[i])}<b>${name}</b><small>${job}</small><span>${Array.from({length:5},(_,j)=>`<i class="${d.visits[i]>j?'filled':''}"></i>`).join('')}</span></button>`).join('')}</div>`:
  list.length?`<div class="mCards">${list.map((g,i)=>`<button data-m="openEntry" data-mv="${i}">${art(g)}<b>${esc(g.title)}</b><small>${Number.isInteger(g.p)?cast[g.p][0]+' · Visit '+(g.visit+1):esc(g.shop)}</small></button>`).join('')}</div>`:
  `<div class="mEmpty">${icon('BookHeart',33)}<p>${box==='recipes'?'Choose Save recipe when you finish making something.':box==='received'?'Open a gift from someone in Exchange.':'Your first order will go here.'}</p>${btn('tab',box==='received'?'Visit Exchange':'Back to counter','ChevronRight',box==='received'?'exchange':'counter','outline')}</div>`}
 </article>`;
}
function biography(i){
 const d=data(),p=cast[i],notes=d.book.filter(g=>g.p===i);
 show('shopBio',p[0],`<div class="mThanks">${V.draw(i,true)}<div><b>${p[1]}</b><small>${notes.length} visits · Fictional guest</small></div></div>
 ${notes.length?notes.map(g=>`<button data-m="receipt" data-mv="${g.id}" class="mVisit">${art(g)}<span><b>${esc(g.title)}</b><small>${esc(g.story)}</small></span></button>`).join(''):'<p>This guest hasn’t called in yet. You can invite them to your next shift.</p>'}
 ${notes.length>=3?`<p>${btn('person','Meet '+cast[neighbors[i][0]][0],'Heart',neighbors[i][0],'mSoft')}</p>`:''}
 <div class="actions">${btn('invite',d.invited===i?'Invited for next shift':'Invite next shift','Mail',i,'outline')}</div>`);
}
function nextShift(){
 const d=data();if(d.queue.length)return;
 d.shift++;d.served=[];d.picked=0;
 const order=Array.from({length:10},(_,j)=>(j+3*d.shift)%10);
 order.sort((a,b)=>d.visits[a]-d.visits[b]);
 if(d.invited!=null){order.unshift(...order.splice(order.indexOf(d.invited),1));delete d.invited}
 d.queue=order.slice(0,3);changed();render();
}
function guestGallery(k){
 const d=data(),arr=box==='received'?d.received:box==='recipes'?d.recipes:d.book;
 const g=arr[k];
 if(box==='recipes'){d.index=shops.indexOf(g.kind);setPage('counter');draft();useRecipe(g)}
 else receipt(g);
}
function useRecipe(g){
 Object.assign(making,{title:g.title,seal:g.seal,picks:[...g.picks],color:g.color,done:false});
 data().drafts[making.key]=making;changed();draft(making.p!==null);
}
function shareCode(g){
 const bytes=new TextEncoder().encode(JSON.stringify(safeGift(g)));
 return 'DUSK1-'+btoa(Array.from(bytes,x=>String.fromCharCode(x)).join('')).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
}
function send(g){
 opened=g;
 show('shopSend','Give or sell',`<div class="mSending">${art(g)}<div><b>${esc(g.title)}</b><p class="sub">Includes the shop name, design and note. Anyone with the code can open it.</p></div></div>
 <h3>Gift code</h3><p class="sub">Send it yourself. The recipient can paste it into Exchange in Dusk.</p>
 <textarea class="mCode" aria-label="Gift code" readonly rows="2">${shareCode(g)}</textarea>
 <div class="mActions">${btn('copyCode','Copy code','Copy','','outline')+btn('print','Save postcard','Download','','outline')}</div>
 ${street.offer(g)}`);
}
function receive(){
 try{
   const text=$('#giftCode').value.trim();
   if(!/^DUSK1-[A-Za-z0-9_-]{10,3400}$/.test(text))throw Error();
   const raw=atob(text.slice(6).replaceAll('_','/').replaceAll('-','+'));
   const g=safeGift(JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)))));
   const got=data().received,old=got.find(x=>shareCode(x)===shareCode(g));
   if(!old){got.unshift({...g,incoming:true,id:crypto.randomUUID(),date:Date.now()});changed()}
   sound(true);receipt(old||got[0],true);
 }catch{$('#invalidGift').textContent='Check the gift code. It should start with DUSK1-.'}
}
async function postCard(g){
 const img=new Image(),source=art(g);
 const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
 try{
   img.src=url;await img.decode();
   const c=document.createElement('canvas');c.width=1200;c.height=1500;
   const t=c.getContext('2d');t.textAlign='center';
   const grad=t.createLinearGradient(0,0,1200,1500);grad.addColorStop(0,g.color);grad.addColorStop(1,'#493453');t.fillStyle=grad;t.fillRect(0,0,1200,1500);
   t.fillStyle='#fdf0d8';t.beginPath();t.roundRect(72,72,1056,1356,40);t.fill();
   t.lineWidth=3;t.strokeStyle='#bf8b58';t.strokeRect(106,106,988,1288);
   t.fillStyle='#704139';t.font='italic 50px Georgia';t.fillText(g.shop,600,211,850);
   t.drawImage(img,265,250,670,581);t.font='bold 69px Georgia';t.fillText(g.title,600,885,900);
   t.font='34px Georgia';t.fillText(desc(g),600,958,880);t.font='italic 43px Georgia';t.fillStyle='#483040';
   const lines=[];let acc='';
   for(const ch of g.note){if(t.measureText(acc+ch).width>855||ch==='\n'){lines.push(acc);acc=''}if(ch!=='\n')acc+=ch}
   lines.push(acc);t.save();t.translate(600,1155);t.scale(1,Math.min(1,5/lines.length));
   lines.forEach((s,i)=>t.fillText(s.trim(),0,53*(i-(lines.length-1)/2)));t.restore();
   t.font='36px Georgia';t.fillText('✦   D u s k   ✦',600,1350);
   c.toBlob(file=>{if(file)download(file,'Dusk-postcard.png')},'image/png')
 }catch{flash('This browser couldn’t make the postcard.')}finally{URL.revokeObjectURL(url)}
}
function claim(v){
 const d=data();d.index=+v;close();changed();setPage('counter');
}
function handle(k,v,b){
 const d=data(),n=+v,s=current();
 switch(k){
  case 'tab':setPage(v);break;
  case 'switch':claim(v);break;
  case 'seat':d.picked=n;changed();counter();break;
  case 'shops':shopMenu();break;
  case 'style':style();break;
  case 'photo':storefrontPhoto(s);break;
  case 'sounds':api.soundscape();break;
  case 'customTab':customTab=v;stylePanel();scene();break;
  case 'propGroup':case 'pinRecipe':case 'addProp':case 'prop':display.act(k,v);break;
  case 'displayGift':style();customTab='display';display.add(opened);break;
  case 'theme':paint(drawShop,v);scene();stylePanel();break;
  case 'sign':case 'sky':case 'weather':case 'emblem':drawShop[k]=v;scene();stylePanel();break;
  case 'keepStyle':{
   const title=$('#styleTitle').value.trim()||'Look '+(d.presets.length+1);
   d.presets.unshift({title,...lookOnly(drawShop)});changed();stylePanel();break;
  }
  case 'loadStyle':display.start();Object.assign(drawShop,{display:[]},lookOnly(d.presets[n]));scene();break;
  case 'deleteStyle':d.presets.splice(n,1);changed();stylePanel();break;
  case 'random':{
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    paint(drawShop,pick(Object.keys(palettes)));drawShop.sky=pick(['dusk','night','morning']);
    drawShop.emblem=pick(Object.keys(seal));drawShop.sign=pick(['oval','arch','board']);drawShop.stripe=Math.random()>.42;
    drawShop.weather=pick(['still','petals','snow','rain']);scene();stylePanel();break
  }
  case 'apply':{
   drawShop.name=drawShop.name.trim()||shop(drawShop.kind).name;
   d.shops[d.index]=drawShop;changed();close();render();flash('Shop design saved.');break
  }
  case 'order':draft(true);break;
  case 'free':draft();break;
  case 'mix':{const [a,b]=v.split('-');making.picks[+a]=+b;changed();refreshDraft();break}
  case 'tint':making.color=v;changed();refreshDraft();break;
  case 'wrap':case 'back':making.done=k==='wrap';changed();refreshDraft();if(making.done)sound();break;
  case 'seal':making.seal=v;changed();refreshDraft();break;
  case 'phrase':{
   const line=letters[n===2?2+(chapter++%4):n];
   const el=$('#mNote');el.value=line;el.dispatchEvent(new Event('input',{bubbles:true}));break
  }
  case 'recipes':recipes();break;
  case 'useRecipe':useRecipe(d.recipes[n]);break;
  case 'special':draft();useRecipe(special(n));break;
  case 'loadSpecial':useRecipe(special(n));break;
  case 'returnDraft':draft(making.p!==null);break;
  case 'serve':serve(true);break;
  case 'saveGift':serve(false);break;
  case 'done':close();break;
  case 'receipt':receipt(d.book.find(g=>g.id===v));break;
  case 'send':send(opened);break;
  case 'print':postCard(opened);break;
  case 'bookmark':bookmark(opened);break;
  case 'toRoom':{
   close();openPage('room');api.room.placeGift(safeGift(opened));break
  }
  case 'progress':progress();break;
  case 'another':nextShift();break;
  case 'rest':openPage('tonight');break;
  case 'person':biography(n);break;
  case 'invite':d.invited=n;changed();close();flash(cast[n][0]+' will visit next shift.');break;
  case 'book':box=v;guestbook();break;
  case 'openEntry':guestGallery(n);break;
  case 'copyCode':{
    const box=$('.mCode');box.select();
    const fallback=()=>{if(document.execCommand('copy'))b.lastElementChild.textContent='Copied';else b.lastElementChild.textContent='Press Ctrl+C'};
    if(navigator.clipboard)navigator.clipboard.writeText(box.value).then(()=>b.lastElementChild.textContent='Copied',fallback);
    else fallback();break;
  }
  case 'redeem':show('redeem','Open a gift',`<label class="field">Paste a Dusk gift code<textarea rows="4" id="giftCode" maxlength="3410" placeholder="DUSK1-…"></textarea></label><p id="invalidGift" class="error"></p><div class="actions">${btn('receive','Unwrap','Gift','','primary')}</div>`);break;
  case 'receive':receive();break;
  case 'stockOnline':street.sell(opened);break;
 }
}
document.addEventListener('click',e=>{
 if(!active())return;
 const btn=e.target.closest('button[data-m]');
 if(btn){handle(btn.dataset.m,btn.dataset.mv,btn);return}
 const item=e.target.closest('#shopScene [data-dis]');
 if(item){style(Number(item.dataset.dis));return}
 const part=e.target.closest('#shopScene [data-storepart]')?.dataset.storepart;
 if(!part)return;
 if(part==='pet'){openPage('companion');return}
 if(part==='display'){draft();return}
 if(part==='lights'){current().lights=!current().lights;changed();$('#shopScene').innerHTML=shopScene(current());return}
 style();customTab=part==='plant'?'mood':part==='awning'?'color':'front';stylePanel();
});
document.addEventListener('input',e=>{
 if(!active())return;
 const t=e.target,k=t.dataset.editShop;
 if(k&&drawShop){drawShop[k]=t.type==='checkbox'?t.checked:t.value;scene();return}
 if(!making)return;
 if(t.id==='mNote'){making.note=t.value;$('#mNoteView').textContent=t.value;changed()}
 if(t.id==='mCustom'){making.title=t.value;$('#mGiftTitle').textContent=workingGift().title;changed()}
 if(t.id==='mTint'){making.color=t.value;$('#mMade>svg').outerHTML=art(making);changed()}
});
return {render,leave,headerBtn,readMarket,snapshot:data,reset:()=>{tab='counter';box='visitors';making=null;opened=null;display.start()}};
};
