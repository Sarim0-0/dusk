import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync('client/sync.js','utf8');
const original={version:1,entries:[],nights:[],letters:[],draft:{text:''},prefs:{name:'',scene:'lake'},pet:{name:'Pip'},home:null};
const player={id:8,guest:false};
let server={revision:0,updated:0,snapshot:null},offline=false;
let requests=0;
function device(local=null){
 const storage=new Map(),events={};
 const vault={
  open:async()=>structuredClone(local),
  save:async state=>{local=structuredClone(state)},
  localKey:key=>'dusk.test.'+key
 };
 const document={hidden:false,querySelector(){},addEventListener(name,fn){events[name]=fn}};
 const window={duskVault:vault,duskAccount:{game:()=>local,flash(){},flushLocal:()=>true,draw(){},button(){}},addEventListener(){}};
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const fetch=async(path,options)=>{
  requests++;if(offline)throw Error('Offline');
  assert.equal(options.headers['X-Dusk-Player'],String(player.id));
  if(options.method==='POST'){
   const {snapshot,revision}=JSON.parse(options.body);
   if(revision!==server.revision)return Response.json({conflict:true},{status:409});
   server={revision:revision+1,updated:Date.now(),snapshot}
  }
  return Response.json(server)
 };
 const context={window,document,fetch,structuredClone,localStorage,crypto,TextEncoder,AbortSignal,
   setTimeout(){},clearTimeout(){},setInterval(){},confirm:()=>true};
 vm.runInNewContext(src,context);
 return {vault,cloud:window.duskCloud,storage,events,open:(user=player)=>vault.open(user,structuredClone(original)),local:()=>structuredClone(local)}
}
const start={...structuredClone(original),home:{rooms:[
 {items:[{id:'a',memo:'secret note 1',x:23}]},{items:[{id:'a',memo:'secret note 2',x:72}]}]},
 entries:[{text:'secret entry'}],letters:[{body:'secret letter'}],draft:{text:'secret draft'},nights:['2020-02-01'],
 prefs:{name:'secret name',scene:'lake',rituals:['secret ritual']},pet:{name:'Honey'},
 walkLook:{hat:2},walkCloset:{outfits:['Autumn']},localLooks:{10:{hat:7}},
 boutique:{designs:[{name:'Sunset'}]},market:{stars:15,drafts:{cafe:{name:'June'}}}};
const a=device(start);
await a.open({id:8,guest:true});
await a.vault.save(start);
assert.equal(requests,0);
const plan=a.vault.localKey('dusk.parlor.1.cafe.draft');
const patio=a.vault.localKey('dusk.quay.front.1.bakery.3');
a.storage.set(plan,'interior');a.storage.set(patio,'patio');
await a.cloud.registered(player);
assert.equal(server.revision,1);
assert(!JSON.stringify(server).includes('secret'));
const b=device(),data=await b.open();
for(const field of ['pet','walkLook','walkCloset','localLooks','market','boutique'])assert.deepEqual(data[field],start[field]);
assert.equal(data.nightOffset,1);
assert.equal(data.home.rooms[1].items[0].x,72);assert.equal(data.home.rooms[1].items[0].memo,'');
assert.equal(data.draft.text,'');assert.equal(b.storage.get(plan),'interior');assert.equal(b.storage.get(patio),'patio');
offline=true;
data.pet.name='Apricot';await b.vault.save(data);
assert.equal(await b.cloud.beforeSwitch(),false);
assert.equal(b.local().pet.name,'Apricot');assert.equal(server.snapshot.game.pet.name,'Honey');
offline=false;
await b.cloud.beforeSwitch();
const old=device(a.local());old.storage.set(plan,'interior');old.storage.set(patio,'patio');
const restored=await old.open();
assert.equal(restored.pet.name,'Apricot');assert.equal(restored.entries[0].text,'secret entry');
assert.equal(restored.home.rooms[1].items[0].memo,'secret note 2');
restored.walkLook.hat=3;await old.vault.save(restored);await old.cloud.beforeSwitch();
data.walkLook.hat=4;await b.vault.save(data);await b.cloud.beforeSwitch();
assert.equal(b.cloud.label,'Review saves');assert.equal(server.snapshot.game.walkLook.hat,3);
assert.equal(b.local().walkLook.hat,4);
const fresh=device();await fresh.open();
fresh.storage.set(plan,'new layout');fresh.cloud.planChanged();await fresh.cloud.beforeSwitch();
assert.equal(server.snapshot.plans['dusk.parlor.1.cafe.draft'],'new layout');
const clean=device(fresh.local());clean.storage.set(plan,'new layout');clean.storage.set(patio,'patio');
const before=server.revision;await clean.open();await clean.cloud.beforeSwitch();assert.equal(server.revision,before);
console.log('Client sync passed guest upgrade, privacy, character, room, wardrobe, drafts, plan slots, reconnection and concurrent edits.');
