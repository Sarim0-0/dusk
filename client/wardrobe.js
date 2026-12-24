(()=>{
'use strict';
const species={fox:'Fox',cat:'Cat',rabbit:'Rabbit',dog:'Puppy',bear:'Bear',panda:'Panda'};
const options={
  animal:species,
  pattern:{plain:'Solid',stripe:'Stripes',patch:'Patches',freckles:'Freckles',star:'Stars',heart:'Hearts',tuxedo:'Tuxedo'},
  headwear:{none:'None',bow:'Bow',flower:'Daisy',crown:'Crown',beret:'Beret',wizard:'Wizard',sprout:'Sprout',halo:'Halo'},
  accessory:{none:'None',scarf:'Scarf',bowtie:'Bow tie',bell:'Bell',bandana:'Bandana',pearls:'Pearls',star:'Star'},
  glasses:{none:'None',round:'Round',sun:'Shades',heart:'Hearts'},
  effect:{hearts:'Hearts',stars:'Stars',bloom:'Flowers',music:'Notes',none:'None'},
  snack:{cookie:'Biscuit',berry:'Berry',carrot:'Carrot',fish:'Fish',apple:'Apple'},
  manner:{cozy:'Easygoing',bold:'Playful',shy:'Homebody',curious:'Curious',sleepy:'Sleepy'},
  toy:{any:'Any toy',yarn:'Yarn',ball:'Ball',mouse:'Mouse',feather:'Feather',bone:'Bone',scratch:'Post',tunnel:'Tunnel'},
  bed:{any:'Any spot',bedroll:'Pet cushion',armchair:'Chair',bed:'Bed',sofa:'Sofa',basket:'Basket',tent:'Tent',box:'Box',tower:'Tower',pouf:'Pouf',cushion:'Pillow',stool:'Stool',rug:'Rug'},
  role:{question:1,bookmark:1,sleep:1}
};
const base={
  fox:['#ec8a4b','#fff2d8','#703743','#71b7a8','plain'],
  cat:['#e6a25e','#fff4da','#904c41','#65b49c','stripe'],
  rabbit:['#dbb6a3','#fff4e3','#a26068','#ae7385','plain'],
  dog:['#e1a36c','#fef2d2','#814044','#8cc8b9','patch'],
  bear:['#ad704d','#ffd39b','#6e392c','#be865e','plain'],
  panda:['#efe6d9','#fff9ec','#43364b','#786a9a','plain']
};
const palettes={
  natural:['Natural'],cream:['Cream','#ffdaaa','#fff7e3','#c7896e','#83bfaa'],
  midnight:['Midnight','#69618c','#d4c8e6','#292642','#ffc272'],
  latte:['Latte','#b88368','#f5ddba','#653d37','#9dc5b6'],
  blossom:['Sakura','#f1a9b5','#ffeedf','#b6517d','#97618d'],
  frost:['Frost','#c3d8ea','#fff9f2','#6376a1','#6f80c2'],
  moss:['Matcha','#96b690','#ffedca','#415f55','#eeb667'],
  sun:['Honey','#f6bb55','#fff2ce','#b65a32','#669895'],
  grape:['Lilac','#bf9cd9','#f8e3ee','#61408c','#8ee5cc'],
  rust:['Ember','#c75c4d','#ffe4bc','#5b3243','#fbbd59'],
  moon:['Moonlight','#f6f0e7','#ffffff','#937a97','#95b1ec'],
  soot:['Soot','#424052','#d6bfbd','#1c1a2f','#eeb74b']
};
const colors={fur:'Main fur',bib:'Muzzle & chest',mark:'Markings',ear:'Inner ear',eyes:'Left eye',eye2:'Right eye',accent:'Neckwear',metal:'Trim & frames',hatColor:'Headwear'};
const nums={earSize:['Ear size',75,125],tailSize:['Tail size',75,125],eyeSize:['Eye size',80,120],size:['Room size',60,145],speed:['Walking speed',50,180],range:['Roaming area',15,100],pause:['Time between activities',2,45,'s'],nap:['Nap length',8,180,'s']};
const bools={blush:'Rosy cheeks',whiskers:'Whiskers',matchEyes:'Matching eyes',roam:'Roam freely',autoPlay:'Play with toys',autoSleep:'Nap on furniture',explore:'Investigate objects',tapWalk:'Walk to floor taps',early:'Visit before hatching',bubbles:'Sleep bubbles'};
const defaults={
  name:'Pip',role:'question',animal:'fox',coat:'natural',pattern:'plain',accessory:'scarf',headwear:'none',glasses:'none',
  ear:'#f09a92',accent:'#408e88',metal:'#ffd47a',hatColor:'#d87584',blush:true,whiskers:true,matchEyes:true,earSize:100,tailSize:100,eyeSize:100,
  manner:'cozy',effect:'hearts',snack:'cookie',toy:'any',bed:'any',size:100,speed:100,range:100,pause:6,nap:26,
  roam:true,autoPlay:true,autoSleep:true,explore:true,tapWalk:true,early:true,bubbles:true
};
const lookKeys=['animal','coat','pattern','accessory','headwear','glasses','blush','whiskers','matchEyes','earSize','eyeSize','tailSize','size',...Object.keys(colors)];
const look=p=>Object.fromEntries(lookKeys.map(k=>[k,p[k]]));
function paint(p,coat){
  const [fur,bib,mark,eyes]=coat==='natural'?base[p.animal]:palettes[coat].slice(1);
  Object.assign(p,{fur,bib,mark,eyes,eye2:eyes,matchEyes:true,coat});
}
function clean(data={},nested=false){
  if(!data||typeof data!=='object')data={};
  const p={...defaults};
  for(const [k,list] of Object.entries(options))if(typeof data[k]==='string'&&Object.hasOwn(list,data[k]))p[k]=data[k];
  if(['bow','flower'].includes(data.accessory)){p.headwear=data.accessory;p.accessory='none';p.hatColor=data.accessory==='flower'?'#fff0ca':'#db657b'}
  if(!data.pattern)p.pattern=base[p.animal][4];
  paint(p,typeof data.coat==='string'&&Object.hasOwn(palettes,data.coat)?data.coat:'natural');
  if(data.coat==='custom')p.coat='custom';
  for(const k in colors)if(typeof data[k]==='string'&&/^#[\da-f]{6}$/i.test(data[k]))p[k]=data[k];
  for(const [k,[,min,max]] of Object.entries(nums))if(Number.isFinite(data[k]))p[k]=Math.round(Math.max(min,Math.min(max,data[k])));
  for(const k in bools)if(typeof data[k]==='boolean')p[k]=data[k];
  if(p.matchEyes)p.eye2=p.eyes;
  if(typeof data.name==='string')p.name=data.name.trim().slice(0,24)||'Pip';
  if(!nested)p.looks=Array.isArray(data.looks)?data.looks.slice(0,60).filter(x=>x&&typeof x.title==='string').map(x=>({title:x.title.slice(0,32),...look(clean(x,true))})):[];
  return p;
}
const tabs={body:'Coat',face:'Face',wear:'Outfit',mind:'Habits',saved:'Closet'};
const poses={idle:'Stand',sit:'Sit',walk:'Walk',run:'Run',jump:'Leap',play:'Play',love:'Happy',eat:'Eat',sleep:'Sleep'};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function edit({icon,esc,show,download,save,pet,firstTab='body'}){
  const p=clean(pet);
  let tab=firstTab,pose='idle',last=null;
  const sheet=document.querySelector('#sheet'),$=sel=>sheet.querySelector(sel);
  const ctl=(k,v,s,on=null,cls='')=>`<button class="${cls}" data-buddy="${k}" data-bval="${esc(v)}" ${on===null?'':`aria-pressed="${on}"`}>${s}</button>`;
  const section=(label,inner)=>`<section><h3>${label}</h3>${inner}</section>`;
  const tiles=k=>`<div class="petTiles">${Object.entries(options[k]).map(([v,s])=>ctl(k,v,s,v===p[k])).join('')}</div>`;
  const toggle=k=>`<label class="switch"><span>${bools[k]}</span><input type="checkbox" data-pfield="${k}" ${p[k]?'checked':''}></label>`;
  const sliders=(...keys)=>`<div class="petRanges">${keys.map(k=>`<label>${nums[k][0]}<output>${p[k]}${nums[k][3]||'%'}</output><input type="range" data-pfield="${k}" value="${p[k]}" min="${nums[k][1]}" max="${nums[k][2]}"></label>`).join('')}</div>`;
  const swatches=(...keys)=>`<div class="coatColors">${keys.map(k=>`<label><input type="color" data-pfield="${k}" value="${p[k]}">${colors[k]}</label>`).join('')}</div>`;
  const select=(k,label,items=options[k])=>`<label class="pSelect">${label}<select data-pfield="${k}">${Object.entries(items).map(([v,s])=>`<option value="${v}" ${v===p[k]?'selected':''}>${s}</option>`).join('')}</select></label>`;
  function details(){
    if(tab==='body')return section('Animal',`<div class="petAnimals petStill">${Object.entries(species).map(([v,s])=>ctl('animal',v,window.duskCritter(clean({animal:v,accessory:'none'}),'idle')+s,v===p.animal)).join('')}</div>`)+
      section('Color palette',`<div class="coatOptions">${Object.entries(palettes).map(([k,[s,a,b,c]])=>{
        if(!a)[a,b,c]=base[p.animal];
        return ctl('coat',k,`<i style="background:linear-gradient(120deg,${a} 47%,${b} 47% 73%,${c} 73%)"></i>${s}`,k===p.coat)
      }).join('')}</div>`)+section('Custom colors',swatches('fur','bib','mark','ear'))+section('Markings',tiles('pattern'))+sliders('size');
    if(tab==='face')return section('Eyes',swatches('eyes',...p.matchEyes?[]:['eye2'])+toggle('matchEyes'))+section('Features',toggle('blush')+toggle('whiskers'))+section('Proportions',sliders('eyeSize','earSize','tailSize'))+section('Glasses',tiles('glasses')+swatches('metal'));
    if(tab==='wear')return section('Headwear',tiles('headwear'))+section('Neckwear',tiles('accessory'))+section('Glasses',tiles('glasses'))+section('Colors',swatches('hatColor','accent','metal'))+section('When you pet me',tiles('effect'));
    if(tab==='mind')return section('Personality',tiles('manner')+`<p class="sub">${{cozy:'A little of everything, with breaks to sit by you.',bold:'Loves to chase toys and run across the room.',shy:'Takes shorter walks and returns to the home spot.',curious:'Investigates plants, music and the view outside.',sleepy:'Seeks out soft places and takes more naps.'}[p.manner]}</p>`)+
      section('Favorites',select('toy','Toy')+select('bed','Nap spot')+select('snack','Treat'))+section('On my own',toggle('roam')+toggle('autoPlay')+toggle('autoSleep')+toggle('explore'))+
      section('Pace',sliders('speed','range','pause','nap'))+section('In the room',toggle('tapWalk')+toggle('bubbles')+toggle('early')+'<p class="sub">Motion settings on this device and in Dusk take priority over roaming. You can still give commands.</p>');
    return section('Save this look',`<div class="lookSave"><input id="outfitName" placeholder="Look ${p.looks.length+1}" maxlength="32" aria-label="Outfit name">${ctl('store','',icon('Plus',16)+'Keep',null,'outline')}</div><p class="sub">Keep up to 60 looks. Save changes to keep your closet.</p>`)+
      (p.looks.length?`<div class="lookList petStill">${p.looks.map((x,i)=>`<div>${ctl('load',i,window.duskCritter(x,'idle')+`<span>${esc(x.title)}</span>`)}<button class="mini" aria-label="Remove ${esc(x.title)}" data-buddy="remove" data-bval="${i}">${icon('Trash2',16)}</button></div>`).join('')}</div>`:'')+
      section('Take your companion with you',`<p class="sub">Save a copy of your companion, looks and habits. Import a companion file or a full Dusk backup to preview it here.</p><div class="petTiles">${ctl('export','',icon('Download',15)+'Export')}${ctl('import','',icon('Upload',15)+'Import')}</div><input type="file" accept=".json,application/json" hidden id="pImport">`)+
      section('Start over',ctl('reset','',icon('RotateCcw',15)+'Reset appearance',null,'outline'));
  }
  function preview(){
    $('#portrait').innerHTML=window.duskCritter(p,pose);
    $('#petUndo').disabled=!last;
  }
  function refresh(reset=false){
    const panel=$('#petConfig'),top=panel.scrollTop;
    panel.innerHTML=details();
    panel.scrollTop=reset?0:top;
    sheet.querySelectorAll('[data-buddy=tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bval===tab));
    preview();
  }
  function msg(s){$('#petMessage').textContent=s}
  show('dress','Customize companion',`<div class="petStudio">
    <div class="petStage"><div id="portrait"></div>
    <div class="petID"><label>Name<input id="petName" aria-label="Companion name" maxlength="24" value="${esc(p.name)}"></label>
    ${select('pose','Preview pose',poses)}</div></div>
    <div class="petSide"><div class="petTabs">${Object.entries(tabs).map(([k,v])=>ctl('tab',k,v,k===tab)).join('')}</div><div id="petConfig"></div></div></div>
    <div class="petBottom"><button id="petUndo" data-buddy="undo" aria-label="Undo or redo last change" title="Undo or redo last change" class="mini">${icon('Undo2',18)}</button>
    ${ctl('shuffle','',icon('Shuffle',16)+'Surprise me',null,'outline')}<span id="petMessage" role="status"></span>${ctl('save','',icon('Check',16)+'Save changes',null,'primary')}</div>`);
  const root=$('.petStudio');
  const controller=new AbortController(),{signal}=controller;
  sheet.addEventListener('close',()=>{if(!sheet.open||!root.isConnected)controller.abort()},{signal});
  function snapshot(){last=structuredClone(p);msg('')}
  function readInput(t){
    const k=t.dataset.pfield;
    if(t.id==='petName'){p.name=t.value;return}
    if(!k)return;
    if(k==='pose'){pose=t.value;preview();return}
    if(t.type!=='range'&&t.type!=='color')snapshot();
    p[k]=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value;
    if(k==='eyes'||k==='matchEyes'){if(p.matchEyes)p.eye2=p.eyes}
    if(['fur','mark','bib','eyes','eye2'].includes(k)){
      p.coat='custom';sheet.querySelectorAll('[data-buddy=coat]').forEach(b=>b.setAttribute('aria-pressed','false'));
    }
    if(t.type==='range')t.parentElement.querySelector('output').textContent=p[k]+(nums[k][3]||'%');
    if(k==='matchEyes')refresh();else preview();
  }
  root.addEventListener('focusin',e=>{if(['color','range'].includes(e.target.type))snapshot()},{signal});
  root.addEventListener('input',e=>readInput(e.target),{signal});
  root.addEventListener('change',async e=>{
    if(e.target.id!=='pImport')return;
    try{
      const f=e.target.files[0];if(!f)return;
      if(f.size>32*1024*1024)throw Error();
      const src=JSON.parse(await f.text());
      if(!root.isConnected)return;
      if(!(src.format==='DuskPet1'||src.version===1)||!src.pet||!Object.hasOwn(species,src.pet.animal))throw Error();
      snapshot();Object.assign(p,clean(src.pet));$('#petName').value=p.name;refresh();msg('Preview loaded');
    }catch{msg('Choose a Dusk companion or backup.')}
  },{signal});
  sheet.addEventListener('click',e=>{
    const b=e.target.closest('[data-buddy]');if(!b||!root.isConnected)return;
    const k=b.dataset.buddy,v=b.dataset.bval;
    if(k==='tab'){tab=v;msg('');refresh(true);return}
    if(k==='save'){save(clean(p));return}
    if(k==='undo'&&last){const copy=structuredClone(p);Object.assign(p,last);last=copy;$('#petName').value=p.name;refresh();msg('');return}
    if(k==='import'){$('#pImport').click();return}
    if(k==='export'){download(new Blob([JSON.stringify({format:'DuskPet1',pet:clean(p)})],{type:'application/json'}),'Dusk-companion.json');return}
    snapshot();
    if(k==='store'){
      if(p.looks.length>=60){msg('Your closet is full.');return}
      p.looks.unshift({...look(p),title:$('#outfitName').value.trim()||'Look '+(p.looks.length+1)});msg('Added to closet');
    }else if(k==='load'){Object.assign(p,look(p.looks[+v]));msg('Look applied')}
    else if(k==='remove'){p.looks.splice(+v,1);msg('Removed from closet')}
    else if(k==='reset'){Object.assign(p,look(clean({animal:p.animal})))}
    else if(k==='shuffle'){
      for(const key of ['animal','pattern','accessory','headwear','glasses'])p[key]=pick(Object.keys(options[key]));
      paint(p,pick(Object.keys(palettes)));
      p.hatColor=pick(['#ee8794','#d689e3','#76b99a','#fcbd66','#77bfdf']);
      p.accent=pick(['#c0616a','#577ab7','#844cad','#54896a','#a07ad5']);
    }else if(k==='animal'){p.animal=v;p.pattern=base[v][4];if(p.coat==='natural')paint(p,'natural')}
    else if(k==='coat')paint(p,v);
    else if(Object.hasOwn(options,k))p[k]=v;
    refresh();
    document.querySelector('[data-buddy="'+k+'"][data-bval="'+v+'"]')?.focus({preventScroll:true});
  },{signal});
  refresh();
}
window.DuskBuddy={clean,edit,options};
})();
