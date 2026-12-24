// Room state lives in the same browser vault as the journal.
window.createDuskRoom=function(api){
'use strict';
const {main,esc,icon,show,close,flash,openPage,download}=api;
const art=window.duskInterior, catalog=window.duskPieces;
catalog.shopGift={name:'Market keepsake',category:'Special',w:150,h:130,colors:['#e5b58b','#fac686']};
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const uid=()=>crypto.randomUUID(),clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const clone=structuredClone,night=()=>api.data.nights.length+(api.data.nightOffset||0);
const attrs=(a,v='')=>`data-r="${a}" data-v="${esc(v)}"`;
const btn=(a,label,i,v='',cls='',on=null)=>`<button type="button" ${attrs(a,v)} class="${cls}" ${on===null?'':'aria-pressed="'+on+'"'} title="${esc(label)}" aria-label="${esc(label)}">${i?icon(i,18):''}<span>${esc(label)}</span></button>`;
const mini=(a,label,i,v='',on=null)=>btn(a,label,i,v,'mini',on);
const swatches=['#eec59c','#d68e63','#ac5a4c','#efabb1','#a14b6b','#dab8e9','#8265a4','#405086','#658daf','#8fc4ba','#377273','#52634c','#dec17d','#f6ebd2','#755145','#352d47'];
const themes={
  dusk:['Mulberry','#514560','#995742','#995943','#523c70'],
  lagoon:['Juniper','#36565b','#795047','#9b6950','#366064'],
  rose:['Rosewood','#814f60','#84494a','#a5655b','#b46877'],
  sand:['Honey','#b98157','#94583e','#bc805b','#884741'],
  navy:['Midnight','#253555','#523849','#69495e','#2a4669'],
  lilac:['Wisteria','#9a7eab','#845866','#b07b72','#705487']
};
const types={studio:'Lakeside studio',library:'Fireside library',loft:'City loft',garden:'Glasshouse',empty:'Empty room'};
const actions={toy:'Play together',nap:'Companion nap',none:'Decor only',light:'Toggle light',write:'Open Tonight',library:'Browse journal',sound:'Mix sounds',garden:'View garden',pet:'Visit companion',memo:'Read private note',window:'Change window',sleep:'Quiet view',letter:'Note to self'};
const levels={lamp:[52,50,220],floorlamp:[73,73,264],candle:[29,20,105],pendant:[76,116,225],lantern:[40,81,149],fireplace:[143,157,214],garland:[272,52,285]};
const tap=k=>catalog[k].play?'toy':(catalog[k].sleep||['bedroll','pouf','armchair','cushion','sofa','bed'].includes(k))?'nap':levels[k]?'light':({notebook:'write',desk:'write',bookcase:'library',books:'library',pinboard:'letter',jar:'letter',record:'sound',radio:'sound',garden:'garden',companion:'pet',globe:'window',telescope:'window',armchair:'sleep',bed:'sleep',sofa:'sleep'}[k]||'none');
const paints=['wall','wood','floor','drape'];
const looks=(style)=>Object.fromEntries(paints.map((s,i)=>[s,themes[style][i+1]]));
function item(k,x,y,scale=1,a,b){
  const c=catalog[k];
  return {id:uid(),k,x,y,s:scale,angle:0,flip:false,hidden:false,locked:false,lit:true,a:a||c.colors[0],b:b||c.colors[1],name:'',action:tap(k),memo:''};
}
function build(preset){
  const r={name:types[preset],...looks('dusk'),boards:'planks',pattern:'floral',panels:true,window:true,curtains:true,frame:'arch',view:'lake',sky:'clear',wx:586,wy:222,ws:1,dim:12,glow:72,growth:'wild',items:[]};
  const add=(...list)=>list.forEach(row=>r.items.push(item(...row)));
  if(preset==='studio'){
    add(['rug',600,724,1.32,'#98546c','#ffc58d'],['garland',596,106,1.08],['ivy',278,207,.93],
      ['shelf',1040,266,.94],['garden',1034,234,.89],['moon',133,121,.87],
      ['bookcase',142,566,1.07],['clock',134,164,.78],['succulent',61,165,.71],
      ['floorlamp',1101,566,1.06],['desk',572,596,1.1],['lamp',428,418,1.04],
      ['notebook',562,420,1.16],['tea',678,416,.93],['books',771,416,.94],
      ['monstera',290,625,1.1],['armchair',896,636,1.11],['sidetable',1089,649,.97],
      ['radio',1087,535,.9],['bedroll',596,675,1.04],['companion',596,653,.92],
      ['cushion',777,709,.91],['books',195,691,1.04],['candle',192,631,.8],['yarn',413,695,.96]);
  }else if(preset==='library'){
    Object.assign(r,looks('rose'),{wx:760,wy:219,ws:.82,sky:'snow',frame:'sash',pattern:'diamonds',boards:'broad'});
    add(['carpet',570,729,1.43],['bookcase',125,562,1.1],['art',385,220,1.18],['fireplace',388,567,1.03],
      ['clock',387,320,1.04],['candle',283,320,.89],['candle',485,320,.89],
      ['bookcase',1088,564,.98],['ivy',999,205,.93],['pendant',798,181,.92],
      ['sofa',791,598,1.18,'#577582','#f5bf95'],['monstera',1124,635,.87],['stool',529,655,.95],
      ['books',527,571,.85],['tea',528,520,.81],['pouf',283,685,1.03],['companion',281,618,.84],
      ['notebook',677,692,1.05],['bedroll',906,712,.87],['garden',1062,707,.9],['mouse',416,726,.86]);
  }else if(preset==='loft'){
    Object.assign(r,looks('navy'),{view:'city',wx:467,wy:218,ws:1.08,sky:'rain',frame:'wide',curtains:false,pattern:'linen'});
    add(['rug',586,724,1.31,'#425676','#f7cfac'],['pendant',93,213,1.1],['pinboard',955,194,1.22],
      ['cabinet',991,574,1.15],['record',939,381,1.12],['cactus',1088,379,1.05],['ivy',1145,217,.97],
      ['desk',342,593,1.05],['notebook',337,427,1.07],['tea',435,425,.9],['radio',211,424,.88],
      ['telescope',626,578,1.15],['bed',948,653,1.15,'#796ba5','#cc8a9a'],['floorlamp',736,558,1.09],
      ['monstera',95,654,1.03],['garden',249,693,1.01],['bedroll',583,677,1.05],['companion',583,652,.88],['ball',421,682,.86]);
  }else if(preset==='garden'){
    Object.assign(r,looks('lagoon'),{wx:606,wy:224,ws:1.15,frame:'sash',sky:'flies',pattern:'plain',boards:'tile',curtains:false});
    add(['ivy',125,258,1.16],['ivy',252,197,.88],['ivy',1075,235,1.05],
      ['garland',604,104,1.12],['rug',621,716,1.19,'#48645e','#f7c58e'],
      ['cabinet',164,563,1.15],['bonsai',124,375,1.05],['cactus',236,375,1.12],
      ['shelf',1026,315,1.05],['garden',1026,276,1.03],['monstera',352,573,1.2],
      ['desk',609,600,1.08],['bouquet',474,426,.94],['notebook',615,426,1.1],['lantern',744,423,1],
      ['armchair',943,632,1.1,'#548171','#ecc784'],['monstera',1118,671,1],['bonsai',219,684,1.15],
      ['bedroll',524,703,.98],['companion',522,682,.94],['cushion',715,671,1.04],['feather',866,721,.97]);
  }
  return r;
}
let edit=false,tab='shop',category='Furniture',selected=null,zoom=1,grid=false,carrying=true,quiet=false;
let past=[],future=[],drag=null,scrub=null,search='',seq=0,dialogNext='',reactionTimer;
const home=()=>api.data.home||=( {index:0,rooms:[build('studio')]} );
const room=()=>home().rooms[home().index];
api.thumb=thumb;api.redraw=render;
const play=window.createDuskPlay(api,room,()=>edit,()=>{
  edit=true;quiet=false;selected=null;tab='shop';search='';category='Pets';render()
},()=>{
  const hidden=room().items.find(o=>o.k==='companion');
  if(!hidden&&room().items.length>=160){flash('Make space for your companion first.');return}
  update(r=>{if(hidden)hidden.hidden=false;else r.items.push(item('companion',605,689,.92))},'all')
});
const selectedItem=()=>room().items.find(o=>o.id===selected);
const nameOf=o=>o.name||catalog[o.k].name;
function historyButtons(){
  for(const [action,list] of [['undo',past],['redo',future]]){const b=$('[data-r="'+action+'"]');if(b)b.disabled=!list.length}
}
function remember(snapshot){
  past.push(snapshot);if(past.length>55)past.shift();
  future=[];historyButtons();api.changed();
}
function update(fn,view='stage'){
  const before=clone(room());fn(room());remember(before);
  if(view==='all')render();
  else{draw();if(view==='tool')tools()}
}
function undo(reverse=false){
  const source=reverse?future:past,dest=reverse?past:future;
  if(!source.length)return;
  dest.push(clone(room()));home().rooms[home().index]=source.pop();
  if(!selectedItem())selected=null;
  render();
}
function leave(){
  play.detach();
  edit=quiet=false;zoom=1;selected=null;tab='shop';search='';drag=null;scrub=null;
  document.body.classList.remove('room-quiet','decorating');
}
function resetView(){
  past=[];future=[];selected=null;tab='shop';zoom=1;search='';scrub=null;drag=null;
  api.changed();render();
}
function editButton(){
  return btn('edit',edit?'Done':'Decorate',edit?'Check':'Palette','',edit?'primary rmEdit':'pill glass rmEdit');
}
function sprite(o){
  const p=catalog[o.k];
  if(o.k==='shopGift')return window.DuskGoods.draw(o.product?.kind||'cafe',o.product?.picks||[0,0,0],o.a).replace('<svg ','<svg width="150" height="130" ');
  if(o.k==='garden')return art.planter(o.a,o.b,night(),room().growth);
  if(o.k==='companion')return play.live()?play.critter('idle'):`<g class="roomPet">${api.petPic().replace('<svg ','<svg width="180" height="145" ')}</g>`;
  return p.draw(o.a,o.b,'im'+(++seq),o.lit)
}
function thumb(k,custom){
  const p=catalog[k],o=custom||{k,lit:true,a:p.colors[0],b:p.colors[1]};
  return `<svg viewBox="0 0 ${p.w} ${p.h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sprite(o)}</svg>`
}
function bounds(o){
  const spec=catalog[o.k],w=spec.w*o.s,h=spec.h*o.s;
  return {w,h,left:o.x-w/2,right:o.x+w/2,top:o.y-h,bottom:o.y}
}
function confine(o){
  const {w,h}=bounds(o),margin=Math.min(100,w*.42);
  o.x=clamp(o.x,margin,1200-margin);o.y=clamp(o.y,Math.min(90,h*.7),760+Math.min(70,h*.4));
}
function transform(o){
  const {h,w}=bounds(o);
  return `translate(${o.x} ${o.y-h/2}) rotate(${o.angle}) scale(${o.flip?-o.s:o.s} ${o.s}) translate(${-w/(o.s*2)} ${-h/(o.s*2)})`
}
function light(o,level){
  if(!o.lit||!levels[o.k]||!level)return '';
  const [x,y,r]=levels[o.k];
  return `<g transform="${transform(o)}" class="roomGlow" pointer-events="none"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${o.k==='garland'?110:r}" opacity="${level/100}" fill="url(#rGlow)"/></g>`;
}
function petPin(o){
  if(!play.isBed(o)&&!play.isToy(o))return '';
  const [x,y]=play.anchor(o);
  return `<g class="petPin" transform="translate(${x} ${y}) scale(${1/o.s})" pointer-events="none"><circle r="12" fill="#3d2852" stroke="#fff2b1" stroke-width="2.5"/><path d="M-6 0H6M0-6V6" stroke="#fff2b1" stroke-width="2"/></g>`
}
function piece(o,output=false){
  const p=catalog[o.k],isSelected=edit&&o.id===selected&&!output;
  const target=!output&&(edit||o.action!=='none'||o.k==='companion');
  const action=edit?'edit':play.target(o)==='nap'?'Companion nap':actions[o.action];
  const attrs=output?'':`data-id="${o.id}" class="piece ${target?'tappable':''} ${o.locked?'frozen':''} ${isSelected?'picked':''}" ${target?`tabindex="0" role="button" aria-label="${esc(nameOf(o))}, ${action}"`:''}`;
  const title=output?'':`<title>${esc(nameOf(o))}${edit?'':o.action==='none'?'':' · '+action}</title>`;
  const box=`<rect class="objectBox" x="-3" y="-3" width="${p.w+6}" height="${p.h+6}" rx="9" vector-effect="non-scaling-stroke" fill="transparent"/>`;
  return `<g ${attrs} transform="${transform(o)}">${title}
    ${target?`<rect width="${p.w}" height="${p.h}" fill="transparent"/>`:''}
    <g class="rArt" pointer-events="none">${sprite(o)}</g>
    ${!output?box:''}${isSelected?petPin(o):''}
    </g>`
}
function photoObjects(){
  const objects=$('#roomArt .objects').cloneNode(true);
  objects.querySelectorAll('title,.objectBox,.petPin').forEach(n=>n.remove());
  objects.querySelectorAll('[data-id]').forEach(n=>{for(const k of ['aria-label','data-id','tabindex'])n.removeAttribute(k)});
  return objects.innerHTML;
}
function layers(output=false){
  const r=room(),items=r.items.filter(o=>!o.hidden),lights=items.map(o=>light(o,r.glow)).join('');
  return `<g id="haloBack">${lights}</g>
    <g class="objects">${output?photoObjects():items.map(o=>piece(o,output)).join('')}</g>
    <g pointer-events="none"><rect width="1200" height="760" fill="#0c0a25" opacity="${r.dim/100}"/><g id="haloFront" opacity=".56">${lights}</g>
    <rect width="1200" height="760" fill="url(#rShadow)" opacity=".57"/>
    ${grid&&edit&&!output?'<defs><pattern id="rmGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fffffb" stroke-width="1.5" opacity=".38"/></pattern></defs><rect width="1200" height="760" fill="url(#rmGrid)"/>':''}</g>`
}
function draw(){
  const board=$('#roomArt');if(!board)return;
  board.innerHTML=art.backdrop(room())+layers();play.attach();
}
function audioState(){
  const b=$('[data-r="audio"]');
  if(b)b.setAttribute('aria-pressed',window.duskAudio.playing)
}
function render(){
  const old=$('#rView'),pos=old?[old.scrollLeft,old.scrollTop]:[0,0];
  document.body.classList.toggle('decorating',edit);document.body.classList.toggle('room-quiet',quiet);
  if($('.rmEdit'))$('.rmEdit').outerHTML=editButton();
  main.innerHTML=`<section class="roomShell">
  <div class="roomHead">
    <button class="roomName" data-r="rooms"><h1>${esc(room().name)}</h1>${icon('ChevronDown',19)}</button>
    <div class="rGroup">
    ${edit?mini('undo','Undo','Undo2')+mini('redo','Redo','Redo2')+mini('grid','Snap to grid','Grid2X2','',grid)+mini('carry','Move items on furniture','Layers','',carrying):
    btn('garden','Garden','Sprout','','rGentle')+mini('audio','Soundscape','AudioLines')+mini('photo','Save room picture','Camera')}
    </div>
  </div>
  <div class="roomDeck">
    <div class="roomPane">
      <div id="rView"><svg id="roomArt" width="1200" height="760" viewBox="0 0 1200 760" fill="none" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg" style="width:${zoom*100}%" role="group" aria-label="Interactive room"></svg></div>
      <div class="roomFoot">
      <div class="rGroup">${quiet?btn('quiet','Back to room','Minimize'):edit?btn('roomHelp','How to edit','CircleHelp','','rGentle'):btn('write','Write','Feather','','rGentle')+btn('lights','Lights','Lightbulb','','rGentle')+mini('roomHelp','Room help','CircleHelp')}</div>
      ${!edit&&!quiet?play.dock():''}
      <div class="rGroup">${mini('out','Zoom out','Minus')}<button class="zoomLabel" data-r="fit">${Math.round(zoom*100)}%</button>${mini('in','Zoom in','Plus')+mini('quiet',quiet?'Exit quiet view':'Quiet view',quiet?'Minimize':'Maximize')}</div>
      </div>
    </div>
    ${edit?'<aside id="roomTools" aria-label="Room editor"></aside>':''}
  </div>${!edit&&!quiet?api.quickPage():''}</section>`;
  draw();historyButtons();tools();audioState();
  $('#rView').classList.toggle('isZoom',zoom>1);
  $('[data-r="out"]').disabled=zoom===1;
  $('[data-r="in"]').disabled=zoom===3;
  $('#rView').scrollTo(pos[0],pos[1]);
  $('#rView').addEventListener('pointerdown',startDrag);
  $('#rView').addEventListener('pointermove',moveDrag);
  $('#rView').addEventListener('pointerup',endDrag);
  $('#rView').addEventListener('pointercancel',cancelDrag);
}
function zoomTo(n){
  const v=$('#rView'),z=clamp(n,1,3);
  const x=(v.scrollLeft+v.clientWidth/2)/zoom,y=(v.scrollTop+v.clientHeight/2)/zoom;
  zoom=z;$('#roomArt').style.width=z*100+'%';$('.zoomLabel').textContent=Math.round(z*100)+'%';
  v.classList.toggle('isZoom',zoom>1);
  v.scrollTo(x*z-v.clientWidth/2,y*z-v.clientHeight/2);
  $('[data-r="out"]').disabled=z===1;$('[data-r="in"]').disabled=z===3;
}

const choice=(field,labels,value)=>`<div class="rChoices">${Object.entries(labels).map(([k,label])=>btn('pick',label,'',field+':'+k,'',value===k)).join('')}</div>`;
const slider=(field,label,value,min,max,unit='',step=1)=>`<label class="rSlider">${label}<output>${value}${unit}</output><input type="range" min="${min}" max="${max}" step="${step}" data-prop="${field}" data-unit="${unit}" value="${value}"></label>`;
const toggle=(field,label,value)=>btn('toggle',label,value?'Check':'Plus',field,'toggleR',value);
const color=(field,label,value)=>`<label class="rColor"><input type="color" value="${value}" data-prop="${field}"><span>${label}</span></label>`;
function shop(){
  const names=['Furniture','Pets','Lights','Plants','Decor','Objects','Special','Keepsakes'];
  return `<div class="rCats">${names.map(k=>btn('cat',k,'',k,'',category===k&&!search)).join('')}</div>
  <label class="search">${icon('Search',16)}<input type="search" placeholder="Find an item" aria-label="Find an item" id="findPiece" value="${esc(search)}"></label>
  <div id="rList">${shopItems()}</div>`;
}
function shopItems(){
  const listing=Object.entries(catalog).filter(([k,p])=>search?([k,p.name,p.category].join(' ').toLowerCase().includes(search.toLowerCase())):category===p.category);
  return listing.map(([k,p])=>{
    const locked=night()<p.unlock;
    return `<button type="button" ${attrs('add',k)} aria-label="${esc(locked?'Unlock at '+p.unlock+' nights':'Add '+p.name)}" ${locked?'disabled':''}>
    ${thumb(k)}<span>${esc(p.name)}</span>${locked?`<small>${icon('LockKeyhole',12)}${p.unlock} nights</small>`:''}</button>`
  }).join('')||'<p class="sub">No matching objects.</p>';
}
function stylePanel(){
  const r=room();
  return `<h3>Room palette</h3><div class="palettes">${Object.entries(themes).map(([k,[name,...colors]])=>`<button ${attrs('scheme',k)}><i style="background:linear-gradient(115deg,${colors[0]} 44%,${colors[1]} 44% 70%,${colors[3]} 70%)"></i>${name}</button>`).join('')}</div>
  <div class="rColors">${paints.map((k,i)=>color(k,['Walls','Wood','Floor','Curtains'][i],r[k])).join('')}</div>
  <h3>Wallpaper</h3>${choice('pattern',{plain:'Solid',linen:'Stripes',floral:'Petals',stars:'Moons',diamonds:'Argyle'},r.pattern)}
  <h3>Floor</h3>${choice('boards',{planks:'Oak',broad:'Wide planks',tile:'Tiles'},r.boards)}
  <div class="rGroup wrap">${toggle('panels','Wall panels',r.panels)}${toggle('curtains','Curtains',r.curtains)}</div>
  <h3>Light</h3>${slider('dim','Night shade',r.dim,0,72,'%')+slider('glow','Lamp glow',r.glow,0,100,'%')}
  <h3>Window</h3>
  <div class="roomViews">${['lake','nook','city'].map((k,i)=>`<button ${attrs('pick','view:'+k)} data-scene="${k}" aria-label="${['Lake','Reading nook','City'][i]}" aria-pressed="${r.view===k}">${r.view===k?icon('Check'):''}</button>`).join('')}</div>
  ${choice('sky',{clear:'Clear',rain:'Rain',snow:'Snow',flies:'Fireflies'},r.sky)}
  ${choice('frame',{arch:'Arch',sash:'Classic',wide:'Panorama'},r.frame)}
  ${slider('ws','Window size',Math.round(r.ws*100),45,147,'%')+slider('wx','Horizontal position',r.wx,170,1030)+slider('wy','Vertical position',r.wy,100,363)}
  ${toggle('window','Window',r.window)}`
}
function petOptions(o){
  if(o.k==='companion')return '';
  const p=catalog[o.k],use=o.petUse||'auto',spot=play.isBed(o)||play.isToy(o);
  const [x,y]=play.anchor(o);
  return `<label class="rField">Companion activity<select id="petUse">
   ${Object.entries({auto:'Automatic',toy:'Play with this',nap:'Sleep here',off:'Leave alone'}).map(([k,l])=>`<option value="${k}" ${use===k?'selected':''}>${l}</option>`).join('')}</select></label>
   ${spot?`<div class="rPetOptions">
    <p class="sub">The marker shows where to ${play.isBed(o)?'rest':'play'}. Adjust it for this piece.</p>
    ${slider('petX','Across',Math.round(x/p.w*100),0,100,'%')+slider('petY','From top',Math.round(y/p.h*100),0,100,'%')}
    ${toggle('petFav','Favorite '+(play.isBed(o)?'nap spot':'toy'),!!o.petFav)}
   </div>`:''}`
}
function inspect(o){
  const p=catalog[o.k],locked=o.locked;
  return `<div class="rSel"><span>${thumb(o.k,o)}</span><h3>${esc(nameOf(o))}</h3>${mini('lock',locked?'Unlock':'Lock',o.locked?'Lock':'LockOpen',o.id,locked)}
    ${mini('unselect','Back to items','X')}</div>
    ${locked?'<p class="sub">Unlock this piece to make changes.</p>':`
    <div class="rGroup rButtons">${mini('clone','Duplicate','Copy')+mini('flip','Flip horizontal','FlipHorizontal','',o.flip)+mini('back','Move back one layer','SendToBack')+mini('front','Move forward one layer','BringToFront')+mini('remove','Remove from room','Trash2')}</div>
    ${levels[o.k]?toggle('lit','Light on',o.lit):''}
    ${o.k==='companion'?btn('pet','Change companion','PawPrint','','outline'):`
    <div class="rColors">${color('a','Main color',o.a)+color('b','Detail color',o.b)}</div>
    <div class="rPaints">${swatches.map(c=>`<button ${attrs('swatch',c)} style="--color:${c}" aria-label="Paint main color ${c}" aria-pressed="${o.a===c}"></button>`).join('')}</div>`}
    ${o.k==='garden'?choice('growth',{wild:'Meadow',daisy:'Daisies',star:'Stars'},room().growth):''}
    ${slider('s','Size',Math.round(o.s*100),25,250,'%')+slider('angle','Rotation',o.angle,-180,180,'°')}
    <div class="rGroup nudge"><span>Nudge</span>${mini('nudge','Left','MoveLeft','left')+mini('nudge','Up','MoveUp','up')+mini('nudge','Down','MoveDown','down')+mini('nudge','Right','MoveRight','right')}</div>
    <label class="rField">When tapped<select id="tapAction">${Object.entries(actions).filter(([k])=>(k!=='light'||levels[o.k])&&(k!=='toy'||play.isToy(o))&&(k!=='nap'||play.isBed(o))).map(([k,l])=>`<option value="${k}" ${k===o.action?'selected':''}>${l}</option>`).join('')}</select></label>
    ${petOptions(o)}
    ${o.action==='memo'||o.memo?`<label class="rField">Private note<textarea data-prop="memo" placeholder="A memory to keep here…" maxlength="1800" rows="3">${esc(o.memo)}</textarea></label>`:''}
    <label class="rField">Object name<input data-prop="name" placeholder="${esc(p.name)}" maxlength="36" value="${esc(o.name)}"></label>
    <div class="rGroup wrap">${btn('bottom','Send to back','',o.id,'rGentle')+btn('top','Bring to front','',o.id,'rGentle')+btn('original','Reset style','RotateCcw','','rGentle')}</div>`}
    ${o.hidden?btn('hide','Show object','Eye',o.id,'outline'):''}`
}
function layersPanel(){
  return `<p class="sub">Front to back. Select a piece here to reach it behind another object.</p>
  ${[...room().items].reverse().map(o=>`<div class="rLayer">
  <button ${attrs('select',o.id)}>${thumb(o.k,o)}<span>${esc(nameOf(o))}</span></button>
  ${mini('lock',o.locked?'Unlock':'Lock',o.locked?'Lock':'LockOpen',o.id,o.locked)+mini('hide',o.hidden?'Show':'Hide',o.hidden?'EyeOff':'Eye',o.id,o.hidden)}</div>`).join('')||'<p>No objects in this room.</p>'}`;
}
function tools(preserve=false){
  const panel=$('#roomTools');if(!panel)return;
  const o=selectedItem(),top=preserve?$('#toolBody')?.scrollTop:0;
  const items={shop:['Items','Armchair'],style:['Style','Palette'],layers:['Layers','Layers']};
  panel.innerHTML=`<div id="toolTabs">${Object.entries(items).map(([k,[n,i]])=>btn('tab',n,i,k,'',!o&&tab===k)).join('')}</div>
  <div id="toolBody">${o?inspect(o):tab==='shop'?shop():tab==='style'?stylePanel():layersPanel()}</div>`;
  $('#toolBody').scrollTop=top||0;
}
function beforeDrag(o){
  const q=bounds(o);
  const all=[o];
  if(carrying&&['desk','sidetable','shelf','stool','fireplace','cabinet','bookcase','bedroll','pouf','books'].includes(o.k)&&!o.angle){
    const height=o.k==='bedroll'?q.top+q.h*.62:q.top+o.s*9;
    for(const child of room().items){
      if(child===o||child.hidden||child.locked)continue;
      if(child.x>=q.left-5&&child.x<=q.right+5&&Math.abs(height-child.y)<26*o.s)all.push(child)
    }
  }
  return all.map(it=>({it,x:it.x,y:it.y}))
}
function position(group,dx,dy,snap){
  const parent=group[0],o=parent.it;
  const v=n=>snap?20*Math.round(n/20):Math.round(n);
  o.x=v(parent.x+dx);o.y=v(parent.y+dy);confine(o);
  for(const child of group.slice(1)){
    child.it.x=child.x+o.x-parent.x;child.it.y=child.y+o.y-parent.y;confine(child.it);
  }
}
function stagePoint(e){
  const box=$('#roomArt').getBoundingClientRect();
  return [(e.clientX-box.left)*1200/box.width,(e.clientY-box.top)*760/box.height];
}
function startDrag(e){
  if(!e.isPrimary||e.button!==0||api.busy)return;
  const target=e.target.closest('.piece');
  const o=room().items.find(x=>x.id===target?.dataset.id);
  const view=e.currentTarget;
  if(!o&&zoom===1&&!edit&&stagePoint(e)[1]<540)return;
  const movable=edit&&o&&!o.locked&&!quiet;
  drag={id:e.pointerId,orig:o,group:movable?beforeDrag(o):null,snapshot:movable?clone(room()):null,startX:e.clientX,startY:e.clientY,left:view.scrollLeft,top:view.scrollTop,moved:false};
  view.setPointerCapture(e.pointerId);
}
function moveDrag(e){
  if(!drag){if(!edit&&!quiet&&e.pointerType==='mouse')play.floorTap(...stagePoint(e),true);return}
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
  if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  drag.moved=true;
  if(!drag.group){e.currentTarget.scrollTo(drag.left-dx,drag.top-dy);return}
  const ratio=1200/$('#roomArt').getBoundingClientRect().width;
  position(drag.group,dx*ratio,dy*ratio,grid&&!e.altKey);
  for(const {it} of drag.group){
    $('#roomArt [data-id="'+it.id+'"]')?.setAttribute('transform',transform(it));
  }
  if(levels[drag.orig.k]||drag.group.length>1){
    const lights=room().items.filter(o=>!o.hidden).map(o=>light(o,room().glow)).join('');
    $('#haloBack').innerHTML=lights;$('#haloFront').innerHTML=lights;
  }
}
function cancelDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.group&&drag.moved){home().rooms[home().index]=drag.snapshot;draw()}
  drag=null;
}
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(d.moved){
    if(d.group){selected=d.orig.id;remember(d.snapshot);draw();tools()}
    return;
  }
  if(!d.orig){if(edit){selected=null;draw();tools()}else if(!quiet)play.floorTap(...stagePoint(e));return}
  choose(d.orig);
}
function choose(o){
  if(edit&&!quiet){selected=o.id;draw();tools();return}
  if(play.visit(o))return;
  if(['nap','toy'].includes(o.action)){flash('Bring your companion into the room first.');return}
  if(o.action==='none')return;
  if(o.action==='light'){update(()=>o.lit=!o.lit);return}
  if(o.action==='memo'){show('memory',nameOf(o),`<div class="prose"><p>${esc(o.memo||'Choose Decorate and select this object to leave a private note.')}</p></div>`);return}
  if(o.action==='window'){update(r=>{const kinds=['lake','city','nook'];r.view=kinds[(kinds.indexOf(r.view)+1)%3]});return}
  if(o.action==='pet'&&o.k==='companion'){
    const el=$('#roomArt [data-id="'+o.id+'"]');
    el?.classList.remove('purring');void el?.getBoundingClientRect();el?.classList.add('purring');
    clearTimeout(reactionTimer);reactionTimer=setTimeout(()=>{
      if(api.active&&el?.isConnected&&!edit)openPet()
    },450);return;
  }
  if(o.action==='sleep'){toggleQuiet();return}
  if(o.action==='letter'){api.ask();return}
  if(o.action==='library'){openPage('journal');return}
  handle(o.action);
}
function toggleQuiet(){
  quiet=!quiet;zoom=1;selected=null;if(quiet)edit=false;render();window.scrollTo(0,0)
}
function nudge(dx,dy){
  const o=selectedItem();if(!o||o.locked)return;
  update(()=>position(beforeDrag(o),dx,dy,false));
}
function openPet(){
  const d=api.data,n=night();
  show('visit',n>=5?d.pet.name:'Companion egg',`<div class="bigpet pulsePet">${api.petPic()}</div>
    <p>${n>=5?`${esc(d.pet.name)} has spent ${n} nights here with you.`:`${n} of 5 nights. A mood or a journal entry warms the egg once per night.`}</p>
    <div class="actions">${btn('pet','Visit companion','PawPrint','','primary')}</div>`)
}

function manager(){
  const h=home();
  show('rooms','My rooms',`<div class="rRooms">${h.rooms.map((r,i)=>`<div class="rSaved"><button ${attrs('switch',i)} aria-pressed="${i===h.index}"><i data-scene="${r.view}"></i><span>${esc(r.name)}</span>${i===h.index?icon('Check',17):''}</button>
    ${mini('rename','Rename room','Pencil',i)+mini('copy','Copy room','Copy',i)}${h.rooms.length>1?mini('delete','Delete room','Trash2',i):''}</div>`).join('')}</div>
    <h3>Make another room</h3>
    <div class="newLayouts">${Object.entries(types).map(([k,n],i)=>btn('create',n,['LampDesk','BookOpen','Building2','Sprout','SquareDashed'][i],k)).join('')}</div>
    <h3>Portable layout</h3><p class="sub">Share the arrangement and colors. Private notes, custom names and journal content stay out of this file. Import a layout or recover rooms from a full Dusk backup here.</p>
    <div class="actions">${btn('importLayout','Import','Upload','','outline')+btn('layout','Export layout','Download','','outline')}</div>
    <input type="file" accept=".json,application/json" hidden id="rRead">`)
}
function newRoom(mode,src){
  dialogNext={mode,src};
  const label=mode==='rename'?'Rename room':mode==='copy'?'Duplicate room':'New room';
  const name=mode==='create'?types[src]:home().rooms[+src].name+(mode==='copy'?' copy':'');
  show('newRoom',label,`<label class="field">Room name<input maxlength="38" id="rTitle" value="${esc(name.slice(0,38))}"></label>
  <div class="actions">${btn('rooms','Cancel','',null,'outline')+btn('saveRoom',mode==='rename'?'Save':'Create room','Check','','primary')}</div>`);
  $('#rTitle').select()
}
function addRoom(r){
  const h=home();h.rooms.push(r);h.index=h.rooms.length-1;close();resetView();
}
function garden(){
  const r=room(),n=night(),items=art.treasures,earned=items.filter(([need])=>need<=n).length;
  const pots=r.items.find(o=>o.k==='garden');
  const flowerPot=pots||{k:'garden',a:catalog.garden.colors[0],b:catalog.garden.colors[1]};
  show('garden','Night garden',`<div class="rGarden">${thumb('garden',flowerPot)}</div>
  <p class="gardenSummary">${n} ${n===1?'night':'nights'} recorded</p>
  <p class="sub">Each night you check in adds a flower. The planter holds nine blooms. Earlier nights stay in your garden below.</p>
  ${n?`<div class="bloomLog" aria-label="Nights in the garden">${api.data.nights.slice(-90).map((date,i)=>`<span title="${esc(date)}" aria-label="${esc(date)}" style="color:${['#ffb798','#ecc2fb','#ffdc87','#93dcb6'][i%4]}">${icon(i%2?'Flower':'Flower2',18)}</span>`).join('')}</div>${n>90?'<small>Showing your latest 90 nights.</small>':''}`:''}
  <h3>Keepsakes · ${earned} of ${items.length}</h3>
  <div id="rRewards">${items.map(([need,name,k])=>`<button ${attrs('reward',k)} ${n<need?'disabled':''} title="${esc(name)}">${thumb(k)}<span>${esc(name)}</span><small>${n>=need?'Add to room':need+' nights'}</small></button>`).join('')}</div>
  <div class="actions">${btn('plant','Style planter','Flower2','','outline')+btn('write','Write','PenLine','','primary')}</div>`)
}
function help(){
  show('help','Living in your room',`<div class="rTips">
    <p><b>Explore.</b> Tap lights, the notebook, radio or plants. Objects can open your journal, play a mix or hold private notes.</p>
    <p><b>Companion.</b> Tap your companion to pet them or use the paw menu to pick a toy, a trick or a nap spot. Tap the floor to call them over. Add toys from Decorate under Pets.</p>
    <p><b>Decorate.</b> Tap a piece to restyle it or drag to move it. Switch on the grid to snap every 20 units. The Layers button by the grid carries small objects with their furniture.</p>
    <p><b>Reach hidden items.</b> Use the Layers tab to select, lock or hide a piece. Zoom in for precise placement, then drag the background to pan.</p>
    <p><b>Keys.</b> Use the arrow keys to nudge or hold Shift for bigger steps. Delete removes a selected object. Ctrl or Command with Z undoes an edit. Escape leaves the editor.</p>
    <p><b>Keep a layout.</b> Select the room name to duplicate, rename or create a room. Changes save automatically.</p></div>`);
}
function importRoom(source,privateBackup=false){
  if(!source||source.format!=='DuskLayout1'||!Array.isArray(source.items)||source.items.length>160)throw Error();
  const valid=(v,choices,alt)=>choices.includes(v)?v:alt;
  const num=(v,min,max,alt)=>Number.isFinite(v)?clamp(v,min,max):alt;
  const hex=(c,alt)=>typeof c==='string'&&/^#[a-fA-F0-9]{6}$/.test(c)?c:alt;
  const r=build('empty');r.name='Imported room';
  if(privateBackup&&typeof source.name==='string')r.name=source.name.slice(0,38)||r.name;
  for(const k of paints)r[k]=hex(source[k],r[k]);
  for(const k of ['window','panels','curtains'])if(typeof source[k]==='boolean')r[k]=source[k];
  const menu={boards:['planks','broad','tile'],pattern:['plain','linen','floral','stars','diamonds'],frame:['arch','sash','wide'],view:['lake','city','nook'],sky:['clear','rain','snow','flies'],growth:['wild','daisy','star']};
  for(const [k,choices] of Object.entries(menu))r[k]=valid(source[k],choices,r[k]);
  for(const [k,min,max] of [['dim',0,72],['glow',0,100],['wx',170,1030],['wy',100,363],['ws',.45,1.47]])r[k]=num(source[k],min,max,r[k]);
  for(const raw of source.items){
    if(!raw||typeof raw.k!=='string'||!Object.hasOwn(catalog,raw.k))throw Error();
    const o=item(raw.k,num(raw.x,0,1200,600),num(raw.y,0,840,400),num(raw.s,.25,2.5,1));
    o.a=hex(raw.a,o.a);o.b=hex(raw.b,o.b);o.angle=num(raw.angle,-180,180,0);
    for(const k of ['flip','hidden','locked','lit'])if(typeof raw[k]==='boolean')o[k]=raw[k];
    if(o.k!=='companion'){
      o.petUse=valid(raw.petUse,['auto','toy','nap','off'],'auto');
      o.petFav=raw.petFav===true;
      for(const k of ['petX','petY'])if(Number.isFinite(raw[k]))o[k]=clamp(raw[k],0,100);
    }
    o.action=valid(raw.action,Object.keys(actions),o.action);
    if(o.action==='nap'&&!play.isBed(o)||o.action==='toy'&&!play.isToy(o))o.action='none';
    if(o.k==='shopGift'&&o.product==null&&['cafe','florist','bakery'].includes(raw.product?.kind)&&Array.isArray(raw.product.picks)&&raw.product.picks.length===3&&raw.product.picks.every(x=>Number.isInteger(x)&&x>=0&&x<=3))o.product={kind:raw.product.kind,picks:raw.product.picks};
    if(privateBackup){
      if(typeof raw.memo==='string')o.memo=raw.memo.slice(0,1800);
      if(typeof raw.name==='string')o.name=raw.name.slice(0,36);
    }else if(o.action==='memo')o.action='none';
    confine(o);r.items.push(o)
  }
  return r;
}
async function picture(){
  try{
    const r=room();let url=art.sceneURL(r.view);
    if(!url.startsWith('data:')){
      const image=new Image();image.src=url;await image.decode();
      const bg=document.createElement('canvas');bg.width=image.naturalWidth;bg.height=image.naturalHeight;
      bg.getContext('2d').drawImage(image,0,0);url=bg.toDataURL('image/png');
    }
    const text=`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1520" viewBox="0 0 1200 760" fill="none" stroke-linejoin="round" stroke-linecap="round">${art.backdrop(r,url)+layers(true)}</svg>`;
    const uri=URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));
    try{
      const bitmap=new Image();bitmap.src=uri;await bitmap.decode();
      const out=document.createElement('canvas');out.width=2400;out.height=1520;
      out.getContext('2d').drawImage(bitmap,0,0);
      const blob=await new Promise(done=>out.toBlob(done,'image/png'));if(!blob)throw Error();
      download(blob,'Dusk-room.png');flash('Room picture ready. No notes included.')
    }finally{URL.revokeObjectURL(uri)}
  }catch(e){console.error(e);flash('Couldn’t export the room. Try opening the standalone copy in Chrome.')}
}
function place(k,gift){
  const p=catalog[k];if(!p||night()<p.unlock)return;
  if(room().items.length>=160){flash('This room holds up to 160 pieces. Make a new room to keep decorating.');return}
  const used=room().items.filter(o=>o.k===k).length;
  const hanging=k==='ivy'||k==='pendant'||k==='garland';
  const y=hanging?p.h:p.category==='Pets'?690:['rug','carpet','cushion','bedroll','companion'].includes(k)?690:p.category==='Furniture'&&k!=='shelf'?610:385;
  const o=item(k,(p.category==='Pets'?368:600)+((used*79)%305)*(used%2===1?-1:1),y);if(k==='shopGift'&&gift){
   o.product={kind:gift.kind,picks:[...gift.picks]};o.a=gift.color;o.name=gift.title;
   o.x=495;o.y=688;o.s=.81;o.memo=gift.note;o.action=gift.note?'memo':'none';
  }confine(o);
  edit=true;quiet=false;selected=o.id;zoom=1;
  update(r=>{if(['rug','carpet'].includes(k))r.items.unshift(o);else r.items.push(o)},'all')
}
function handle(a,v,b){
  const r=room(),o=selectedItem(),h=home();
  const byId=id=>r.items.find(x=>x.id===id);
  if(!api.active||api.busy)return;
  switch(a){
    case 'write':close();openPage('tonight');break;
    case 'pet':close();openPage('companion');break;
    case 'audio':api.soundscape();break;
    case 'roomHelp':help();break;
    case 'photo':picture();break;
    case 'garden':garden();break;
    case 'reward':close();place(v);break;
    case 'plant':{
      close();const p=r.items.find(it=>it.k==='garden');
      if(!p){place('garden');break}
      edit=true;quiet=false;selected=p.id;render();break;
    }
    case 'edit':edit=!edit;selected=null;tab='shop';search='';render();break;
    case 'lights':{
      const available=r.items.filter(it=>!it.hidden&&levels[it.k]);const on=!available.some(i=>i.lit);
      if(!available.length){edit=true;tab='shop';category='Lights';render();return}
      update(()=>available.forEach(i=>i.lit=on));break;
    }
    case 'quiet':toggleQuiet();break;
    case 'in':zoomTo(zoom+.5);break;
    case 'out':zoomTo(zoom-.5);break;
    case 'fit':zoomTo(1);break;
    case 'undo':undo();break;
    case 'redo':undo(true);break;
    case 'grid':grid=!grid;b.setAttribute('aria-pressed',grid);draw();flash(grid?'Grid snapping on':'Grid snapping off');break;
    case 'carry':carrying=!carrying;b.setAttribute('aria-pressed',carrying);flash(carrying?'Move objects with furniture':'Move furniture by itself');break;
    case 'tab':tab=v;selected=null;draw();tools();break;
    case 'unselect':selected=null;draw();tools();break;
    case 'cat':category=v;search='';tools();break;
    case 'add':place(v);break;
    case 'select':selected=v;draw();tools();break;
    case 'lock':case 'hide':{
      const key=a==='lock'?'locked':'hidden';
      update(()=>byId(v)[key]=!byId(v)[key]);tools(true);break
    }
    case 'swatch':update(()=>o.a=v);tools(true);break;
    case 'scheme':update(()=>Object.assign(r,looks(v)));tools(true);break;
    case 'pick':{const [k,val]=v.split(':');update(()=>r[k]=val);tools(true);break}
    case 'toggle':{
      const target=['lit','petFav'].includes(v)?o:r;update(()=>target[v]=!target[v]);tools(true);break
    }
    case 'original':update(()=>{[o.a,o.b]=catalog[o.k].colors;o.s=1;o.flip=false;o.angle=0;confine(o)},'tool');break;
    case 'flip':update(()=>o.flip=!o.flip,'tool');break;
    case 'clone':{
      if(r.items.length>=160){flash('Make another room for more items.');return}
      const dup={...o,id:uid(),x:o.x+44,y:o.y+16};confine(dup);selected=dup.id;
      update(()=>r.items.push(dup),'tool');break;
    }
    case 'back':case 'front':case 'bottom':case 'top':{
      const index=r.items.indexOf(o);const next={back:index-1,front:index+1,bottom:0,top:r.items.length-1}[a];
      if(next>=0&&next<r.items.length&&index!==next)update(()=>{r.items.splice(index,1);r.items.splice(next,0,o)});
      break
    }
    case 'remove':{
      if(!o||o.locked)return;
      if(o.memo&&!confirm('Remove this object and its private note?'))return;
      selected=null;update(()=>r.items.splice(r.items.indexOf(o),1),'tool');break
    }
    case 'nudge':nudge(...{left:[-4,0],right:[4,0],down:[0,4],up:[0,-4]}[v]);break;
    case 'rooms':manager();break;
    case 'create':case 'copy':case 'rename':newRoom(a,v);break;
    case 'switch':h.index=+v;close();resetView();break;
    case 'delete':
      if(h.rooms.length>1&&confirm('Delete this room, its layout and its private notes? Your journal is separate.')){
        h.rooms.splice(+v,1);if(h.index>+v||h.index===h.rooms.length)h.index--;resetView();manager()
      }break;
    case 'saveRoom':{
      const {mode,src}=dialogNext,title=$('#rTitle').value.trim();
      if(!title){$('#rTitle').focus();return}
      if(mode==='rename'){h.rooms[+src].name=title;close();resetView();break}
      const layout=mode==='copy'?clone(h.rooms[+src]):build(src);layout.name=title;
      if(mode==='copy')for(const item of layout.items)item.id=uid();
      addRoom(layout);break
    }
    case 'layout':{
      const layout=clone(r);delete layout.name;layout.format='DuskLayout1';
      for(const o of layout.items){delete o.id;delete o.name;delete o.memo;if(o.action==='memo')o.action='none'}
      download(new Blob([JSON.stringify(layout)],{type:'application/json'}),'Dusk-layout.json');break
    }
    case 'importLayout':$('#rRead').click();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-r]');
  if(b&&api.active)handle(b.dataset.r,b.dataset.v,b);
});
document.addEventListener('input',e=>{
  if(!api.active||api.busy)return;
  const t=e.target;
  if(t.id==='findPiece'){search=t.value.trim();$('#rList').innerHTML=shopItems();all('[data-r="cat"]').forEach(b=>b.setAttribute('aria-pressed',!search&&b.dataset.v===category));return}
  if(!t.dataset.prop)return;
  const k=t.dataset.prop,isObject=['a','b','angle','s','name','memo','petX','petY'].includes(k);
  const target=isObject?selectedItem():room();
  if(!target)return;
  if(!scrub||scrub.el!==t)scrub={el:t,before:clone(room())};
  if(t.type==='range'){
    t.parentElement.querySelector('output').textContent=t.value+t.dataset.unit;
    target[k]=Number(t.value)/(['s','ws'].includes(k)?100:1);
    if(isObject)confine(target);
  }else target[k]=t.value;
  if(k!=='memo'&&k!=='name')draw();
  if(k==='a'||k==='b')$('.rSel span').innerHTML=thumb(target.k,target);
  api.changed();
});
document.addEventListener('change',async e=>{
  if(!api.active)return;
  const t=e.target;
  if(t.id==='rRead'&&t.files[0]){
    try{
      if(t.files[0].size>32*1024*1024)throw Error();
      const payload=JSON.parse(await t.files[0].text());
      if(!api.active)return;
      if(payload.version===1&&Array.isArray(payload.home?.rooms)&&payload.home.rooms.length){
        if(!confirm('Import '+payload.home.rooms.length+' rooms including private object notes? Your existing rooms will stay.'))return;
        const recovered=payload.home.rooms.map(value=>importRoom({...value,format:'DuskLayout1'},true));
        const h=home();h.index=h.rooms.length;h.rooms=h.rooms.concat(recovered);
        close();resetView();flash('Private rooms restored.');return
      }
      const r=importRoom(payload);
      close();addRoom(r);flash('Imported as a new room.');
    }catch{close();flash('Choose a Dusk layout or a backup with rooms under 32 MB.')}
  }
  if(t.id==='petUse'){
    const o=selectedItem();if(!o)return;
    update(()=>{
      o.petUse=t.value;delete o.petX;delete o.petY;delete o.petFav;
      if(['none','nap','toy','sleep'].includes(o.action)){
        o.action=play.isToy(o)?'toy':play.isBed(o)?'nap':['nap','toy'].includes(tap(o.k))?'none':tap(o.k);
      }
    });tools(true);return
  }
  if(t.id==='tapAction'){const o=selectedItem();update(()=>o.action=t.value);tools(true);return}
  if(scrub?.el===t){remember(scrub.before);scrub=null;
    if(t.dataset.prop==='name')$('.rSel h3').textContent=nameOf(selectedItem());
    if(t.dataset.prop==='a')all('.rPaints button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===t.value));
  }
});
document.addEventListener('keydown',e=>{
  if(!api.active||api.busy||drag)return;
  if($('#sheet').open){if(e.key==='Enter'&&e.target.id==='rTitle')handle('saveRoom');return}
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==='Escape'){
    if(quiet)toggleQuiet();else if(selected)handle('unselect');else if(edit)handle('edit');return;
  }
  const piece=e.target.closest('.piece');
  if(piece&&['Enter',' '].includes(e.key)){e.preventDefault();choose(room().items.find(o=>o.id===piece.dataset.id));return}
  if(!edit)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey);return}
  if(!selected||selectedItem()?.locked)return;
  const d=e.shiftKey?10:1,movement={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowDown:[0,d],ArrowUp:[0,-d]}[e.key];
  if(movement){e.preventDefault();nudge(...movement)}
  if(e.key==='Delete')handle('remove');
});
return {placeGift:g=>place('shopGift',g),render,leave,editButton,garden,audioState,reward:n=>art.treasures.find(([threshold])=>threshold===n)?.[1]};
};
// next-section
// next-section
