window.DuskParlor=function(ctx){
'use strict';
const {icon,esc,flash,request,sound}=ctx;
const $=q=>document.querySelector(q),copy=structuredClone;
const pieces={...window.duskPieces,...window.DuskParlorArt,special:{name:'Menu sample',w:120,h:104,colors:['#3ba995','#ffedc4']}};
const seats='chair stool booth cushionSeat armchair pouf sofa'.split(' ');
const tables='bistro dining lowtable sidetable desk'.split(' ');
const groups={
 Seating:seats,Tables:tables,Menu:['special'],Play:'recordbox gameboard teaSet teacart guestbook cookiejar chalkboard catbed'.split(' '),
 Furniture:['bookcase','cabinet','fireplace','shelf','bed'],Lighting:['stringlight','lamp','floorlamp','garland','candle','lantern','pendant']
};
for(const cat of ['Plants','Decor','Objects','Pets','Keepsakes'])groups[cat]=Object.keys(pieces).filter(k=>pieces[k].category===cat);
const all=Object.values(groups).flat(),limit=(v,l,h)=>Math.min(h,Math.max(l,Math.round(v)));
const palettes=[
 ['Mulberry','#8d5765','#603944','#8a3951','#ffe6ae','#784543','#903e5c'],
 ['Lagoon','#426969','#643c3b','#217c77','#ffda95','#754437','#246c6b'],
 ['Lavender','#756389','#4d3556','#7658a6','#ffc4ba','#563d59','#635387'],
 ['Apricot','#d08b58','#824436','#b95639','#ffdd87','#a36049','#9b593d'],
 ['Juniper','#426255','#543432','#475743','#ffdd91','#6a4932','#3e6a4c'],
 ['Midnight','#43406d','#412d4f','#2d4c75','#ffc774','#574156','#3b5176']
];
const keys=['wall','wood','accent','trim','floor','rug'];
const rgb=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const layouts=['Corner café','Long lunch','Garden party','Listening lounge','Pet café','Clear floor'];
let seq=0;
function item(k,id,x,y,size=100,a,b){
 const p=pieces[k];
 return {k,id,x,y,size,r:0,flip:false,lock:false,lit:true,a:a||p.colors[0],b:b||p.colors[1],z:0}
}
function preset(shop,n=0){
 const palette=palettes[[1,3,4,2,0,5][n]];
 const plan={cx:0,cy:0,cs:100,pattern:['plank','check','tile','stone','plank','plank'][n],view:['night','day','rain','snow','sunset','night'][n],lights:true,plants:true,rugOn:!n||n===3,stock:true,items:[]};
 keys.forEach((k,i)=>plan[k]=palette[i+1]);
 if(!n)for(const [k,shopKey] of Object.entries({wall:'wall',wood:'wood',accent:'awning',trim:'trim',rug:'awning'}))if(rgb(shop[shopKey]))plan[k]=shop[shopKey];
 const add=(k,x,y,size=100,a,b)=>plan.items.push(item(k,plan.items.length+1,x,y,size,a,b));
 const side=(x,y,k='chair',table='bistro')=>{const span=table==='dining'?154:114;add(table,x,y);add(k,x-span,y-36,100,plan.accent,plan.wood);add(k,x+span,y-36,100,plan.accent,plan.wood)};
 if(!n){
   side(222,657);side(1178,657);add('teaSet',222,575,65);add('candle',1178,575,72);add('catbed',151,783,85);add('recordbox',1276,786,82)
 }else if(n===1){
   side(278,651,'stool','dining');side(1122,651,'stool','dining');add('cookiejar',255,571,70);add('guestbook',1122,571,77);add('teacart',703,774,83);add('stringlight',710,143,120);
 }else if(n===2){
   side(295,655,'booth');side(1099,655,'booth');add('monstera',63,680,89);add('monstera',1330,680,89);add('ivy',387,218,80);add('ivy',1010,218,80);add('bouquet',295,576,61);add('bouquet',1099,576,61);add('bonsai',301,816,74);add('teacart',1181,806,78);
 }else if(n===3){
   side(278,663,'cushionSeat','lowtable');side(1122,663,'cushionSeat','lowtable');add('recordbox',694,769,94);add('floorlamp',59,592,83);add('floorlamp',1328,592,83);add('gameboard',276,613,73);add('lantern',1122,614,78)
 }else if(n===4){
   side(285,610,'stool');side(1115,610,'stool');add('tower',88,797,69);add('catbed',304,796);add('tunnel',1107,807,83);add('bowl',902,770);add('yarn',538,745);add('ball',761,733);add('tent',1312,770,68)
 }
 return plan;
}
function safe(d){
 if(!d||!Array.isArray(d.items)||d.items.length>72||keys.some(k=>!rgb(d[k])))return false;
 const ids=new Set();
 for(const f of d.items){
  if(f?.k==='special'&&(!['cafe','florist','bakery'].includes(f.kind)||!Array.isArray(f.picks)||f.picks.length!==3||f.picks.some(n=>![0,1,2,3].includes(n))))return false;
  if(!f||!all.includes(f.k)||!rgb(f.a)||!rgb(f.b)||ids.has(f.id)||!['id','size','x','y','r','z'].every(k=>Number.isSafeInteger(f[k])))return false;
  if(f.id<1||f.id>1e8||f.size<25||f.size>225||f.x<0||f.x>1400||f.y<0||f.y>900||Math.abs(f.r)>180||Math.abs(f.z)>900)return false;
  ids.add(f.id)
 }
 return true;
}
function graphic(f){
 if(f.k==='special')return window.DuskGoods.draw(f.kind||shop.kind,f.picks||[0,0,0],f.a);
 const p=pieces[f.k],s=p.draw(f.a,f.b,'pq'+(++seq),f.lit);
 if(window.DuskParlorArt[f.k])return s;
 return `<svg viewBox="0 0 ${p.w} ${p.h}" stroke-linecap="round" stroke-linejoin="round" fill="none" xmlns="http://www.w3.org/2000/svg">${s}</svg>`
}
function geom(f){
 const p=pieces[f.k],w=p.w*f.size/100,h=p.h*f.size/100;
 let depth=f.y+f.z;
 if(seats.includes(f.k)||f.k==='deckchair')depth-=29;
 if(['special','teaSet','candle','cookiejar','tea','bouquet','gameboard','guestbook','jar','record','radio','books','succulent','cactus','lamp','lantern'].includes(f.k))depth+=100;
 if(['carpet','rug'].includes(f.k))depth-=500;
 return `width:${w}px;height:${h}px;left:${f.x-w/2}px;top:${f.y-h}px;transform:rotate(${f.r}deg) scaleX(${f.flip?-1:1});z-index:${limit(depth,1,1800)}`
}
function node(f,edit=false){
 const name=pieces[f.k].name,action=seats.includes(f.k)||f.k==='deckchair'?'Sit on ':tables.includes(f.k)||f.k==='patioTable'?'Join ':'';
 const s=`<button type="button" data-pf="${f.id}" aria-label="${esc((edit?'Move ':action)+name)}" class="pqPiece ${edit?'pqEditable':''} ${(seats.includes(f.k)||f.k==='deckchair')?'pqChair':''}" style="${geom(f)}" title="${esc((edit?'':action)+name)}">${graphic(f)}</button>`;
 return s
}
function tableFor(o,items){
 let circle=0,r=o.lot===undefined?251:124;
 for(const t of items.filter(i=>i.lot===o.lot&&(tables.includes(i.k)||i.k==='patioTable'))){const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<r){circle=t.id;r=d}}
 return circle
}
const key=(k,s)=>window.duskVault.localKey('dusk.parlor.1.'+k+'.'+s);
function read(kind,slot='draft'){
 try{const d=JSON.parse(localStorage.getItem(key(kind,slot)));return safe(d)?d:null}catch{return null}
}
function storePlan(slot='draft'){
 try{localStorage.setItem(key(shop.kind,slot),JSON.stringify(plan));window.duskCloud?.planChanged();return true}
 catch{flash('Browser storage is full. Save a file copy.');return false}
}
const current=()=>plan.items.find(i=>i.id===selected);
const btn=(k,label,sym='',v='',cls='')=>`<button type="button" data-ed="${k}" data-value="${v}" class="${cls}" title="${esc(label)}" aria-label="${esc(label)}">${sym?icon(sym,17):''}<span>${esc(label)}</span></button>`;
const tab=(k,label,v,on)=>btn(k,label,'',v,on?'pqOn':'');
let shop,plan,rev,initial,context,editor,group='Seating',mode='pieces',selected=0,zoom=1,step=1,undo=[],redo=[],drag=null,dirty=false,saving=false,search='';
function open(config){
 if(editor)return;
 context=config;shop=config.shop;rev=config.rev||0;
 initial=config.layout||preset(shop);
 plan=copy(config.start||config.layout||read(shop.kind)||initial);
 selected=0;zoom=1;mode='pieces';group='Seating';undo=[];redo=[];dirty=false;search='';
 editor=document.createElement('div');editor.id='pqEditor';
 editor.innerHTML=`<header>${btn('leave','Close','X','','pqIcon')}<div class="pqName"><b>${esc(shop.name)}</b><small>Interior studio</small></div>
  <div class="pqTools">${btn('undo','Undo','Undo2','','pqIcon')}${btn('redo','Redo','Redo2','','pqIcon')}${btn('snap','Snap to grid','Grid2x2','','pqIcon')}</div>
  ${btn('draft','Save draft','Check','','pqSave')}${config.publish?btn('publish','Publish','HouseHeart','','pqGold'):btn('try','Try it','PawPrint','','pqGold')}</header>
  <div class="pqFloor"><div id="pqScroll"><div id="pqBlank"><div id="pqScene"><div id="pqBg"></div><div id="pqFurniture"></div></div></div></div>
  <div class="pqZoom">${btn('minus','Zoom out','Minus','','pqIcon')}${btn('fit','Fit')}${btn('plus','Zoom in','Plus','','pqIcon')}<span id="pqCount"></span></div></div>
  <aside><nav>${btn('mode','Pieces','Armchair','pieces')}${btn('mode','Room','Palette','paint')}${btn('mode','Plans','BookOpen','plans')}</nav><div id="pqPanel"></div></aside><div id="pqConfirm" hidden></div>`;
 document.body.append(editor);document.body.classList.add('pqEditing');
 $('#qwRoot').inert=true;
 editor.addEventListener('click',click);editor.addEventListener('input',change);
 editor.addEventListener('pointerdown',begin);editor.addEventListener('pointermove',move);
 editor.addEventListener('pointerup',end);editor.addEventListener('pointercancel',end);
 window.addEventListener('resize',fit);window.addEventListener('keydown',keysDown,true);
 draw();fit();editor.querySelector('button').focus()
}
function finish(){
 if(!editor)return;
 window.removeEventListener('resize',fit);window.removeEventListener('keydown',keysDown,true);
 editor.remove();editor=null;document.body.classList.remove('pqEditing');drag=null;
 if($('#qwRoot'))$('#qwRoot').inert=false;
}
function fit(){
 if(!editor)return;
 const zone=$('#pqScroll'),s=zoom*Math.min((zone.clientWidth-16)/1400,(zone.clientHeight-16)/900);
 $('#pqScene').style.transform=`scale(${s})`;
 $('#pqBlank').style.cssText=`width:${1400*s}px;height:${900*s}px`;
 editor.querySelector('[data-ed=fit] span').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%';
}
function background(){$('#pqBg').innerHTML=window.DuskInside(shop,plan)}
function stamp(){
 dirty=true;undo.push(copy(plan));if(undo.length>60)undo.shift();redo=[];status()
}
function status(){
 $('#pqCount').textContent=plan.items.length+' / 72';
 editor.querySelector('[data-ed=undo]').disabled=!undo.length;
 editor.querySelector('[data-ed=redo]').disabled=!redo.length;
 editor.querySelector('[data-ed=snap]').classList.toggle('pqOn',step>1);
 $('#pqScene').classList.toggle('pqSnap',step>1);
}
function refresh(){
 const f=current();if(!f)return;
 const el=editor.querySelector(`[data-pf="${f.id}"]`);el.style.cssText=geom(f);
 editor.querySelectorAll('[data-move]').forEach(s=>{s.value=f[s.dataset.move];s.parentElement.querySelector('output').textContent=s.value})
}
function select(id){
 selected=id;mode='pieces';panel();
 editor.querySelectorAll('[data-pf]').forEach(e=>e.classList.toggle('pqSelect',+e.dataset.pf===id))
}
function draw(){
 background();$('#pqFurniture').innerHTML=plan.items.map(f=>node(f,true)).join('');
 if(selected&&current())editor.querySelector(`[data-pf="${selected}"]`).classList.add('pqSelect');
 panel();status()
}
function panel(){
 const f=current(),box=$('#pqPanel');
 for(const e of editor.querySelectorAll('nav button'))e.classList.toggle('pqOn',e.dataset.value===mode);
 if(mode==='paint'){box.innerHTML=paint();return}
 if(mode==='plans'){box.innerHTML=plans();return}
 if(f){box.innerHTML=inspector(f);return}
 box.innerHTML=`<div class="pqCats">${Object.keys(groups).map(g=>tab('group',g,g,group===g&&!search)).join('')}</div>
 <input type="search" id="pqSearch" placeholder="Search furnishings" value="${esc(search)}" aria-label="Search furnishings">
 <div class="pqCatalog" id="pqList"></div>
 <p>Choose a piece, then drag it into place. Chairs join the closest table. Tap the floor to deselect.</p>`;catalog()
}
function catalog(){
 if(group==='Menu'&&!search){$('#pqList').innerHTML=menuSamples();return}
 const list=search?all.filter(k=>(pieces[k].name+' '+k).toLowerCase().includes(search.toLowerCase())):groups[group];
 $('#pqList').innerHTML=list.map(k=>`<button data-ed="add" data-value="${k}">${graphic(item(k,0,0,0))}<span>${esc(pieces[k].name)}</span></button>`).join('')||'<p>Try a different name.</p>'
}
function samples(){
 const basic=Array.from({length:4},(_,i)=>({kind:shop.kind,picks:[i,i,(i+1)%4],color:['#76ad9d','#df8391','#bc814c','#728bbe'][i]}));
 return basic.concat((ctx.recipes?.()||[]).filter(g=>g?.kind===shop.kind&&rgb(g.color))).slice(0,24)
}
function menuSamples(){
 return samples().map((g,i)=>`<button data-ed="sample" data-value="${i}">${window.DuskGoods.draw(g.kind,g.picks,g.color)}<span>${esc(window.DuskGoods.menu[g.kind].fields[0].options[g.picks[0]])}</span></button>`).join('')+'<p>Display a sample for guests to order while you serve. Notes stay private.</p>'
}
function colors(obj,rows){
 return `<div class="pqTones">${rows.map(([k,label])=>`<label><input type="color" data-hue="${k}" value="${obj[k]}" aria-label="${esc(label)} color">${label}</label>`).join('')}</div>`
}
function inspector(f){
 const piece=pieces[f.k];
 const slider=(k,label,min,max)=>`<label class="pqSlider">${label}<input type="range" min="${min}" max="${max}" value="${f[k]}" data-move="${k}" ${f.lock?'disabled':''}><output>${f[k]}</output></label>`;
 return `<div class="pqRow">${btn('new','Catalog','Plus')}<strong>${esc(piece.name)}</strong>${btn('lock',f.lock?'Unlock':'Lock',f.lock?'Lock':'LockOpen','','pqIcon')}</div>
 ${seats.includes(f.k)?`<p>${tableFor(f,plan.items)?'Linked to a nearby table.':'Free seating. Put a table within 250 units to link it.'}</p>`:''}
 <div class="pqRow">${btn('copy','Copy','Copy')}${btn('flip','Flip','FlipHorizontal')}${btn('remove','Remove','Trash2')}</div>
 ${colors(f,f.k==='special'?[['a','Main']]:[['a','Main'],['b','Trim']])}
 ${f.k==='special'?window.DuskGoods.menu[f.kind].fields.map((field,i)=>`<h3>${field.name}</h3><div class="pqCats">${field.options.map((v,j)=>tab('ingredient',v,i*4+j,f.picks[i]===j)).join('')}</div>`).join(''):''}
 ${slider('size','Size',25,225)}${slider('r','Tilt',-180,180)}${slider('x','Across',0,1400)}${slider('y','Down',0,900)}${slider('z','Layer',-900,900)}
 <div class="pqRow">${btn('reset','Reset','RotateCcw')}${btn('lit',f.lit?'Light off':'Light on','Lamp')}</div>
 <h3>All pieces</h3><div class="pqLayers">${[...plan.items].reverse().map(i=>btn('select',pieces[i.k].name+' · '+i.id,i.lock?'Lock':'',i.id,i.id===selected?'pqOn':'')).join('')}</div>`
}
function paint(){
 const options=(label,k,arr)=>`<h3>${label}</h3><div class="pqCats">${arr.map(t=>tab(k,t,t,plan[k]===t)).join('')}</div>`;
 return `<h3>Color stories</h3><div class="pqThemes">${palettes.map(([name,...c],i)=>`<button data-ed="palette" data-value="${i}"><span>${c.slice(0,5).map(h=>`<i style="background:${h}"></i>`).join('')}</span>${name}</button>`).join('')}</div>
 ${colors(plan,keys.map(k=>[k,k[0].toUpperCase()+k.slice(1)]))}
 ${options('Floor','pattern',['plank','tile','check','stone'])}${options('Windows','view',['night','sunset','day','rain','snow'])}
 <h3>Counter position</h3>
 ${[['cx','Across',-208,208],['cy','Down',-40,94],['cs','Size',65,112]].map(([k,n,a,z])=>`<label class="pqSlider">${n}<input type="range" data-shift="${k}" min="${a}" max="${z}" value="${plan[k]??(k==='cs'?100:0)}"><output>${plan[k]??(k==='cs'?100:0)}</output></label>`).join('')}
 <h3>Finishing touches</h3><div class="pqCats">${[['lights','Lighting'],['plants','Vines'],['stock','Display'],['rugOn','Center rug'],['clockOn','Clock'],['signOn','Nameplate'],['windows','Windows'],['crates','Side stands'],['backbar','Shelves'],['pendants','Pendants'],['machine','Equipment']].map(([k,n])=>tab('toggle',n,k,plan[k]!==false)).join('')}</div>`
}
function plans(){
 return `<h3>Room layouts</h3><div class="pqLayouts">${layouts.map((n,i)=>btn('preset',n,'',i)).join('')}</div>
 <p>Start with a layout and make it yours. Undo restores your last arrangement.</p>
 <h3>Private plans</h3>${[1,2,3].map(i=>`<div class="pqRow"><b>Plan ${i}</b>${btn('save',read(shop.kind,i)?'Replace':'Save','',i)}${read(shop.kind,i)?btn('load','Load','',i):''}</div>`).join('')}
 <div class="pqRow">${read(shop.kind)?btn('load','Last draft','','draft'):''}${btn('revert',context.publish?'Published':'Original')}</div>
 <p>Save draft keeps the design private. ${context.publish?'Publish updates the room for every visitor.':'Open a public shop to share a layout.'}</p>
 <h3>Find a piece</h3><div class="pqLayers">${plan.items.map(i=>btn('select',pieces[i.k].name+' · '+i.id,i.lock?'Lock':'',i.id)).join('')}</div>`
}
function add(k,clone,sample){
 if(plan.items.length>=72)return flash('All 72 spaces are in use. Remove a piece to add another.');
 stamp();const id=1+Math.max(0,...plan.items.map(i=>i.id));
 const d=pieces[k],o=clone?{...clone,id,lock:false,x:limit(clone.x+60,0,1400),y:limit(clone.y+30,0,900)}:
  item(k,id,700+(plan.items.length%3-1)*60,d.category==='Lights'&&k==='pendant'?185:660,Math.min(100,Math.round(24800/Math.max(d.w,d.h))));
 if(k==='special'&&!clone){const g=sample||samples()[0];o.picks=[...g.picks];o.kind=g.kind;o.a=g.color}
 selected=id;plan.items.push(o);mode='pieces';draw();
 editor.querySelector(`[data-pf="${id}"]`).scrollIntoView({block:'nearest',inline:'nearest'});
}
function ask(msg,label,k,v=''){
 const box=$('#pqConfirm');box.hidden=false;box.innerHTML=`<div><p>${esc(msg)}</p><div class="pqRow">${btn('dismiss','Back')}${btn(k,label,'',v,'pqGold')}</div></div>`
}
function click(e){
 const hit=e.target.closest('[data-ed]');if(!hit||saving)return;
 const k=hit.dataset.ed,v=hit.dataset.value,f=current(),cf=$('#pqConfirm');
 if(!cf.hidden&&!cf.contains(hit))return;
 cf.hidden=true;
 if(k==='dismiss')return;
 if(k==='leave'){if(dirty)ask('Discard changes since the last save?','Discard','discard');else finish();return}
 if(k==='discard')return finish();
 if(k==='snap'){step=step===1?20:1;status();return}
 if(['plus','minus','fit'].includes(k)){
  zoom=k==='fit'?1:Math.max(1,Math.min(3,zoom+(k==='minus'?-.5:.5)));fit();
  const s=$('#pqScroll');s.scrollTo((s.scrollWidth-s.clientWidth)/2,(s.scrollHeight-s.clientHeight)/2);return
 }
 if(k==='new'){search='';select(0);return}
 if(k==='group'){group=v;search='';panel();return}
 if(k==='mode'){mode=v;if(v==='pieces'){select(0);return}panel();return}
 if(k==='add')return add(v);
 if(k==='sample')return add('special',null,samples()[+v]);
 if(k==='select'){select(+v);$('#pqPanel').scrollTop=0;return}
 if(k==='copy'&&f)return add(f.k,f);
 if(k==='save'){if(read(shop.kind,v))ask('Replace this saved plan?','Replace','write',v);else if(storePlan(v)){panel();flash('Private plan saved.')}return}
 if(k==='write'){if(storePlan(v))flash('Plan saved.');return}
 if(k==='draft'||k==='try'){
   if(storePlan()){dirty=false;const apply=context.local;finish();flash('Private interior saved.');apply(copy(plan),k==='try')}return
 }
 if(k==='publish'){ask('Publish this design for all visitors? Seated guests will stand up as the room changes.','Publish room','commit');return}
 if(k==='commit'){publish();return}
 if(k==='undo'||k==='redo'){
   const a=k==='undo'?undo:redo,b=k==='undo'?redo:undo;
   if(a.length){dirty=true;b.push(copy(plan));plan=a.pop();if(!current())selected=0;draw()}return
 }
 if(f?.lock&&['remove','flip','lit','reset'].includes(k)){flash('Unlock this piece to change it.');return}
 stamp();
 if(k==='preset'){plan=preset(shop,+v);selected=0}
 if(k==='load'){plan=read(shop.kind,v)||plan;selected=0}
 if(k==='revert'){plan=copy(initial);selected=0}
 if(k==='palette'){keys.forEach((p,i)=>plan[p]=palettes[+v][i+1])}
 if(k==='view'||k==='pattern')plan[k]=v;
 if(k==='toggle')plan[v]=plan[v]===false;
 if(k==='ingredient'&&f?.picks)f.picks[Math.floor(v/4)]=v%4;
 if(f){
  if(k==='flip'||k==='lock'||k==='lit')f[k]=!f[k];
  if(k==='reset')Object.assign(f,item(f.k,f.id,f.x,f.y));
  if(k==='remove'){plan.items=plan.items.filter(o=>o!==f);selected=0}
 }
 draw()
}
async function publish(){
 saving=true;const box=$('#pqConfirm');box.hidden=false;box.innerHTML='<div>Updating your shop…</div>';
 try{
  const apply=context.published;
  const res=await request('design',{rev,shop:context.id,layout:plan});
  if(!editor)return;
  if(!res.rev)throw Error('Sign in to share this layout.');
  storePlan();finish();apply(res);sound(true);flash('Interior published. Guests can see your changes.')
 }catch(e){if(editor)ask(e.message,'Save draft','draft')}
 finally{saving=false}
}
function change(e){
 const t=e.target,f=current(),{hue,move,shift}=t.dataset;
 if(t.id==='pqSearch'){search=t.value;catalog();return}
 if(!hue&&!move&&!shift)return;
 if(t.dataset.tracked!=='yes'){stamp();t.dataset.tracked='yes';t.onchange=()=>delete t.dataset.tracked}
 if(shift){plan[shift]=+t.value;t.parentElement.querySelector('output').textContent=t.value;background();return}
 if(hue){
  if(mode==='paint'){plan[hue]=t.value;background()}
  else if(f){f[hue]=t.value;editor.querySelector(`[data-pf="${f.id}"]`).innerHTML=graphic(f)}
 }else if(move&&f&&!f.lock){f[move]=Number(t.value);refresh()}
}
function begin(e){
 if(saving||drag||e.button!==0||!e.target.closest('#pqScene'))return;
 const el=e.target.closest('[data-pf]');
 if(!el){if(selected)select(0);return}
 const id=+el.dataset.pf;if(id!==selected)select(id);
 const o=current();if(!o||o.lock)return;
 e.preventDefault();el.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,ox:o.x,oy:o.y,x:e.clientX,y:e.clientY,s:$('#pqScene').getBoundingClientRect().width/1400}
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const f=current();if(!f)return;
 if(!drag.began){stamp();drag.began=true}
 const snap=v=>Math.round(v/step)*step;
 f.x=limit(snap(drag.ox+(e.clientX-drag.x)/drag.s),0,1400);
 f.y=limit(snap(drag.oy+(e.clientY-drag.y)/drag.s),0,900);
 refresh()
}
function end(e){if(drag?.id===e.pointerId){const d=drag;drag=null;if(d.began)panel()}}
function keysDown(e){
 if(!editor)return;
 e.stopPropagation();
 if(e.target.matches('input'))return;
 const k=e.key.toLowerCase();
 if(k==='escape'){editor.querySelector($('#pqConfirm').hidden?'[data-ed=leave]':'[data-ed=dismiss]')?.click();return}
 if(saving||!$('#pqConfirm').hidden)return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)){
  e.preventDefault();editor.querySelector(k==='y'||e.shiftKey?'[data-ed=redo]':'[data-ed=undo]').click();return
 }
 const f=current();if(!f||f.lock||mode!=='pieces')return;
 if(k==='delete'||k==='backspace')return editor.querySelector('[data-ed=remove]').click();
 if(k.startsWith('arrow')){
   e.preventDefault();if(!e.repeat)stamp();const n=e.shiftKey?10:step;
   f.x=limit(f.x+(Number(k==='arrowright')-Number(k==='arrowleft'))*n,0,1400);
   f.y=limit(f.y+(Number(k==='arrowdown')-Number(k==='arrowup'))*n,0,900);refresh()
 }
}
return {open,finish,get editing(){return !!editor},pieces,graphic,node,tableFor,seats:[...seats,"deckchair"],tables:[...tables,"patioTable"],preset,read};
};
