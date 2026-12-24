(()=>{
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const main=$('#main'),sheet=$('#sheet'),bar=$('#bar'),audio=window.duskAudio;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(id,size=19)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${window.duskIcons[id]}</svg>`;
const press=b=>`aria-pressed="${!!b}"`;
const button=(action,title,id,extra='')=>`<button type="button" class="round ${extra}" data-do="${action}" aria-label="${esc(title)}" title="${esc(title)}">${icon(id)}</button>`;
const friendly=(d,opt)=>new Intl.DateTimeFormat('en-US',opt).format(d);
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d)};
const stamp=s=>friendly(new Date(s),{month:'short',day:'numeric',year:'numeric'});
const time=s=>friendly(new Date(s),{hour:'numeric',minute:'2-digit'});
const questions=[
  ['What took your energy today?','What was one quiet win?'],
  ['What’s still on your mind?','What can wait until tomorrow?'],
  ['What did you notice on the way home?','Which detail would you like to remember?'],
  ['When did you feel most like yourself?','What made that moment possible?'],
  ['What felt heavier than you expected?','What made it easier, even briefly?'],
  ['What made you smile today?','Who would you tell about it?']
];
const scenes={lake:'Twilight lake',nook:'Reading nook',city:'City lights'};
const weather={clear:'Still',rain:'Rain',snow:'Snow',flies:'Fireflies'};
const fonts={serif:'Serif',sans:'Sans',mono:'Typewriter'};
const tones={iris:['Lavender','#d4c1ff'],amber:['Honey','#ffd6a0'],rose:['Rose','#f3b5c7'],sage:['Mint','#b4e3d4']};
const channels={rain:['Soft rain','CloudRain'],fire:['Fireplace','Flame'],waves:['Distant waves','Waves'],wind:['Pine wind','Wind']};
const blank=(mode='free')=>({mode,text:'',first:'',second:'',mood:-1,pair:null});
const defaults=()=>({
  version:1,entries:[],draft:blank(),nights:[],letters:[],home:null,
  prefs:{name:'',scene:'lake',weather:'clear',tone:'iris',font:'serif',size:21,lines:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,dim:10,
    mode:'free',farewell:'The rest can wait.',prompts:['',''],moods:['Rough','Low','Okay','Good','Great'],
    mix:{rain:45,fire:18,waves:0,wind:0},showEgg:true,rituals:[]},
  pet:window.DuskBuddy.clean()
});
let data=defaults(),pref=data.prefs,pet=data.pet;
let page='tonight',expanded=false,editing=null,filter='all',query='',visible=8,activeId=null;
let draftTimer,flashTimer,modal='',working=false,dirty=false,saveCounter=0,due=null;
const current=()=>editing||data.draft;
const nights=()=>data.nights.length+(data.nightOffset||0);
const journalPrivacy=()=>window.duskCloud?.journal?'Private journal · sync on':'Private on this device';
const hatch=()=>nights()>=5;
const bodyText=e=>e.mode==='guided'?[e.first,e.second].filter(Boolean).join('  ·  '):e.text;
const pendingLetter=()=>data.letters.filter(x=>x.date<=day()).sort((a,b)=>a.date.localeCompare(b.date))[0];
const valid=e=>bodyText(e).trim().length>0||e.mood>=0;
const petPic=(p=pet,n=nights())=>n<5?window.duskPet(p.animal,p.coat,p.accessory,n):window.duskCritter(p,'sleep');
const quoteName=e=>e.moodName||pref.moods[e.mood];
const account=window.duskAccount=window.DuskAccount({
  icon,esc,show,close,flash,game:()=>data,look:()=>window.DuskStyle.clean(data.walkLook||{skin:'#f3b98c',hair:'#5e3338',accent:'#f5b545',coat:'#2d9092',cut:1,hat:1}),
  backup(){
    const copy=editing?{...data,entries:data.entries.map(e=>e.id===editing.id?editing:e)}:data;
    download(new Blob([JSON.stringify(copy,null,2)],{type:'application/json'}),'Dusk-recovery-'+day()+'.json')
  },
  async flush(){
    if(working||editing)return false;
    await duskVault.flush();
    return !dirty||await persist()
  }
});
const room=window.createDuskRoom({get data(){return data},get active(){return page==='room'},get busy(){return working},main,icon,esc,show,close,download,openPage,soundscape,ask,flash,changed:()=>draftChanged(),petPic,quickPage,dress});
const market=window.createMarket({get data(){return data},get active(){return page==='market'},get busy(){return working},main,icon,esc,show,close,room,download,openPage,soundscape,flash,saveMarketNow:()=>{dirty=true;return persist()},changed:()=>draftChanged()});
function flash(msg,long=false){
  const node=$('#notice');
  node.textContent=msg;node.classList.add('visible');
  clearTimeout(flashTimer);flashTimer=setTimeout(()=>node.classList.remove('visible'),long?7200:2600);
}
function report(error){
  const message=error?.message?.startsWith('Another tab')?error.message:'Couldn’t save here. Check browser storage and copy your writing before reloading.';
  flash(message,true);
  if(sheet.open){
    let warn=$('#dialogError');
    if(!warn){warn=document.createElement('p');warn.id='dialogError';warn.className='error';warn.role='alert';sheet.prepend(warn)}
    warn.textContent=message;
  }
  if($('#localState')) $('#localState').textContent='Not saved';
}
async function persist(value=data){
  clearTimeout(draftTimer);
  const serial=++saveCounter;
  try{
    await duskVault.save(value);
    if(serial===saveCounter){
      dirty=false;
      if($('#localState'))$('#localState').textContent=editing?'Editing a private entry':valid(value.draft)?'Draft saved':journalPrivacy();
    }
    return true;
  }catch(err){dirty=true;report(err);return false}
}
function draftChanged(isWriting=false){
  if(isWriting&&editing)return;
  dirty=true; saveCounter++; clearTimeout(draftTimer);
  const d=$('#localState');if(d&&isWriting)d.textContent='Saving…';
  draftTimer=setTimeout(()=>persist(),320);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty&&!working)persist()});
window.addEventListener('beforeunload',e=>{if(dirty||editing||working){e.preventDefault();e.returnValue=''}});
function stripUnused(e){
  if(e.mode==='guided')e.text='';
  else{e.first='';e.second='';e.pair=null}
  return e;
}
function assign(state){
  data=state;pref=state.prefs;pet=state.pet=window.DuskBuddy.clean(state.pet);
  stripUnused(data.draft);data.entries.forEach(stripUnused);
}
function theme(){
  const root=document.documentElement.style;
  root.setProperty('--accent',tones[pref.tone][1]);
  root.setProperty('--writing',pref.size+'px');
  root.setProperty('--shade',pref.dim/100);
  document.body.dataset.font=pref.font;
  document.body.classList.toggle('lined',pref.lines);
  document.body.classList.toggle('motion',pref.motion);
  $('#picture').dataset.scene=pref.scene;
  const layer=$('#weather'),key=pref.weather+(pref.motion?'on':'off');
  if(layer.dataset.key!==key){
    layer.dataset.key=key;layer.className=pref.weather;
    const total={clear:0,rain:115,snow:70,flies:34}[pref.weather];
    layer.innerHTML=Array.from({length:total},()=>`<i style="left:${Math.random()*104-2}%;top:${Math.random()*100}%;--t:${Math.random()};--x:${Math.random()*50-25}px"></i>`).join('');
  }
}
function header(){
  const mark=`<svg width="37" height="37" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M24.2 3.2A17.2 17.2 0 1 0 36 28.4 17.3 17.3 0 0 1 24.2 3.2Z"/><circle cx="31" cy="11" r="2.15"/><circle cx="25" cy="18" r="1.1"/></svg>`;
  bar.innerHTML=`<button class="brand" data-do="tonight" aria-label="Dusk home">${mark}Dusk</button>
  <nav aria-label="Main">${[['market','Coffee','Market'],['room','House','Room'],['tonight','Moon','Tonight'],['journal','BookOpen','Journal'],['companion','PawPrint','Companion']].map(([key,sym,label])=>`<button data-do="${key}" ${page===key||key==='tonight'&&page==='saved'?'aria-current="page"':''}>${icon(sym,18)}${label}</button>`).join('')}</nav>
  <div class="header-tools">${page==='room'?room.editButton():page==='market'?market.headerBtn():`<button class="pill glass" data-do="customize" aria-label="Customize">${icon('SlidersHorizontal',17)}<span>Customize</span></button>`}
  ${button('settings','Settings','Settings','cog')}</div>`;
}
function face(i,size=33){
  const fills=['#b3a1e9','#95c4f3','#95d1c7','#f5cf87','#ffab95'];
  const eyes=['M10 14l3 2m-3 2 3-2m10-2-3 2m3 2-3-2','M11.5 14.5v2m10-2v2','M11.5 14v2m10-2v2','M11.5 14v2m10-2v2','M9.5 15.5q2-4 4 0m6 0q2-4 4 0'];
  const mouths=['M12.5 24q4-5 8 0','M13 23q3.5-3.5 7 0','M13.5 22h6','M12 20q4.5 6 9 0','M11.5 20q5 1 10 0c-1 7-9 7-10 0Z'];
  return `<svg width="${size}" height="${size}" viewBox="0 0 33 33" aria-hidden="true"><circle fill="${fills[i]}" cx="16.5" cy="16.5" r="15.7"/><path d="${eyes[i]}" stroke="#342940" stroke-width="2.1" stroke-linecap="round" fill="none"/><path d="${mouths[i]}" fill="${i===4?'#342940':'none'}" stroke="#342940" stroke-width="1.75" stroke-linecap="round"/></svg>`
}
function moods(e){
  return `<div class="faces" role="group" aria-label="Mood">${pref.moods.map((name,i)=>`<button data-do="mood" data-val="${i}" aria-label="${esc(name)}" ${press(e.mood===i)}><span>${face(i)}</span><span class="hint">${esc(name)}</span></button>`).join('')}</div>`
}
function quickPage(){
  const e=data.draft;
  const guided=e.mode==='guided';
  if(guided&&!e.pair)e.pair=pref.prompts.every(Boolean)?[...pref.prompts]:[...questions[data.entries.length%questions.length]];
  const prompt=guided?e.pair[0]:'What’s on your mind tonight?';
  const key=guided?'first':'text';
  return `<article class="mobilePaper panel">
    <div class="toolbar"><h2>Tonight</h2><button data-do="tonight" class="rGentle" aria-label="Open full journal editor">${icon('Maximize2',16)}Full page</button></div>
    <div class="writing"><textarea aria-label="Tonight’s journal entry" data-field="${key}" maxlength="${guided?30000:60000}" rows="3" placeholder="${esc(prompt)}">${esc(e[key])}</textarea></div>
    <div class="paperfoot">${moods(e)}<button class="primary" data-do="save">Save entry</button></div>
    <div class="local">${icon('LockKeyhole',14)}<span id="localState">${valid(e)?'Draft saved':journalPrivacy()}</span></div>
  </article>`
}
function meter(){
  return `<span class="meter" aria-label="${nights()} of 5 nights">${Array.from({length:5},(_,i)=>`<i class="${nights()>i?'warm':''}"></i>`).join('')}</span>`
}
function sidekick(){
  return `<button class="sidekick" data-do="companion"><span class="pet-mini">${petPic()}</span><span class="little-info"><strong>${hatch()?esc(pet.name):'Companion egg'}</strong>
  ${hatch()?`<small>Resting beside you</small>`:`<span class="line">${meter()} <small>${nights()}/5 nights</small></span>`}</span></button>`
}
function audioButton(){
  return `<button id="mixer" class="pill glass ${audio.playing?'on':''}" data-do="audio">${icon('AudioLines',21)}<span>${audio.playing?'Playing':'Soundscape'}</span>${icon('ChevronDown',15)}</button>`
}
function render(){
  if(page!=='room')room.leave();
  if(page!=='market')market.leave();
  document.body.classList.toggle('in-room',page==='room');
  theme();header();
  document.body.classList.toggle('focused',expanded);
  main.className=page;
  if(page==='market')market.render();
  else if(page==='journal')journal();
  else if(page==='room')room.render();
  else if(page==='companion')companion();
  else if(page==='saved')closure();
  else tonight();
}
function openPage(next){
  if(working)return;
  if(editing && next!=='tonight'){
    show('leave','Discard changes?',`<p>Your original entry will stay in your journal.</p><div class="actions"><button class="outline" data-do="close">Keep editing</button><button class="danger" data-do="dropEdit" data-val="${next}">Discard edits</button></div>`);return;
  }
  page=next;expanded=false;query='';filter='all';visible=8;
  render();window.scrollTo(0,0);
}
function tonight(){
  const e=current(),guided=e.mode==='guided';
  const who=pref.name?', '+esc(pref.name):'';
  const letter=pendingLetter();
  const panels=`<div class="toolbar"><div class="segment" role="group" aria-label="Writing mode">
    <button data-do="mode" data-val="free" ${press(!guided)}>${icon('PenLine',16)}Free write</button>
    <button data-do="mode" data-val="guided" ${press(guided)}>${icon('Leaf',17)}Guided</button></div>
    <div class="tools">${button('type','Writing style','Type') }${button('focus',expanded?'Exit focus mode':'Focus mode',expanded?'Minimize2':'Maximize2')}</div></div>`;
  const hints=e.pair||(pref.prompts.every(Boolean)?pref.prompts:questions[data.entries.length%questions.length]);
  main.innerHTML=`<section class="writeWrap">
    <div class="welcome"><p class="date">${friendly(new Date(editing?e.created:Date.now()),{weekday:'long',month:'long',day:'numeric'})}</p>
    <h1>${editing?'Edit entry':`Good evening${who}.`}</h1>
    ${!editing&&letter?`<button class="letter-alert pill glass" data-do="letter">${icon('Mail',17)}A note from your past self</button>`:''}</div>
    <article class="paper panel">${panels}
      <div class="writing ${guided?'guided':''}">
      ${guided?`<button class="shuffle round" title="Change prompts" aria-label="Change prompts" data-do="shuffle">${icon('Shuffle',16)}</button>${['first','second'].map((key,i)=>`<label><span>${esc(hints[i])}</span><textarea data-field="${key}" rows="2" placeholder="Your thoughts…" maxlength="30000">${esc(e[key])}</textarea></label>`).join('')}`:
      `<textarea data-field="text" aria-label="Journal entry" rows="6" maxlength="60000" placeholder="What’s on your mind tonight?">${esc(e.text)}</textarea>`}
      </div>
      <div class="paperfoot">${moods(e)}
       <button class="primary" data-do="save">${icon(editing?'Check':'Feather',18)}${editing?'Save changes':'Save entry'}</button>
      </div>
    </article>
    <div class="under">${editing?`<button class="pill glass" data-do="cancelEdit">Cancel edits</button>`:pref.showEgg?sidekick():''}${audioButton()}</div>
    <div class="local">${icon('LockKeyhole',14)}<span id="localState">${editing?'Editing a private entry':valid(e)?'Draft saved':journalPrivacy()}</span></div>
    </section>`;
  if(guided&&!e.pair)e.pair=[...hints];
}
function changeMode(value){
  const e=current();
  if(value===e.mode)return;
  if(value==='guided'){
    e.first=e.text;e.text='';e.second='';e.pair=null;
  }else{
    e.text=[e.first,e.second].filter(Boolean).join('\n\n');
    e.first='';e.second='';e.pair=null;
  }
  e.mode=value;draftChanged(true);tonight();
}
async function saveEntry(){
  if(working)return;
  const e=current();
  if(!valid(e)){
    flash('Write a few words or choose a mood to save.');
    $('.writing textarea').focus();return;
  }
  working=true;
  main.inert=true;
  const old=editing&&data.entries.find(x=>x.id===e.id);
  const entry={...e,moodName:e.mood<0?null:old&&old.mood===e.mood?old.moodName:pref.moods[e.mood],id:e.id||crypto.randomUUID(),created:e.created||Date.now(),updated:Date.now(),favorite:!!e.favorite};
  const now=day(),isNew=!data.nights.includes(now);
  const next=editing?{...data,entries:data.entries.map(x=>x.id===e.id?entry:x)}:{...data,entries:[entry,...data.entries],draft:blank(pref.mode),nights:isNew?[...data.nights,now]:data.nights};
  const good=await persist(next);
  main.inert=false;working=false;
  if(!good)return;
  const wasEditing=!!editing;
  assign(next);editing=null;expanded=false;
  if(wasEditing){openPage('journal');flash('Changes saved.');return}
  due=isNew&&nights()===5?'hatched':isNew?'warmed':'same';
  openPage('saved');
}
function closure(){
  const question=pet.role==='question',memory=pet.role==='bookmark'&&data.entries.find(e=>e.favorite);
  main.innerHTML=`<section class="panel final">
   <div class="bigpet">${petPic()}</div>
   <p class="date">${icon('Check',15)} Entry saved</p>
   <h1>${due==='hatched'?`Meet ${esc(pet.name)}.`:esc(pref.farewell)||'Good night.'}</h1>
   ${!hatch()?`<div class="progressText">${meter()} <span>${nights()} of 5 nights</span></div><p>${due==='same'?'Your egg is already warm for tonight.':'You warmed your egg tonight.'}</p>`:due==='hatched'?'<p>Your companion has hatched.</p>':''}
   ${memory?`<button class="memory" data-do="read" data-val="${memory.id}">A saved moment<q>${esc(bodyText(memory).slice(0,115)||quoteName(memory))}</q></button>`:''}
   ${due!=='same'?`<button class="rGrow" data-do="seeGarden">${icon('Flower2',16)}${room.reward(nights())?'New keepsake · '+esc(room.reward(nights())):'Your night garden grew'}${icon('ChevronRight',15)}</button>`:''}
   <div class="finishActions">
   ${due==='hatched'?'<button class="outline" data-do="companion">Visit companion</button>':question?`<button class="outline" data-do="ask">${icon('Mail',17)}Ask me later</button>`:''}
   <button class="primary" data-do="rest">${icon('Moon',17)}Close tonight</button></div>
   <button class="link" data-do="tonight">Write another entry</button>
  </section>`
}
function rest(){
  audio.stop();page='rest';bar.innerHTML='';main.className='rest';window.scrollTo(0,0);
  main.innerHTML=`<section><p class="date">${icon('Moon',24)}</p><h1>Good night${pref.name?', '+esc(pref.name):''}.</h1><button class="pill glass" data-do="tonight">Return to Dusk</button></section>`;
}

function journal(){
  main.innerHTML=`<section class="library"><div class="pageTitle"><h1>Journal</h1><button class="primary" data-do="tonight">${icon('PenLine',17)}Write</button></div>
    <article class="panel libraryBody">
      <label class="search">${icon('Search',18)}<input id="query" type="search" aria-label="Search journal" placeholder="Search entries or moods" value="${esc(query)}"></label>
      <div class="filters">${[['all','All entries'],['favorites','Saved'],['letters','Notes to self']].map(([k,n])=>`<button data-do="filter" data-val="${k}" ${press(filter===k)}>${n}</button>`).join('')}</div>
      <div id="results"></div>
    </article>
  </section>`;
  results();
}
function results(){
  const term=query.trim().toLowerCase(),host=$('#results');
  if(filter==='letters'){
    const letters=[...data.letters].sort((a,b)=>a.date.localeCompare(b.date)).filter(l=>l.text.toLowerCase().includes(term));
    host.innerHTML=`<div class="listTop"><span>Questions for a future night</span><button class="outline" data-do="ask">${icon('Plus',16)}Note</button></div>`+
    (letters.map(l=>`<div class="record"><button class="peek" data-do="letter" data-val="${l.id}">${icon('Mail',24)}<span><small>${l.date<=day()?'Ready to open':'Opens '+stamp(l.date+'T12:00:00')}</small><strong>${esc(l.text)}</strong></span></button></div>`).join('')||empty('Mail','No notes here yet.',term?'Try a different search.':'Send yourself a question for another night.'));return;
  }
  const rows=data.entries.filter(e=>(filter==='all'||e.favorite)&&[bodyText(e),quoteName(e),...(e.pair||[]),stamp(e.created)].join(' ').toLowerCase().includes(term));
  host.innerHTML=rows.slice(0,visible).map(e=>`<div class="record">
    <button class="peek" data-do="read" data-val="${e.id}">
    <span class="mark">${e.mood===-1?icon('PenLine',22):face(e.mood,30)}</span>
    <span><small>${stamp(e.created)} &nbsp; ${time(e.created)}${e.mood>=0?' &nbsp; '+esc(quoteName(e)):''}</small><strong>${esc(bodyText(e).slice(0,220)||'Mood check-in')}</strong></span></button>
    <button class="round favorite" data-do="favorite" data-val="${e.id}" ${press(e.favorite)} aria-label="${e.favorite?'Remove bookmark':'Bookmark entry'}">${icon('Bookmark',19)}</button></div>`).join('')||
    empty(filter==='favorites'?'Bookmark':'BookOpen',term?'No matching entries':filter==='all'?'Your first page is waiting.':'No bookmarks yet.',term?'Try another word or mood.':filter==='all'?'Save a few words or a mood on the Tonight page.':'Bookmark a moment to find it here.');
  if(rows.length>visible)host.innerHTML+='<button class="outline more" data-do="more">Show more</button>';
}
function empty(symbol,heading,copy){
  return `<div class="empty">${icon(symbol,32)}<h2>${heading}</h2><p>${copy}</p></div>`;
}
function readEntry(id){
  const e=data.entries.find(x=>x.id===id);if(!e)return;activeId=id;
  show('entry',stamp(e.created),`<div class="listTop"><span class="inline">${time(e.created)} ${e.mood>=0?face(e.mood,25)+esc(quoteName(e)):''}</span><button class="round favorite" data-do="favorite" data-val="${e.id}" ${press(e.favorite)} aria-label="Bookmark entry">${icon('Bookmark')}</button></div>
  <div class="prose">${e.mode==='guided'?['first','second'].map((k,i)=>e[k]?`<small>${esc(e.pair[i])}</small><p>${esc(e[k])}</p>`:'').join(''):`<p>${esc(e.text)}</p>`}</div>
  <div class="actions">${button('trash','Delete entry','Trash2','delete')}<button class="outline" data-do="edit">${icon('Pencil',16)}Edit entry</button></div>`);
}
function show(kind,title,content){
  modal=kind;sheet.dataset.modal=kind;
  sheet.innerHTML=`<div class="sheetHead"><h2 id="sheetTitle">${esc(title)}</h2>${button('close','Close','X')}</div>${content}`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function close(){
  if(sheet.open)sheet.close();
  modal='';activeId=null;
}
function dismiss(){
  if(working)return;
  if(modal==='ask'&&$('#question').value.trim()&&!confirm('Discard this unsaved note?'))return;
  close();
}
function optionSet(options,value,action,extra=''){
  return `<div class="options ${extra}">${Object.entries(options).map(([k,name])=>`<button data-do="${action}" data-val="${k}" ${press(value===k)}>${name}</button>`).join('')}</div>`;
}
function companion(){
  main.innerHTML=`<section class="companionWrap">
  <article class="panel petPage">
  <div class="buddyPortrait" data-scene="${pref.scene}"><button data-do="greet" aria-label="Pet ${esc(pet.name)}">${window.duskCritter(pet,'idle')}</button></div>
  <h1>${esc(pet.name)}</h1>
  <div class="pLabel">${window.DuskBuddy.options.manner[pet.manner]} · ${window.DuskBuddy.options.animal[pet.animal]}</div>
  ${!hatch()?`<div class="progressText">${meter()}${nights()} of 5 nights</div>
    <p>${pet.early?esc(pet.name)+' visits your room early. ':''}Check in on five different nights to hatch the journal egg.</p>`:
    `<p>${esc(pet.name)} has shared ${nights()} nights with you.</p>`}
  <div class="petProfileActions">
  <button class="primary" data-do="dress">${icon('Palette',17)}Customize</button>
  <button class="outline" data-do="room">${icon('House',17)}Visit room</button>
  </div>
  <div class="block"><h3>After I write</h3>
  ${optionSet({question:'Ask me later',bookmark:'Saved moment',sleep:'Quiet company'},pet.role,'job')}
  <p class="sub" id="roleText">${{question:'Leave a question for yourself to open on a future visit.',bookmark:'See your most recent bookmarked entry at the end of a session.',sleep:'End with a quiet good night and no extra prompts.'}[pet.role]}</p></div>
  <div class="actions"><button class="outline" data-do="ask">${icon('Mail',16)}Note to self</button>
  <button class="outline" data-do="art">${icon('Download',16)}Save portrait</button></div>
  </article></section>`
}
function dress(firstTab='body'){
  window.DuskBuddy.edit({icon,esc,show,download,pet,firstTab,save:p=>commit({...data,pet:p},()=>{
    close();render();flash('Companion saved.');
  })});
}
function download(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function portrait(){
  const raw=window.duskCritter(pet,'idle').replace('<svg ','<svg width="720" height="580" ');
  const svg=raw.includes('xmlns=')?raw:raw.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
  const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try{
    img.src=url;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;
    const c=canvas.getContext('2d'),g=c.createRadialGradient(540,480,15,540,540,750);
    g.addColorStop(0,'#544572');g.addColorStop(1,'#13152e');c.fillStyle=g;c.fillRect(0,0,1080,1080);
    c.fillStyle='#fbdbaa';for(let j=0;j<94;j++){c.beginPath();c.arc(25+(j*227%1030),30+(j*j*23%1020),1+j%3,0,2*Math.PI);c.fill()}
    c.drawImage(img,126,155,828,667);c.fillStyle='#fff0d0';c.textAlign='center';c.font='66px Georgia';c.fillText('Dusk',540,925);
    canvas.toBlob(blob=>blob&&download(blob,'Dusk-portrait.png'),'image/png');
  }catch{flash('This browser could not export the portrait.')}finally{URL.revokeObjectURL(url)}
}
function ask(){
  show('ask','Ask me later',`<p>A question for your next visit on or after the day you choose.</p>
    <label class="field">Note to myself<textarea id="question" rows="4" maxlength="450" placeholder="How did the gig go?"></textarea></label>
    <label class="field">Open on<input type="date" id="when" min="${plus(1)}" max="9999-12-31" value="${plus(1)}"></label>
    <div class="actions"><button class="primary" data-do="createNote">${icon('Mail',17)}Keep this note</button></div>`);
}
function showLetter(id){
  const l=id?data.letters.find(x=>x.id===id):pendingLetter();if(!l)return;activeId=l.id;
  show('letter','A note to yourself',`<p>${stamp(l.date+'T12:00:00')}</p><div class="prose"><p>${esc(l.text)}</p></div>
   <div class="actions"><button class="outline" data-do="forget">Remove note</button><button class="primary" data-do="answer">${icon('PenLine',16)}Answer</button></div>`)
}
function slider(id,title,value,min,max,unit,symbol=''){
  return `<label class="slider"><span>${symbol?icon(symbol,17):''}${title}<output for="${id}">${value}${unit}</output></span>
    <input id="${id}" data-unit="${unit}" type="range" min="${min}" max="${max}" value="${value}"></label>`;
}
function switcher(k,title,sub=''){
  return `<label class="switch"><span>${title}${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" data-toggle="${k}" ${pref[k]?'checked':''}></label>`;
}
function textStyle(){
  show('type','Writing style',`<div class="sample">A quiet moment, just for me.</div>
    <h3>Typeface</h3>${optionSet(fonts,pref.font,'font') }
    ${slider('size','Text size',pref.size,16,30,' px') }
    ${switcher('lines','Ruled paper')}
    <div class="actions"><button class="primary" data-do="close">Done</button></div>`)
}
function customize(){
  show('customize','Customize',`<h3>Scenery</h3>
    <div class="scenes">${Object.entries(scenes).map(([v,n])=>`<button data-do="scene" data-val="${v}" ${press(pref.scene===v)}><span data-scene="${v}"></span>${n}</button>`).join('')}</div>
    <h3>Weather</h3>${optionSet(weather,pref.weather,'weather')}
    <h3>Accent</h3><div class="swatches">${Object.entries(tones).map(([k,[n,c]])=>`<button data-do="tone" aria-label="${n}" data-val="${k}" ${press(k===pref.tone)} style="--chip:${c}">${icon('Check',16)}</button>`).join('')}</div>
    ${slider('dim','Dim scenery',pref.dim,0,90,'%','Moon')}
    ${switcher('motion','Motion')}
    <div class="actions"><button class="outline" data-do="rituals">${icon('Bookmark',16)}My rituals</button><button class="primary" data-do="close">Done</button></div>`)
}
function soundscape(){
  show('audio','Soundscape',`<p>Mix a few quiet sounds for tonight.</p>
   ${Object.entries(channels).map(([id,[label,symbol]])=>slider(id,label,pref.mix[id],0,100,'%',symbol)).join('')}
   <div class="actions"><button class="outline" data-do="rituals">My rituals</button>
   <button class="primary" id="play" data-do="play">${soundLabel()}</button></div>`)
}
const soundLabel=()=>audio.playing?icon('Pause',16)+'Pause mix':icon('Play',16)+'Play mix';
const ritualKeys=['scene','weather','tone','font','size','lines','dim','mode','mix','farewell','motion','prompts'];
const capture=()=>Object.fromEntries(ritualKeys.map(k=>[k,structuredClone(pref[k])]));
function rituals(){
  show('rituals','My rituals',`<p>Save your current scenery, sound mix, writing style, prompts, starting mode and sign-off together. Sound stays off until you play it.</p>
  <div class="pair"><input id="ritualName" aria-label="Name your ritual" maxlength="28" placeholder="e.g. Rainy Sunday"><button class="primary" data-do="newRitual">Save</button></div>
  ${pref.rituals.map((r,i)=>`<div class="record"><button class="peek" data-do="restore" data-val="${i}"><i class="miniScene" data-scene="${r.look.scene}"></i><span><strong>${esc(r.name)}</strong><small>${scenes[r.look.scene]} · ${weather[r.look.weather]}</small></span></button>${button('discardRitual','Remove '+r.name,'Trash2','delete ritual-'+i)}</div>`).join('')}
  <div class="actions"><button class="outline" data-do="customize">Customize</button><button class="outline" data-do="audio">Mix sounds</button></div>`)
}
function settings(){
  show('settings','Settings',`${account.online?'<button class="daSetting" data-do="account">'+icon('BadgeCheck',21)+'Account &amp; public profile'+icon('ChevronRight',16)+'</button>':''}
  <label class="field">Private journal name<input id="userName" maxlength="24" placeholder="Optional" value="${esc(pref.name)}"></label>
  <label class="field">Closing words<input id="farewell" maxlength="80" placeholder="Good night." value="${esc(pref.farewell)}"></label>
  <h3>New entries</h3>${optionSet({free:'Free write',guided:'Guided'},pref.mode,'defaultMode')}
  ${switcher('showEgg','Companion on Tonight')}
  <h3>Starting screen</h3>${optionSet({market:'Market',room:'Room',tonight:'Tonight'},pref.start,'startPage')}<p class="sub">An unfinished draft always opens in Tonight.</p>${switcher('shopChimes','Shop chimes')}
  <div class="settingsList">${[['editMoods','Smile','Mood names'],['editPrompts','Leaf','My prompts'],['type','Type','Writing style'],['rituals','Bookmark','My rituals'],['storage','ShieldCheck','Privacy & backup']].map(([act,sym,label])=>`<button data-do="${act}">${icon(sym,18)}${label}${icon('ChevronRight',16)}</button>`).join('')}</div>
  <div class="actions"><button class="primary" data-do="close">Done</button></div>`)
}
function storage(){
  show('storage','Privacy & backup',`<p>Anyone who can open Dusk in this browser profile can read your local data. Clearing site data removes it.</p>
    <p>${!account.session||account.session.guest?'Your local game and journal are stored in this browser.':'Games sync to your account. '+(window.duskCloud.journal?'Your journal and private room notes sync too.':'Writing and private room notes stay here.')+' Change this in Account → Cloud saves. The server operator holds the cloud encryption key.'}</p>
    <h3>Take a copy</h3><p>A full backup includes the market, room, companion, journal and drafts. Save the readable JSON file somewhere private.</p>
    <div class="actions"><button class="outline" data-do="import">${icon('Upload',16)}Import entries</button><button class="primary" data-do="export">${icon('Download',16)}Back up</button></div>
    <input hidden type="file" id="readfile" accept="application/json,.json">
    <p class="sub">Import merges entries and future notes. To recover private rooms, use My rooms and import this backup there. Your existing rooms and settings stay in place.</p>
    <h3>Move your market</h3><p class="sub">Market copies include your shop designs, clothing drafts, guestbook and gift notes. Shared counter listings and balances stay with the server.</p><div class="actions"><button data-do="readMarket" class="outline">Restore market</button><button data-do="saveMarket" class="outline">Save market only</button></div>
    <input hidden type="file" id="marketBackup" accept="application/json,.json">`)
}

async function commit(next,after){
  if(working)return;
  working=true;
  let ok;
  try{ok=await persist(next)}finally{working=false}
  if(ok){assign(next);after()}
}
const updateSetting=()=>{theme();draftChanged()};
function selectButtons(action,value){
  $$('[data-do="'+action+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val===value));
}
function problem(msg){
  let error=$('#dialogError');
  if(!error){error=document.createElement('p');error.id='dialogError';error.className='error';error.role='alert';sheet.querySelector('.actions')?.before(error)}
  error.textContent=msg;
}
function customizeText(moods){
  show(moods?'editMoods':'editPrompts',moods?'Mood names':'My prompts',
  `<p>${moods?'New entries will use these labels. Older entries keep their original mood names.':'Choose two questions to start each new guided entry. Leave both blank for rotating prompts.'}</p>
  ${(moods?pref.moods:pref.prompts).map((v,i)=>`<label class="field pair">${moods?face(i,29):'Q'+(i+1)}<input aria-label="${moods?'Mood':'Question'} ${i+1}" data-text="${i}" value="${esc(v)}" maxlength="${moods?24:110}" placeholder="${moods?'Name':questions[0][i]}"></label>`).join('')}
  <div class="actions"><button class="outline" data-do="resetText">Reset</button><button class="primary" data-do="saveText">Save</button></div>`)
}
function clothingDraft(source){
 if(!source)return;
 const {name,tag,color,designs,slots}=source;
 const valid=(s,n)=>typeof s==='string'&&s.length<=n;
 if(!valid(name,22)||!name.trim()||!valid(tag,60)||typeof color!=='string'||!/^#[a-f0-9]{6}$/i.test(color)||
  !Array.isArray(designs)||!Array.isArray(slots)||slots.length!==3)throw Error();
 const ids=new Set();
 const pieces=designs.map(i=>{
   const design=window.DuskStyle.garment(i.design);
   if(!design||!valid(i.name,28)||!i.name.trim()||!Number.isInteger(i.price)||i.price<1||i.price>5||
    typeof i.sku!=='string'||!/^[a-f0-9-]{36}$/.test(i.sku)||ids.has(i.sku))throw Error();
   ids.add(i.sku);
   return {name:i.name,design,price:i.price,sku:i.sku}
 });
 if(slots.some(id=>id!==null&&!ids.delete(id)))throw Error();
 return {name,tag,color,designs:pieces,slots}
}
async function restoreMarket(file){
  if(!file)return;
  try{
    if(file.size>32*1024*1024)throw Error();
    const source=JSON.parse(await file.text());
    if(source.version!==1||!source.market)throw Error();
    const copy=market.readMarket(source.market);
    const clothes=clothingDraft(source.boutique);
    if(modal!=='storage'||working)return;
    if(!confirm('Replace your current market with '+copy.shops[0].name+' and its other shops? This copy has '+copy.book.length+' completed creations.'+(clothes?' It will replace your clothing drafts with '+clothes.designs.length+' saved designs.':'')+' Your journal, room, companion and server balance stay the same.'))return;
    await commit({...data,market:copy,...(clothes?{boutique:{...clothes,solo:false,bought:data.boutique?.bought||[]}}:{})},()=>{market.reset();close();openPage('market');flash('Your market has been restored.')});
  }catch{problem('Choose a valid Dusk market or full backup smaller than 32 MB.')}
}
async function importEntries(file){
  if(!file)return;
  try{
    if(file.size>32*1024*1024)throw Error();
    const source=JSON.parse(await file.text());
    if(source.version!==1||!Array.isArray(source.entries)||!Array.isArray(source.letters)||!Array.isArray(source.nights))throw Error();
    const ids=new Set([...data.entries,...data.letters].map(r=>r.id));
    function fresh(r){
      if(!r||typeof r.id!=='string'||!/^[\da-f-]{36}$/i.test(r.id))throw Error();
      if(ids.has(r.id))return false;
      ids.add(r.id);return true;
    }
    const okDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&day(new Date(s+'T12:00:00'))===s;
    const text=(v,n)=>{if(typeof v!=='string'||v.length>n)throw Error();return v};
    const entries=source.entries.filter(fresh).map(e=>{
      if(!Number.isInteger(e.created)||isNaN(new Date(e.created))||!['free','guided'].includes(e.mode)||!Number.isInteger(e.mood)||e.mood< -1||e.mood>4)throw Error();
      const pair=e.mode==='free'?null:[text(e.pair[0],150),text(e.pair[1],150)];
      return stripUnused({id:e.id,mode:e.mode,created:e.created,updated:e.created,text:text(e.text,60000),first:text(e.first,60000),second:text(e.second,60000),pair,mood:e.mood,moodName:e.mood===-1?null:text(e.moodName,24),favorite:!!e.favorite})
    });
    const letters=source.letters.filter(fresh).map(l=>{
      if(!okDay(l.date))throw Error();
      return {id:l.id,date:l.date,text:text(l.text,450)}
    });
    const nights=[...new Set([...data.nights,...source.nights.filter(okDay)])];
    if(!entries.length&&!letters.length&&nights.length===data.nights.length){problem('There’s nothing new to import.');return}
    if(!confirm(`Add ${entries.length} entries and ${letters.length} notes to this journal?`))return;
    await commit({...data,entries:[...data.entries,...entries].sort((a,b)=>b.created-a.created),letters:[...data.letters,...letters],nights},()=>{close();render();flash('Journal merged.')});
  }catch{problem('Couldn’t read that file. Choose a Dusk backup smaller than 32 MB.')}
}
async function act(action,v,b){
  if(working)return;
  switch(action){
    case 'tonight':case 'journal':case 'companion':case 'room':case 'market':return openPage(action);
    case 'startPage':pref.start=v;selectButtons(action,v);draftChanged();return;
    case 'seeGarden':openPage('room');room.garden();return;
    case 'mode':return changeMode(v);
    case 'focus':expanded=!expanded;render();$('.writing textarea').focus({preventScroll:true});return;
    case 'shuffle':{
      const e=current();
      if((e.first.trim()||e.second.trim())&&!confirm('Change the questions and keep both answers?'))return;
      const deck=pref.prompts.every(Boolean)?[...questions,pref.prompts]:questions;
      e.pair=[...deck[(deck.findIndex(x=>x[0]===e.pair[0])+1)%deck.length]];
      draftChanged(true);tonight();return;
    }
    case 'mood':{
      const d=current();d.mood=d.mood===+v?-1:+v;
      selectButtons('mood',String(d.mood));draftChanged(true);return;
    }
    case 'save':return saveEntry();
    case 'rest':return rest();
    case 'read':return readEntry(v);
    case 'favorite':return commit({...data,entries:data.entries.map(e=>e.id===v?{...e,favorite:!e.favorite}:e)},()=>{
      if(page==='journal')results();else if(page==='saved')closure();
      if(modal==='entry')readEntry(v);
    });
    case 'filter':filter=v;visible=8;selectButtons('filter',v);return results();
    case 'more':visible+=8;return results();
    case 'edit':editing=structuredClone(data.entries.find(e=>e.id===activeId));close();return openPage('tonight');
    case 'cancelEdit':return openPage('journal');
    case 'dropEdit':editing=null;close();return openPage(v);
    case 'trash':show('trash','Delete this entry?',`<p>This removes it from your journal${window.duskCloud?.journal?' across synced devices':''}. Companion progress stays.</p><div class="actions"><button class="outline" data-do="read" data-val="${activeId}">Cancel</button><button class="danger" data-do="confirmTrash">Delete</button></div>`);return;
    case 'confirmTrash':return commit({...data,entries:data.entries.filter(e=>e.id!==activeId)},()=>{close();render();flash('Entry deleted.')});
    case 'close':return dismiss();
    case 'account':return account.home();
    case 'settings':return settings();
    case 'customize':return customize();
    case 'type':return textStyle();
    case 'scene':case 'weather':case 'tone':case 'font':case 'defaultMode':{
      pref[action==='defaultMode'?'mode':action]=v;
      selectButtons(action,v);
      if(action==='defaultMode'&&!valid(data.draft)){
        data.draft=blank(v);
        if(page==='tonight'&&!editing)tonight();
        else if(page==='room')room.render();
      }
      updateSetting();return;
    }
    case 'audio':return soundscape();
    case 'play':{
      if(audio.playing)audio.stop();
      else{
        if(!Object.values(pref.mix).some(Boolean)){problem('Turn up a sound before pressing play.');return}
        try{await audio.play(pref.mix)}catch{problem('Audio is unavailable in this browser.');return}
      }
      $('#dialogError')?.remove();
      if($('#play'))$('#play').innerHTML=soundLabel();
      if($('#mixer'))$('#mixer').outerHTML=audioButton();
      if(page==='room')room.audioState();
      return;
    }
    case 'dress':return dress();
    case 'greet':{
      b.innerHTML=window.duskCritter(pet,'love');
      clearTimeout(b.pat);b.pat=setTimeout(()=>{if(b.isConnected)b.innerHTML=window.duskCritter(pet,'idle')},1750);return
    }
    case 'job':pet.role=v;draftChanged();companion();return;
    case 'art':return portrait();
    case 'ask':return ask();
    case 'letter':return showLetter(v);
    case 'createNote':{
      const note=$('#question').value.trim(),date=$('#when');
      if(!note){problem('Write a question or a note first.');return}
      if(!date.value||!date.checkValidity()){problem('Pick a future date.');return}
      return commit({...data,letters:[...data.letters,{id:crypto.randomUUID(),text:note,date:date.value}]},()=>{close();if(page==='journal'){filter='letters';query='';journal()}flash('Your note is tucked away.')});
    }
    case 'forget':case 'answer':{
      const l=data.letters.find(x=>x.id===activeId);
      if(action==='forget'&&!confirm('Remove this note?'))return;
      const draft={...data.draft};
      if(action==='answer'){
        if(valid(draft)){problem('Save your current draft on Tonight before answering.');return}
        Object.assign(draft,blank(),{text:l.text+'\n\n'});
      }
      return commit({...data,draft,letters:data.letters.filter(x=>x.id!==activeId)},()=>{
        close();if(action==='answer'){openPage('tonight');const t=$('.writing textarea');t.focus();t.setSelectionRange(t.value.length,t.value.length)}
        else render();
      })
    }
    case 'storage':return storage();
    case 'export':return download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'Dusk-'+day()+'.json');
    case 'import':return $('#readfile').click();
    case 'saveMarket':return download(new Blob([JSON.stringify({version:1,market:market.snapshot(),boutique:clothingDraft(data.boutique)},null,2)],{type:'application/json'}),'Dusk-market-'+day()+'.json');
    case 'readMarket':return $('#marketBackup').click();
    case 'editMoods':case 'editPrompts':return customizeText(action==='editMoods');
    case 'resetText':$$('[data-text]').forEach((field,i)=>field.value=modal==='editMoods'?defaults().prefs.moods[i]:'');return;
    case 'saveText':{
      const arr=$$('[data-text]').map(input=>input.value.trim());
      const moods=modal==='editMoods';
      if((moods&&!arr.every(Boolean))||(!moods&&arr.some(Boolean)&&!arr.every(Boolean))){problem('Fill in each field first.');return}
      pref[moods?'moods':'prompts']=arr;
      if(!moods&&!valid(data.draft))data.draft.pair=null;
      render();draftChanged();close();return;
    }
    case 'rituals':return rituals();
    case 'newRitual':{
      const name=$('#ritualName').value.trim();
      if(!name){problem('Give this ritual a name.');return}
      const i=pref.rituals.findIndex(r=>r.name===name);
      if(i!==-1&&!confirm('Replace the saved ritual “'+name+'”?'))return;
      const r={name,look:capture()};
      if(i===-1)pref.rituals.unshift(r);else pref.rituals[i]=r;
      draftChanged();return rituals();
    }
    case 'restore':{
      Object.assign(pref,structuredClone(pref.rituals[+v].look));audio.stop();
      if(!valid(data.draft))data.draft=blank(pref.mode);
      close();render();draftChanged();flash('Ritual applied.');return;
    }
    case 'discardRitual':{
      const i=Number(b.className.match(/ritual-(\d+)/)[1]);
      if(!confirm('Remove this saved ritual?'))return;
      pref.rituals.splice(i,1);draftChanged();return rituals();
    }
  }
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-do]');
  if(b)act(b.dataset.do,b.dataset.val,b).catch(e=>{console.error(e);flash('Something didn’t work. Try again.')});
});
function updateField(t){
  if(t.dataset.pfield||t.dataset.prop)return;
  if(t.dataset.field){current()[t.dataset.field]=t.value;draftChanged(true);return}
  if(t.id==='query'){query=t.value;visible=8;results();return}
  if(t.type==='range'){
    t.parentElement.querySelector('output').textContent=t.value+t.dataset.unit;
    if(Object.hasOwn(channels,t.id)){pref.mix[t.id]=Number(t.value);audio.set(pref.mix)}
    else pref[t.id]=Number(t.value);
    updateSetting();return;
  }
  if(t.dataset.toggle){
    pref[t.dataset.toggle]=t.checked;updateSetting();
    if(t.dataset.toggle==='showEgg'&&page==='tonight')tonight();return;
  }
  if(t.id==='userName'||t.id==='farewell'){
    pref[t.id==='userName'?'name':'farewell']=t.value.trim();
    if(page==='tonight')tonight();else if(page==='saved')closure();
    draftChanged();
  }
}
document.addEventListener('input',e=>updateField(e.target));
document.addEventListener('change',e=>{if(e.target.id==='marketBackup'){restoreMarket(e.target.files[0]);e.target.value=''}if(e.target.id==='readfile')importEntries(e.target.files[0])});
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
});
document.addEventListener('keydown',e=>{
  if(sheet.open)return;
  if(e.key==='Escape'&&expanded){expanded=false;render()}
  if((page==='tonight'||(page==='room'&&e.target.matches('.mobilePaper textarea')))&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();saveEntry()}
});
async function boot(){
  let session;
  try{
    session=await account.start();
  }catch(error){
    main.innerHTML='<section class="panel final"><h1>Couldn’t open the market</h1><p>Check your connection and allow cookies for Dusk. Your local saves are still here.</p><button class="outline" id="daReload">Try again</button></section>';
    $('#daReload').onclick=()=>location.reload();
    return
  }
  try{
    const state=await duskVault.open(session,defaults());
    if(state)assign(state);
    if(data.version!==1)throw Error('Unknown journal format');
    if(typeof pref.roomFirst!=='boolean')pref.roomFirst=true;
    if(!['market','room','tonight'].includes(pref.start))pref.start=state&&pref.roomFirst===false?'tonight':'market';
    if(pref.shopChimes==null)pref.shopChimes=true;
    if(!valid(data.draft))page=pref.start;
    if(document.documentElement.hasAttribute('data-street')&&(/^#shop-\d+$/.test(location.hash)||new URLSearchParams(location.search).has('walk')))page='market';
    render();account.ready();
  }catch(error){
    console.error(error);bar.innerHTML='';
    main.innerHTML=`<section class="panel final"><h1>Storage unavailable</h1><p>Dusk needs local storage and Web Crypto. Reopen in a regular window in a current browser. Your existing journal has not been overwritten.</p><button class="outline" id="daReload">Try again</button></section>`;
    $('#daReload').onclick=()=>location.reload();
  }
}
boot();
})();
