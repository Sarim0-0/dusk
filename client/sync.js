// Cloud copies use an account-scoped, revisioned snapshot. The device vault
// remains the write-ahead copy. Never replace a live game in the background.
window.duskCloud=(()=>{
'use strict';
const vault=window.duskVault,readLocal=vault.open,writeLocal=vault.save;
const copy=structuredClone,account=()=>window.duskAccount;
const journalKeys=['entries','letters','draft','nights'];
const privatePrefs=['name','prompts','moods','rituals','farewell'];
const groups=['dusk.parlor.1.','dusk.quay.front.1.'];
const kinds=['cafe','florist','bakery','boutique'];
const slots=['draft','1','2','3'];
const keys=groups.flatMap(g=>kinds.flatMap(k=>slots.map(s=>g+k+'.'+s)));
let user,latest,meta={},other=null,timer,chain=Promise.resolve(),label='Checking',problem='',generation=0;
let enabled=false,appDefaults,writing=Promise.resolve();
function serializeLocal(fn){
 const job=writing.then(fn);
 writing=job.catch(()=>{});
 return job
}
const when=ms=>ms?new Date(ms).toLocaleString():'No upload yet';
function plans(){
 const result={};
 for(const key of keys){
  const value=localStorage.getItem(vault.localKey(key));
  if(value!==null)result[key]=value
 }
 return result
}
function replacePlans(next){
 for(const key of keys){
  const full=vault.localKey(key),value=next[key];
  if(typeof value==='string')localStorage.setItem(full,value);
  else localStorage.removeItem(full)
 }
}
// Older room duplicates reused item IDs. Keep every note separately.
function eachItem(data,visit){
 const seen=new Map();
 for(const room of data.home?.rooms||[])for(const item of room.items){
  const n=seen.get(item.id)||0;
  seen.set(item.id,n+1);visit(item,n?item.id+':'+n:item.id)
 }
}
function notes(data){
 const found={...data._unplacedNotes};
 eachItem(data,(item,id)=>{if(item.memo)found[id]=item.memo});
 return found
}
function journal(data){
 const prefs=Object.fromEntries(privatePrefs.map(k=>[k,data.prefs[k]]));
 return {...Object.fromEntries(journalKeys.map(k=>[k,data[k]])),prefs,memos:notes(data)}
}
function snapshot(data,include){
 const game=copy(data);
 for(const key of [...journalKeys,'_unplacedNotes','_sync','nightOffset'])delete game[key];
 for(const key of privatePrefs)delete game.prefs[key];
 for(const room of game.home?.rooms||[])for(const item of room.items)delete item.memo;
 game.earnedNights=data.nights.length+(data.nightOffset||0);
 const result={version:1,game,plans:plans()};
 if(include)result.journal=journal(data);
 return result
}
function merge(snapshot,device){
 const state=copy(snapshot.game),privateData=copy(snapshot.journal||journal(device));
 const {memos,prefs}=privateData;
 for(const key of journalKeys)state[key]=privateData[key];
 state.prefs={...state.prefs,...prefs};
 eachItem(state,(item,id)=>{item.memo=memos[id]||'';delete memos[id]});
 // Removing a piece of furniture elsewhere mustn't erase a local note.
 if(Object.keys(memos).length)state._unplacedNotes=memos;
 state.nightOffset=Math.max(0,(state.earnedNights||0)-state.nights.length);
 delete state.earnedNights;
 return state
}
async function digest(value){
 const stable=JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
  Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(stable));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
function status(next,detail=''){
 label=next;problem=detail;
 const chip=document.querySelector('#daChip small');
 if(chip&&enabled)chip.textContent=next;
 const main=document.querySelector('[data-cloud-state]');
 if(main){main.textContent=next;document.querySelector('[data-cloud-time]').textContent=detail||when(meta.updated)}
}
async function api(body,head=false){
 const options={cache:'no-store',headers:{'X-Dusk-Player':String(user.id)},signal:AbortSignal.timeout(16000)};
 if(body){
  options.method='POST';options.headers['Content-Type']='application/json';
  options.body=JSON.stringify(body);
  if(document.hidden&&options.body.length<30000)options.keepalive=true
 }
 const response=await fetch('/auth/save'+(head?'?meta=1':''),options);
 const result=await response.json();
 if(!response.ok&&!result.conflict){
  throw Error(result.switched?'Reload to reconnect your account.':response.status===413?'Save too large. The limit is 8 MiB.':result.error||'Cloud storage unavailable.')
 }
 return result
}
const persist=()=>serializeLocal(()=>writeLocal({...latest,_sync:meta}));
async function remember(remote,hash,include){
 meta={revision:remote.revision,updated:remote.updated,hash,include};
 await persist();other=null
}
async function restore(remote,local){
 const next=merge(remote.snapshot,local||appDefaults),old=plans();
 const prev=latest,prevMeta=meta;
 try{
  replacePlans(remote.snapshot.plans);
  latest=next;
  const include=!!remote.snapshot.journal;
  await remember(remote,await digest(snapshot(next,include)),include)
 }catch(e){
  latest=prev;meta=prevMeta;replacePlans(old);throw e
 }
 status('Synced')
}
function conflict(remote){
 const first=!other;
 other=remote;
 status('Review saves','Another device saved progress. Choose a version to keep.');
 if(first&&account())account().flash('Another device saved progress. Open Account → Cloud saves to review.',true);
 if(document.querySelector('[data-cloud-state]'))open()
}
function failed(e){
 status('Saved locally',e.name==='Error'?e.message:'Check your connection. Dusk will retry automatically.')
}
async function sync(check=false,expected=null){
 await writing;
 if(!enabled||!latest)return true;
 if(other&&expected===null)return false;
 const started=generation,include=!!meta.include;
 const payload=snapshot(latest,include),hash=await digest(payload);
 const revision=expected??(meta.revision||0);
 if(hash===meta.hash&&expected===null){
  if(check){
   const head=await api(null,true);
   if(head.revision!==revision){
    const remote=await api();
    if(remote.snapshot&&await digest(remote.snapshot)===hash)await remember(remote,hash,include);
    else{conflict(remote);return false}
   }
  }
 }else{
  status('Syncing…');
  const saved=await api({revision,snapshot:payload});
  if(saved.conflict){
   const remote=await api();
   if(!remote.snapshot||await digest(remote.snapshot)!==hash){conflict(remote);return false}
   await remember(remote,hash,include)
  }else await remember(saved,hash,include)
 }
 if(started!==generation){schedule();return false}
 status('Synced');return true
}
function enqueue(work){
 chain=chain.then(work).catch(e=>{failed(e);return false});
 return chain
}
function run(check=false){
 clearTimeout(timer);return enqueue(()=>sync(check))
}
function schedule(){
 if(!enabled||other)return;
 status('Saving…');
 clearTimeout(timer);timer=setTimeout(()=>run(),document.hidden?0:850)
}
vault.save=data=>{
 const value=copy(data);
 return serializeLocal(async()=>{
  await writeLocal(enabled?{...value,_sync:meta}:value);
  latest=value;generation++;schedule()
 })
};
vault.flush=()=>writing;
vault.open=async (session,defaults)=>{
 const local=await readLocal(session);
 latest=local;appDefaults=defaults;user=session;
 if(!session||session.guest)return local;
 enabled=true;meta=local?._sync||{};
 if(local)delete local._sync;
 try{
  const remote=await api();
  if(!remote.snapshot){
   if(meta.revision)throw Error('Cloud copy unavailable. Your local save is safe.');
   latest=local||copy(defaults);
   await persist();
   await sync()
  }else if(!local){
   await restore(remote,null)
  }else{
   const localHash=await digest(snapshot(local,meta.include));
   const remoteHash=await digest(remote.snapshot);
   if(localHash===remoteHash)await remember(remote,localHash,!!remote.snapshot.journal);
   else if(meta.revision===remote.revision)await sync();
   else if(meta.hash===localHash){
    const incoming=remote.snapshot.journal;
    // A device with its own private writing requires a deliberate choice
    // before joining a journal that was enabled on a different device.
    if(incoming&&!meta.include&&await digest(journal(local))!==await digest(journal(defaults))&&
       await digest(journal(local))!==await digest(incoming))conflict(remote);
    else await restore(remote,local)
   }else conflict(remote)
  }
  if(!other)status('Synced')
 }catch(e){
  if(!latest)throw e;
  failed(e)
 }
 return copy(latest)
};
async function registered(next){
 user=next;enabled=true;
 latest=copy(account().game());
 generation++;
 return run(true)
}
function planChanged(){
 if(!enabled)return;
 generation++;schedule()
}
const onResume=()=>{if(enabled&&!document.hidden)run(true)};
window.addEventListener('online',onResume);
window.addEventListener('pageshow',e=>{if(e.persisted)onResume()});
document.addEventListener('visibilitychange',()=>{if(enabled)run(!document.hidden)});
setInterval(onResume,60000);
function summary(save){
 const game=save.game;
 return (game.home?.rooms?.length||0)+' rooms · '+Object.keys(save.plans).length+' plans · '+
  (save.journal?(save.journal.entries.length+' journal entries'):'Device-only journal')
}
function open(){
 const {draw,button}=account();
 const action=(name,text,primary=false)=>'<button class="daAction '+(primary?'daPrimary':'')+'" data-cloud="'+name+'">'+text+'</button>';
 const panel=other?
  '<div class="daCloud"><h3>Choose which progress to keep</h3><p>Both versions are safe while syncing is paused. Download copies before replacing one. Files contain readable private data.</p>'+
  '<h3>This device</h3><p>'+summary(snapshot(latest,meta.include))+'</p><div class="daLine">'+action('local-file','Download device')+action('push','Keep device')+'</div>'+
  '<h3>Cloud · '+when(other.updated)+'</h3><p>'+summary(other.snapshot)+'</p><div class="daLine">'+action('cloud-file','Download cloud')+action('pull','Use cloud',true)+'</div></div>':
  '<p>Rooms, companion, market progress, characters, clothing and private shop plans sync automatically. Syncing a draft keeps it private until you publish it.</p>'+
  action('sync','Sync now',true)+
  '<div class="daPrivate"><h3>Journal sync · '+(meta.include?'On':'Off')+'</h3>'+
  '<p>'+(meta.include?'Your entries, drafts, letters and private room notes travel with your account.':'Writing and private room notes stay on this device. Only the number of nights counts toward shared progress.')+'</p>'+
  action('journal',meta.include?'Stop syncing journal':'Include my journal')+'</div>'+
  '<p>Cloud saves are encrypted on the server. The operator holds the key. Anyone signed into your account can load your save.</p>';
 draw('Cloud saves','<section class="daCloudStatus"><h3 data-cloud-state></h3><p data-cloud-time></p></section>'+panel+button('home','Back to account','ChevronLeft'));
 status(label,problem)
}
function download(value,source){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
 a.download='Dusk-'+source+'-'+Date.now()+'.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function act(name){
 if(!await account().flushLocal())return status('Finish editing','Save your current changes first.');
 clearTimeout(timer);
 await chain;
 if(name==='sync')return run(true);
 if(name==='journal'&&!other){
  if(!confirm(meta.include?
   'Remove journal writing and private notes from your next cloud save? Copies already on devices will remain.':
   'Sync your existing journal, drafts, letters, writing settings and room notes across all devices? The server operator holds the encryption key.'))return;
  return enqueue(async()=>{
   status('Syncing…');meta={...meta,include:!meta.include};
   generation++;await persist();open();return sync(true)
  })
 }
 if(!other)return;
 const remote=other;
 if(name==='local-file')return download({...latest,plans:plans()},'device');
 if(name==='cloud-file')return download({...merge(remote.snapshot,appDefaults),plans:remote.snapshot.plans},'cloud');
 if(name==='push'&&confirm('Replace cloud progress with this device’s save? This also replaces any cloud journal or removes it if journal sync is off here.')){
  const ok=await enqueue(()=>sync(true,remote.revision));
  if(ok)open()
 }
 if(name==='pull'&&confirm('Replace this device’s game with the cloud copy and reopen Dusk? '+(remote.snapshot.journal?'Your journal will also be replaced.':'Your private writing will stay here.'))){
  await enqueue(async()=>{
   const head=await api(null,true);
   if(head.revision!==remote.revision){conflict(await api());return}
   await restore(remote,latest);location.reload()
  })
 }
}
let busy=false;
document.addEventListener('click',async event=>{
 const b=event.target.closest('[data-cloud]');
 if(!b||busy||!enabled)return;
 busy=true;b.disabled=true;
 try{await act(b.dataset.cloud)}catch(e){failed(e)}
 finally{busy=false;b.disabled=false}
});
return {open,registered,planChanged,beforeSwitch:()=>!enabled||run(),get label(){return label},get journal(){return !!meta.include}};
})();
