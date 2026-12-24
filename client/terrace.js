// Storefront studio and the shared pavement of Lantern Quay.
window.DuskTerrace=function(ctx){
'use strict';
const {P,esc,icon,flash,sound,request}=ctx;
const $=s=>document.querySelector(s),clone=structuredClone,cap=(v,l,h)=>Math.max(l,Math.min(h,Math.round(v)));
const palettes=[
 ['Orchard','#8a6355','#5b3542','#347366','#f4d892','#fff6cd','#448674','#347366','#437668'],
 ['Rosewater','#b57478','#633b52','#b44868','#ffd697','#ffeebd','#ffceab','#9d485e','#905265'],
 ['Marine','#517482','#323b58','#396196','#ffc37c','#ffecb6','#80d3c9','#297e88','#405f82'],
 ['Marigold','#b17551','#603545','#cb532f','#ffd484','#fff4bf','#ebb44e','#973736','#ad6e48'],
 ['Wisteria','#766188','#47304e','#80518f','#ffbbaf','#fff3ca','#e2abda','#5e497b','#735387'],
 ['Matcha','#798358','#3d383c','#636f42','#ffdd9f','#fff6cc','#d2be80','#486754','#667b58']
];
const shades={wall:'Walls',wood:'Wood',awning:'Canvas',trim:'Trim',ink:'Letters',sash:'Sashes',entry:'Door',paving:'Pavers'};
const paint=(d,n)=>Object.keys(shades).forEach((k,i)=>d[k]=palettes[n][i+1]);
const opts={
 roof:['Roof','Classic','Gabled','Mansard','Greenhouse'],pane:['Windows','Cottage','Arched','Round','Diamond'],
 glass:['Window glow','Honey','Rose','Seafoam','Twilight'],display:['Window scene','Goods','Bouquets','Tea room','Cat nap'],
 door:['Door','Arched','Double','Port-hole','Lattice'],shade:['Awning','Scallop','Straight','Petal','None'],
 font:['Lettering','Serif','Rounded','Script','Typewriter'],garland:['Garlands','None','Pennants','Ivy','Lanterns'],
 ground:['Pavement','Bare','Brick','Diamonds','Deck']
};
const signs=['arch','board','oval','marquee'],seals=['moon','star','leaf','heart'];
const groups={
 'Patio':'deckchair patioTable parasol flowerbox cobblelamp hedge birdbath bicycle pennants sandwich'.split(' '),
 'Seating':'chair stool booth cushionSeat armchair pouf sofa bistro dining lowtable sidetable'.split(' '),
 'Café':'teacart chalkboard cookiejar teaSet tea recordbox gameboard guestbook candle'.split(' '),
 'Garden':'monstera ivy bonsai cactus succulent bouquet garland lantern stringlight lamp floorlamp'.split(' '),
 'Pets':'catbed ball yarn basket bowl bone feather scratch tent tunnel'.split(' '),
 'Finishes':'rug carpet cushion clock moon art globe radio telescope books notebook jar'.split(' ')
};
const keys=[...new Set(Object.values(groups).flat())].filter(k=>P.pieces[k]);
const chair=k=>P.seats.includes(k),table=k=>P.tables.includes(k);
const floor=k=>chair(k)||table(k)?535:200;
const plans=['Morning café','Rose terrace','Harbour tea','Sunset social','Moonlit jazz','Winter garden'];
function item(k,id,x,y,size=85,a,b,z=0){
 const p=P.pieces[k];
 return {k,id,x,y,size,r:0,z,a:a||p.colors[0],b:b||p.colors[1],flip:false,lock:false,lit:true}
}
function preset(shop,n=-1){
 const i=Math.max(n,0),d={title:'',caption:'',sign:signs[[0,2,1,3,3,0][i]],emblem:shop.emblem||'moon',stripe:true,lights:true,plant:true,items:[]};
 paint(d,i);
 if(n<0){
  for(const k of ['wall','wood','awning','trim','stripe','lights','plant','sign'])if(shop[k]!=null)d[k]=shop[k];
  d.entry=d.awning;d.sash=d.trim;d.paving=d.awning;
 }
 const styles=[[0,0,0,0,0,0,0,0,1],[3,1,1,1,1,2,2,2,2],[1,2,2,2,2,1,1,1,3],[2,0,0,0,1,0,3,3,1],[2,3,3,3,3,1,0,3,2],[3,1,2,1,0,3,1,2,3]][i];
 Object.keys(opts).forEach((k,j)=>d[k]=styles[j]);
 const add=(...args)=>d.items.push(item(args[0],d.items.length+1,...args.slice(1)));
 const set=(x,y,seat='deckchair',t='patioTable')=>{
   add(t,x,y+27,t==='bistro'?68:92,d.trim,d.awning);
   for(let j of [-1,1]){add(seat,x+78*j,y,seat==='chair'?78:90,d.awning,d.wood);d.items.at(-1).flip=j===1}
 };
 set(142,584,['chair','deckchair','deckchair','stool','booth','chair'][i],i===0||i===4?'bistro':'patioTable');
 if(i===0){add('flowerbox',369,547,83);add('sandwich',341,613,75,d.awning,d.wood);add('bouquet',142,555,40)}
 if(i===1){add('parasol',142,568,92,d.awning,d.trim,-130);add('flowerbox',359,558);add('birdbath',379,646,72);add('bouquet',142,549,49)}
 if(i===2){add('bicycle',350,551,87,d.awning,d.trim);add('teaSet',142,553,43);add('cobblelamp',407,608,78);add('hedge',52,663,62)}
 if(i===3){set(309,686,'deckchair');add('pennants',224,228,124);add('teacart',359,549,68);add('cookiejar',142,554,55)}
 if(i===4){add('recordbox',350,580,74);add('cobblelamp',35,548,85);add('candle',142,553,53);add('gameboard',350,657,67)}
 if(i===5){add('hedge',361,549);add('catbed',354,615,80);add('yarn',266,654,85);add('bonsai',39,665,76);add('lantern',142,555,47)}
 return d
}
function valid(d){
 const rgb=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
 if(!d||typeof d.title!=='string'||typeof d.caption!=='string'||!signs.includes(d.sign)||!seals.includes(d.emblem)||!Object.keys(shades).every(k=>rgb(d[k]))||!Object.keys(opts).every(k=>[0,1,2,3].includes(d[k])))return false;
 if(!Array.isArray(d.items)||d.items.length>28||new Set(d.items.map(o=>o.id)).size!==d.items.length)return false;
 return d.items.every(o=>keys.includes(o.k)&&rgb(o.a)&&rgb(o.b)&&['x','y','id','size','z','r'].every(k=>Number.isSafeInteger(o[k]))&&o.id>0&&o.id<1000&&o.x>=0&&o.x<=444&&o.y>=floor(o.k)&&o.y<=746&&o.size>=35&&o.size<=140&&Math.abs(o.r)<=180&&Math.abs(o.z)<=300)
}
function paving(d){
 return d?.ground?'<i class="tfPave tfP'+d.ground+'" style="--tile:'+d.paving+';--edge:'+d.trim+'"></i>':''
}
function facade(shop,d,i){
 return window.DuskFront(d?{...shop,...d,name:d.title||shop.name}:shop,i)+paving(d)
}
function globalItems(doors){
 return doors.flatMap(d=>d.plan?d.plan.items.map(f=>({...f,x:f.x+444*d.slot,id:f.id+1000*d.slot,lot:d.slot,shop:d.id,rev:d.front?.rev||0})):[])
}
let editor,shop,plan,initial,sel,tab,group,drag,undo,redo,state,ro,zoom=1,snap=false,busy=false,storedKey,focusBack;
const key=n=>window.duskVault.localKey('dusk.quay.front.1.'+shop.kind+'.'+n);
function read(n='draft'){
 try{const d=JSON.parse(localStorage.getItem(key(n)));return valid(d)?d:null}catch{return null}
}
function save(n='draft'){
 try{localStorage.setItem(key(n),JSON.stringify(plan));window.duskCloud?.planChanged();note(n==='draft'?'Private draft saved.':'Saved design '+n+'.');return true}
 catch{note('This browser could not save a design.');return false}
}
function note(t){if(editor)$('#tfNotice').textContent=t}
const selected=()=>plan.items.find(o=>o.id===sel);
const button=(k,label,v='',cls='',ico='')=>`<button type="button" data-tf="${k}" data-v="${v}" class="${cls}" title="${esc(label)}" aria-label="${esc(label)}">${ico?icon(ico,18):''}<span>${esc(label)}</span></button>`;
const picks=(k,labels,array=null)=>`<div class="tfPills">${labels.map((s,i)=>button('opt',s,k+'-'+i,plan[k]===(array?array[i]:i)?'on':'')).join('')}</div>`;
const h=t=>'<h3>'+esc(t)+'</h3>';
const check=(k,label)=>button('toggle',label,k,plan[k]?'on':'',plan[k]?'Check':'Circle');
const rgb=(k,title=shades[k],d=plan)=>`<label class="tfSwatch"><input type="color" data-hue="${k}" value="${d[k]}">${title}</label>`;
const hues=(...ks)=>'<div class="tfColors">'+ks.map(k=>rgb(k)).join('')+'</div>';
const choices=(...ks)=>ks.map(k=>h(opts[k][0])+picks(k,opts[k].slice(1))).join('');
const field=(k,title,max,hint)=>`<label class="tfField">${title}<input data-text="${k}" maxlength="${max}" value="${esc(plan[k])}" placeholder="${esc(hint)}"></label>`;
const palette=(s,n)=>`<button type="button" data-tf="paint" data-v="${n}"><i>${s.slice(1,5).map(c=>'<b style="background:'+c+'"></b>').join('')}</i>${s[0]}</button>`;
function resize(){
 if(!editor)return;
 const v=$('#tfWindow'),box=$('#tfStage'),scale=Math.min((v.clientWidth-14)/478,(v.clientHeight-8)/760)*zoom;
 box.style.transform='scale('+scale+')';$('#tfFrame').style.width=444*scale+'px';$('#tfFrame').style.height=760*scale+'px';
}
function draw(){
 $('#tfFront').innerHTML=facade(shop,plan,5);
 $('#tfLot').innerHTML=plan.items.map(f=>P.node(f,true)).join('');
 const selectedNode=$('#tfLot [data-pf="'+sel+'"]');
 if(selectedNode)selectedNode.classList.add('tfSelected');
 $('#tfStage').classList.toggle('tfGrid',snap);
 $('#tfEdit [data-tf=undo]').disabled=!undo.length;$('#tfEdit [data-tf=redo]').disabled=!redo.length;
 $('#tfEdit [data-tf=snap]').classList.toggle('on',snap);
}
function snapshot(){
 undo.push(clone(plan));if(undo.length>60)undo.shift();redo=[];storedKey='';note('')
}
function change(fn,keep=false){
 snapshot();fn();draw();if(!keep)panel(true)
}
function move(f,x,y){
 const round=v=>snap?Math.round(v/10)*10:Math.round(v);
 f.x=cap(round(x),0,444);f.y=cap(round(y),floor(f.k),746);
}
function nextId(){
 let i=1;while(plan.items.some(f=>f.id===i))i++;return i
}
function add(k,old){
 if(plan.items.length>=28){note('This pavement fits 28 pieces. Remove one first.');return}
 const f=old?{...old,id:nextId(),lock:false}:item(k,nextId(),320,621,82);
 move(f,old?f.x+32:307+(f.id%3)*32,old?f.y+16:k==='pennants'?228:595+(f.id%4)*22);
 if(k==='parasol')f.z=-125;
 snapshot();plan.items.push(f);sel=f.id;draw();panel()
}
function range(k,label,lo,hi,f){
 return `<label class="tfSlide">${label}<input type="range" data-slide="${k}" min="${lo}" max="${hi}" value="${f[k]}"><output>${f[k]}</output></label>`
}
function effects(f){
 const p=P.pieces[f.k];
 const tableId=chair(f.k)&&P.tableFor({...f,lot:0},plan.items.map(o=>({...o,lot:0})));
 const linked=plan.items.find(o=>o.id===tableId);
 return `<div class="tfPieceRow">${button('drop','All pieces','','','Grid2x2')}<b>${esc(p.name)}</b>${button('remove','Delete','','tfTiny','Trash2')}</div>
 <div class="tfPills">${button('copy','Duplicate','','','Copy')}${button('flip','Mirror','','','Shuffle')}${button('lock',f.lock?'Unlock':'Lock','',f.lock?'on':'')}${['lamp','floorlamp','lantern','stringlight','candle','cobblelamp','garland'].includes(f.k)?button('lit',f.lit?'Light on':'Light off','',f.lit?'on':''):''}</div>
 ${chair(f.k)?'<p class="tfHelp">'+(linked?'Linked to '+esc(P.pieces[linked.k].name)+' · Table '+(1+plan.items.filter(t=>table(t.k)).indexOf(linked)):'Shared patio lounge. Move closer to a table to join it.')+'</p>':''}
 <div class="tfColors">${rgb('a','Primary',f)}${rgb('b','Detail',f)}</div>
 ${f.lock?'<p>Unlock to reposition this piece.</p>':range('size','Size',35,140,f)+range('r','Angle',-180,180,f)+range('x','Across',0,444,f)+range('y','Down',floor(f.k),746,f)+range('z','Layer',-300,300,f)}
 ${h('On your patio')}<div class="tfPills">${plan.items.map(t=>button('sel',P.pieces[t.k].name,t.id,t===f?'on':'')).join('')}</div>`
}
function gallery(){
 const catalog=groups[group].filter(k=>keys.includes(k));
 return '<div class="tfPieceRow"><strong>Drag pieces on the street</strong><span>'+plan.items.length+' / 28</span></div><div class="tfPills">'+Object.keys(groups).map(k=>button('group',k,k,k===group?'on':'')).join('')+'</div><div class="tfGallery">'+
 catalog.map(k=>`<button type="button" data-tf="add" data-v="${k}"><i>${P.graphic(item(k,1,0,0))}</i>${esc(P.pieces[k].name)}</button>`).join('')+'</div>'+
 h('On your patio')+'<div class="tfPills">'+plan.items.map(t=>button('sel',P.pieces[t.k].name,t.id)).join('')+'</div>'
}
function panel(keep=false){
 const body=$('#tfOptions'),top=keep?body.scrollTop:0;
 $('#tfTabs').innerHTML=[['Front','House'],['Sign','BookOpen'],['Windows','Sun'],['Patio','Armchair'],['Plans','BookMarked']].map(([k,i])=>button('tab',k,k,k===tab?'on':'',i)).join('');
 const f=selected();
 let html='';
 if(tab==='Front')html=h('Paint palette')+'<div class="tfPalette">'+palettes.map(palette).join('')+'</div>'+h('Custom colors')+hues('wall','wood','awning','trim','entry','paving')+choices('roof','door','shade')+h('Details')+'<div class="tfPills">'+check('stripe','Stripes')+check('lights','Lights')+check('plant','Plants')+'</div>'+choices('garland','ground');
 if(tab==='Sign')html=field('title','Street sign',22,shop.name)+field('caption','Second line',36,'Come in for a warm cup')+'<p class="tfHelp">Leave the first line blank to use your shop name. The sign only changes the street view.</p>'+h('Sign shape')+picks('sign',['Arch','Board','Oval','Marquee'],signs)+choices('font')+h('Emblem')+picks('emblem',['Moon','Star','Leaf','Heart'],seals)+h('Sign paint')+hues('ink','wood','trim');
 if(tab==='Windows')html=choices('pane','glass','display')+h('Frames and fabric')+hues('sash','trim','awning','wall')+choices('shade')+'<div class="tfPills">'+check('stripe','Stripes')+check('lights','Lights')+check('plant','Plants')+'</div>'+choices('garland');
 if(tab==='Patio')html=f?effects(f):gallery();
 if(tab==='Plans')html=h('Start with a design')+'<div class="tfPlans">'+plans.map((name,n)=>`<button data-tf="preset" data-v="${n}"><i>${window.DuskFront({...shop,...preset(shop,n),name:shop.name},n)}</i>${name}</button>`).join('')+'</div><div class="tfPills">'+button('empty','Clear patio')+button('revert',state.publish?'Published design':'Original design')+(read()?button('load','Last draft','draft'):'')+'</div>'+h('Private designs')+[1,2,3].map(n=>'<div class="tfPieceRow"><b>Design '+n+'</b>'+button('save','Save',n)+(read(n)?button('load','Load',n):'')+'</div>').join('');
 body.innerHTML=html+'<div class="tfEnd"></div>';body.scrollTop=top;
}
function loadPlan(d){
 if(!d)return;
 change(()=>{sel=0;plan=clone(d)})
}
function finish(){
 if(!editor)return;
 ro.disconnect();document.removeEventListener('keydown',keydown,true);editor.remove();editor=null;drag=null;
 $('#qwRoot')?.removeAttribute('inert');focusBack?.focus?.()
}
function confirm(mode){
 const z=$('#tfCheck');z.hidden=false;
 const publish=mode==='publish',leave=mode==='exit';
 z.innerHTML='<div><h2>'+(publish?'Publish your storefront?':leave?'Leave the studio?':'Try your patio?')+'</h2><p>'+(publish?'Your sign and patio will be public. People at this shop’s outdoor tables will stand up. Inside stays as it is.':leave?'Save a private draft or discard the changes since your last save.':'This saves a private draft and takes you to a solo preview on the street. You can rejoin live play whenever you like.')+'</p><div class="tfPills">'+button('cancel','Cancel')+(leave?button('discard','Discard'):'')+button(publish?'commit':leave?'saveExit':'preview',publish?'Publish storefront':leave?'Save draft':'Try outside','','tfPrimary')+'</div></div>';
 z.querySelector('button').focus()
}
function exit(){
 if(busy)return;
 if(JSON.stringify(plan)===storedKey)finish();else confirm('exit')
}
async function publish(){
 if(busy||!state.publish)return;
 const s=state;busy=true;
 const btn=$('#tfCheck [data-tf=commit]');btn.disabled=true;btn.querySelector('span').textContent='Publishing…';
 try{
  const r=await request('buildFront',{shop:s.id,rev:s.rev,layout:plan});
  if(!editor||s!==state)return;
  if(r.login||!r.layout)throw Error('Sign in again to publish.');
  save();finish();sound(true);s.published(r)
 }catch(e){if(editor&&s===state){$('#tfCheck').hidden=true;note(e.message)}}
 finally{busy=false}
}
function click(e){
 const btn=e.target.closest('[data-tf]');if(!btn||busy)return;
 const {tf:k,v}=btn.dataset,n=+v,f=selected();
 switch(k){
 case 'tab':tab=v;sel=0;panel();draw();break;
 case 'paint':change(()=>paint(plan,n));break;
 case 'opt':{const [key,i]=v.split('-');change(()=>plan[key]=key==='sign'?signs[i]:key==='emblem'?seals[i]:+i);break}
 case 'toggle':change(()=>plan[v]=!plan[v]);break;
 case 'group':group=v;panel();break;
 case 'add':add(v);break;
 case 'copy':add(f.k,f);break;
 case 'lock':case 'flip':case 'lit':change(()=>f[k]=!f[k]);break;
 case 'remove':change(()=>{plan.items=plan.items.filter(t=>t!==f);sel=0});panel();break;
 case 'drop':case 'sel':sel=n;tab='Patio';draw();panel();break;
 case 'save':if(save(n)&&tab==='Plans')panel(true);break;
 case 'load':loadPlan(read(v));break;
 case 'draft':if(save()){storedKey=JSON.stringify(plan);if(tab==='Plans')panel(true)}break;
 case 'preset':{const d=preset(shop,n);d.title=plan.title;d.caption=plan.caption;loadPlan(d);break}
 case 'empty':loadPlan({...plan,items:[]});break;
 case 'revert':loadPlan(initial);break;
 case 'snap':snap=!snap;draw();note(snap?'Snap to grid on':'Free movement');break;
 case 'zoom':{zoom=zoom===1?1.55:1;resize();const w=$('#tfWindow');w.scrollTop=w.scrollHeight;w.scrollLeft=(w.scrollWidth-w.clientWidth)/2;btn.classList.toggle('on',zoom>1);break}
 case 'undo':case 'redo':{
   const [from,to]=k==='undo'?[undo,redo]:[redo,undo];
   if(from.length){to.push(clone(plan));plan=from.pop();if(!selected())sel=0;draw();panel(true);note('')}break
 }
 case 'try':confirm('try');break;
 case 'preview':if(save()){const cb=state.trial;finish();cb(shop,plan)}break;
 case 'publish':confirm('publish');break;
 case 'commit':publish();break;
 case 'cancel':$('#tfCheck').hidden=true;break;
 case 'discard':finish();break;
 case 'saveExit':if(save())finish();break;
 case 'exit':exit();break;
 }
}
function down(e){
 const btn=e.target.closest('[data-pf]');if(!btn||e.button!==0||busy)return;
 e.preventDefault();const id=+btn.dataset.pf;
 if(tab!=='Patio'||id!==sel){sel=id;tab='Patio';panel();draw()}
 const f=selected();if(!f||f.lock)return;
 const stage=$('#tfStage');stage.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:f.x,oy:f.y,scale:stage.getBoundingClientRect().width/444,f,dirty:false}
}
function dragMove(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {f,x,y,ox,oy,scale}=drag;
 if(!drag.dirty){if(Math.hypot(e.clientX-x,e.clientY-y)<2)return;snapshot();drag.dirty=true}
 move(f,ox+(e.clientX-x)/scale,oy+(e.clientY-y)/scale);drawLot(f)
}
function drawLot(f){
 const t=$('#tfLot [data-pf="'+f.id+'"]');
 if(t){t.outerHTML=P.node(f,true);$('#tfLot [data-pf="'+f.id+'"]').classList.add('tfSelected')}
 for(const k of ['x','y']){const input=$('#tfEdit [data-slide="'+k+'"]');if(input){input.value=f[k];input.nextElementSibling.value=f[k]}}
}
function end(e){if(drag&&e.pointerId===drag.id){drag=null;draw();panel(true)}}
function keydown(e){
 if(!editor||busy)return;
 const k=e.key.toLowerCase();
 if(k==='escape'){e.preventDefault();e.stopPropagation();if(!$('#tfCheck').hidden)$('#tfCheck').hidden=true;else exit();return}
 if(e.target.closest('input')||!$('#tfCheck').hidden)return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)){e.preventDefault();$('#tfEdit [data-tf='+(k==='y'||e.shiftKey?'redo':'undo')+']').click();return}
 const f=selected();if(!f||f.lock||tab!=='Patio')return;
 if(k==='delete'||k==='backspace'){e.preventDefault();$('#tfEdit [data-tf=remove]').click();return}
 if(k.startsWith('arrow')){
  e.preventDefault();if(!e.repeat)snapshot();const n=e.shiftKey||snap?10:1;
  move(f,f.x+n*((k==='arrowright')-(k==='arrowleft')),f.y+n*((k==='arrowdown')-(k==='arrowup')));draw();panel(true)
 }
}
function open(config){
 if(editor)return;
 state=config;shop=config.shop;initial=clone(config.layout||preset(shop));
 plan=clone(config.publish?initial:read()||initial);
 storedKey=JSON.stringify(plan);busy=false;undo=[];redo=[];tab='Front';group='Patio';sel=0;snap=false;zoom=1;
 focusBack=document.activeElement;
 editor=document.createElement('section');editor.id='tfEdit';editor.setAttribute('role','dialog');editor.setAttribute('aria-label','Storefront studio');
 editor.innerHTML=`<div class="tfHeader">${button('exit','Close','','tfTiny','X')}<b>Storefront studio</b><div>${button('undo','Undo','','tfTiny','Undo2')}${button('redo','Redo','','tfTiny','Redo2')}${button('draft','Save draft','','','BookMarked')}${button('try','Try it','',config.publish?'':'tfPrimary')}${config.publish?button('publish','Publish','','tfPrimary'):''}</div></div>
 <div class="tfScene">
 <div id="tfWindow"><div id="tfFrame"><div id="tfStage"><canvas width="444" height="760"></canvas><div id="tfFront"></div><div id="tfLot"></div></div></div></div>
 <div class="tfTools">${button('snap','Snap','','','Grid2x2')}${button('zoom','Zoom','','','Search')}</div>
 <div id="tfNotice" role="status"></div></div>
 <aside><div id="tfTabs"></div><div id="tfOptions"></div></aside><div id="tfCheck" hidden></div>`;
 document.body.append(editor);$('#qwRoot').setAttribute('inert','');
 const c=$('#tfStage canvas').getContext('2d');c.drawImage($('#qwGround'),2220,0,444,760,0,0,444,760);
 editor.onclick=click;
 let editing=null;
 editor.oninput=e=>{
  const t=e.target,{slide,hue,text}=t.dataset;
  if(!slide&&!hue&&!text)return;
  if(editing!==t){snapshot();editing=t}
  const f=selected();
  if(slide){f[slide]=+t.value;t.nextElementSibling.value=t.value}
  if(text)plan[text]=t.value;
  if(hue)(['a','b'].includes(hue)?f:plan)[hue]=t.value;
  if(slide||f&&hue)drawLot(f);else draw();
  $('#tfEdit [data-tf=undo]').disabled=false;$('#tfEdit [data-tf=redo]').disabled=true
 };
 editor.onchange=e=>{editing=null;if(e.target.dataset.slide){draw();panel(true)}};
 const stage=$('#tfStage');
 stage.onpointerdown=down;stage.onpointermove=dragMove;stage.onpointerup=end;stage.onlostpointercapture=end;
 stage.onclick=e=>{const t=e.target.closest('[data-pf]');if(e.detail===0&&t){sel=+t.dataset.pf;tab='Patio';panel();draw()}};
 document.addEventListener('keydown',keydown,true);
 ro=new ResizeObserver(resize);ro.observe($('#tfWindow'));resize();draw();panel();
 if(!config.publish)note('Private draft · Open a shop to publish.');
 else if(read()&&JSON.stringify(read())!==JSON.stringify(plan))note('Resume your draft in Plans.');
 $('#tfEdit [data-tf=exit]').focus()
}
return {draftFor(kind){if(editor)return null;shop={kind};return read()},preset,facade,globalItems,open,finish,get editing(){return !!editor}};
};
