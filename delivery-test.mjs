// Node 24+, fresh in-memory tables and a controlled clock for each delivery scenario.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';

const read = path => readFileSync(path,'utf8');
const schema = readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort().map(f=>read('drizzle/'+f));
const preview = read('preview.mjs');
const adapter = preview.slice(preview.indexOf('const stats ='),preview.indexOf('const server ='));
const worker = read('worker/index.js').replace('export default app;','');
const load = new Function('db','Date',adapter+worker+'\nreturn (owner,b)=>game(DB,owner,b);');
const denied = (request,reason) => assert.rejects(request,e=>e.status>=400&&e.status<500,reason);
const ticket = (snapshot,id) => snapshot.tickets.find(t=>t.id===id);
const recipe = {picks:[1,0,3],color:'#119484'};
const note = 'A little sunshine for the table';
const shop = {kind:'cafe',name:'Garden Café',tag:'Coffee outside',host:0,sign:'arch',emblem:'leaf',
 display:[],weather:'still',sky:'night',awning:'#195656',wall:'#573b43',wood:'#973376',trim:'#efbe51'};
const outfit = {hair:'#221100',skin:'#761212',accent:'#221221',coat:'#112255',cut:2,hat:0};
const pet = {animal:'rabbit',fur:'#ffaabb'};

async function scenario(run,kind='cafe',earlier=0){
 const db=new DatabaseSync(':memory:');
 try{
  db.exec('PRAGMA foreign_keys=ON');
  for(const sql of schema)db.exec(sql);
  let clock=Date.now();
  const game=load(db,class extends Date{static now(){return clock}});
  const advance=ms=>{clock+=ms};
  for(let n=0;n<earlier;n++)await game('earlier'+n,{action:'publish',shop});
  const lane=earlier>=8?-100:0;
  const shopId=(await game('host',{action:'publish',shop:{...shop,kind}})).me.id;
  async function player(name,place=lane,x=2284,y=584){
   const session=randomUUID();
   let tick=0;
   const ask=(action,args={})=>game(name,{action,...args});
   const move=async(p=place,a=x,b=y)=>{
    advance(250);place=p;x=a;y=b;
    const r=await ask('move',{place,x,y,dx:0,dy:0,session,tick:++tick,join:tick===1,outfit,pet});
    assert.ok(!r.retry&&!r.closed&&!r.replaced&&r.uid);
    return r;
   };
   const serve=(op,args={})=>ask('serve',{session,place,shop:shopId,op,...args});
   const lounge=(op,args={})=>ask('lounge',{session,place,shop:shopId,rev:0,op,...args});
   return {uid:(await move()).uid,ask,move,serve,lounge,
    sit:(id=5002,args={})=>lounge('seat',{id,...args}),
    stand:()=>lounge('stand'),leave:()=>ask('depart',{session}),
    balance:async()=>(await ask('home')).me.balance};
  }
  const host=await player('host',shopId,600,580);
  const guest=await player('guest');
  const walker=await player('walker',lane,2480,680);
  const order=async(buyer=guest)=>{
   const result=await buyer.serve('order',recipe);
   const t=result.tickets.find(t=>t.guest===buyer.uid&&t.stage===0);
   assert.equal(t?.shop,shopId);
   assert.deepEqual(t.picks,recipe.picks);
   assert.equal(t.kind,kind);
   return t.id;
  };
  const outside=(x=2340,y=614)=>host.move(lane,x,y);
  const inside=()=>host.move(shopId,600,580);
  const craft=async id=>{
   await inside();
   for(const step of [1,2,3]){
    const result=await host.serve('step',{id,step});
    assert.equal(ticket(result,id)?.stage,step+1);
   }
  };
  const prepare=async()=>{
   await guest.sit();
   const id=await order();
   await outside();
   await host.serve('accept',{id});
   await craft(id);
   return id;
  };
  await run({shopId,lane,host,guest,walker,player,order,outside,inside,craft,prepare,advance,db});
 }finally{db.close()}
}

// The same host takes orders from both sides of the door. A ticket cannot be
// taken or handed over from the other side of a patio or by another player.
await scenario(async({host,guest,walker,player,order,outside,inside,craft,db})=>{
 const diner=await player('diner',host.uid,770,605);
 const indoorId=await order(diner);
 await denied(guest.serve('order',recipe),'Walkers must be seated to place a patio order.');
 assert.equal((await guest.sit()).circle,5001);
 await denied(guest.serve('order',{...recipe,session:randomUUID()}),'Wrong session.');
 await denied(guest.serve('order',{...recipe,shop:walker.uid}),'Wrong patio.');
 const id=await order();
 await denied(guest.serve('order',recipe),'One live ticket per guest at this shop.');
 const counter=await host.move();
 assert.ok(ticket(counter,indoorId));
 assert.ok(ticket(counter,id)?.patio);
 assert.equal(ticket(counter,id).seat,5002);
 const street=await walker.move();
 assert.ok(street.serviceHosts.includes(host.uid));
 assert.ok(ticket(street,id)?.hostInside);
 assert.equal(ticket(street,indoorId),undefined,'No indoor orders on the public street.');
 await denied(host.serve('accept',{id}),'Patio orders are taken at the table.');
 await denied(guest.serve('accept',{id}),'Customers cannot accept tickets.');
 await denied(walker.serve('cancel',{id}),'Other travelers cannot cancel orders.');
 await outside(2530,585);
 await denied(host.serve('accept',{id}),'Out of reach horizontally.');
 await outside(2284,772);
 await denied(host.serve('accept',{id}),'Out of reach vertically.');
 const attending=await outside();
 assert.ok(ticket(attending,indoorId),'Host keeps the indoor queue outside.');
 const accepted=ticket(await host.serve('accept',{id}),id);
 assert.equal(accepted.stage,1);
 assert.ok(accepted.hostHere&&!accepted.hostInside&&accepted.present);
 await denied(host.serve('step',{id,step:1}),'No prep station on the street.');
 await inside();
 await denied(host.serve('accept',{id:indoorId}),'One active prep queue per shop.');
 await denied(host.serve('step',{id,step:2}),'Finish the recipe in order.');
 await denied(host.serve('hand',{id,via:'buddy',price:0}),'Do not send an unfinished order.');
 await craft(id);
 const prepared=ticket(await guest.move(),id);
 assert.equal(prepared.stage,4);
 assert.ok(prepared.hostInside);
 const hand=()=>host.serve('hand',{id,via:'hand',price:1,note});
 await denied(hand(),'A handmade delivery must be brought back outside.');
 await outside(2600,592);
 await denied(hand(),'A handoff must be close to the assigned chair.');
 await outside();
 const offered=ticket(await hand(),id);
 assert.equal(offered.stage,5);
 assert.equal(offered.via,'hand');
 assert.equal(JSON.stringify(await walker.move()).includes(note),false);
 assert.equal(JSON.stringify(await guest.move()).includes(note),false);
 await denied(walker.serve('collect',{id}),'Only the intended customer can pick up.');
 await denied(hand(),'A second handoff would overwrite the first.');
 assert.deepEqual(await Promise.all([host.balance(),guest.balance()]),[5,5]);
 const attempts=await Promise.allSettled([guest.serve('collect',{id}),guest.serve('collect',{id})]);
 const completed=attempts.filter(p=>p.status==='fulfilled');
 assert.equal(completed.length,1,'Exactly one pickup succeeds.');
 const receipt=completed[0].value.receipt;
 assert.equal(receipt.gift.note,note);
 assert.deepEqual(receipt.gift.picks,recipe.picks);
 assert.equal(receipt.gift.kind,'cafe');
 assert.deepEqual(await Promise.all([host.balance(),guest.balance()]),[6,4]);
 assert.equal(db.prepare('SELECT count(*) n FROM offers WHERE ticket_id=?').get(id).n,1);
 assert.equal(JSON.stringify(await walker.move()).includes(note),false);
 assert.equal((await guest.move()).seat,5002,'Pickup keeps the customer seated.');
 const tray=await guest.lounge('use',{id:receipt.id});
 assert.equal(tray.holding.left,4);
 assert.equal((await guest.lounge('sip')).holding.left,3);
 assert.equal((await guest.lounge('put')).holding.table,true);
 await inside();
 assert.equal(ticket(await host.serve('accept',{id:indoorId}),indoorId).stage,1);
 await host.serve('cancel',{id:indoorId});
});

// No client clock, note or claimed pet can override the server's trip.
for(const [kind,price] of [['cafe',1],['bakery',0],['florist',1]]){
 await scenario(async({host,guest,walker,prepare,advance})=>{
  const id=await prepare();
  const sent=await host.serve('hand',{id,via:'buddy',price,note});
  const t=ticket(sent,id);
  assert.equal(t.stage,5);
  assert.equal(t.via,'buddy');
  assert.equal(t.sent,sent.now);
  const seen=await walker.move(),visible=ticket(seen,id);
  assert.equal(visible.sent,t.sent);
  assert.equal(visible.pet.animal,pet.animal);
  assert.equal(visible.pet.fur,pet.fur);
  assert.equal(JSON.stringify(seen).includes(note),false);
  const pickup=()=>guest.serve('collect',{id});
  advance(5199-(seen.now-sent.now));
  await denied(pickup(),'An in-flight delivery cannot be collected.');
  advance(1);
  const result=await pickup();
  assert.equal(result.now,t.sent+5200);
  assert.equal(result.receipt.paid,price);
  assert.equal(result.receipt.gift.note,note);
  assert.equal(result.receipt.gift.kind,kind);
  assert.equal(ticket(await host.move(),id).stage,6);
  assert.equal(JSON.stringify(await walker.move()).includes(note),false);
  await denied(pickup(),'A completed delivery cannot be collected twice.');
  assert.deepEqual(await Promise.all([host.balance(),guest.balance()]),[5+price,5-price]);
 },kind);
}

// During the courier trip the same pet cannot accept a game or another tray.
await scenario(async({host,guest,walker,prepare,outside,craft,player,order,advance})=>{
 const id=await prepare();
 const indoor=await player('indoor',host.uid,630,580);
 const invite=()=>indoor.serve('invite',{to:host.uid,game:'ball'});
 const send=()=>host.serve('hand',{id,via:'buddy',price:0});
 const request=(await invite()).games[0];
 await denied(send(),'Resolve the pending invitation first.');
 await host.serve('play',{id:request.id});
 await denied(send(),'A pet cannot deliver during a game.');
 await host.serve('stop',{id:request.id});
 const trip=await send();
 await denied(invite(),'A pet cannot start playing during delivery.');
 await denied(host.serve('invite',{to:indoor.uid,game:'ball'}));
 await walker.sit(5003);
 const second=await order(walker);
 await outside();
 await host.serve('accept',{id:second});
 await craft(second);
 const dispatch=()=>host.serve('hand',{id:second,via:'buddy',price:0});
 await denied(dispatch(),'Each companion carries a single tray.');
 const later=await guest.move();
 advance(5200-(later.now-trip.now));
 const receipt=await guest.serve('collect',{id});
 assert.equal(ticket(receipt,id).pet.animal,pet.animal,'A companion returns after pickup.');
 advance(3299);
 await denied(dispatch(),'The companion is still on the way back.');
 advance(1);
 assert.equal(ticket(await dispatch(),second).stage,5);
});

// Leaving a seat, redecorating, blocking or disconnecting must not reassign a
// promised drink to whoever occupies that chair next.
const piece=(id,k,x,y)=>({id,k,x,y,r:0,a:'#918237',b:'#492783',size:85,flip:false,lock:false,lit:true,z:0});
const layout={
 title:'Lanterns',caption:'Outside',wall:'#887766',wood:'#322112',awning:'#ccaabb',trim:'#88aa33',
 ink:'#ffaacc',sash:'#665544',entry:'#dd8855',paving:'#ff55aa',sign:'marquee',emblem:'moon',stripe:true,plant:false,lights:true,
 roof:2,pane:1,glass:3,display:2,door:0,shade:0,font:2,garland:1,ground:2,
 items:[piece(1,'patioTable',352,605),piece(2,'deckchair',404,600),piece(3,'stool',298,600)]
};
for(const reason of ['stand','return','other seat','other room','republish','block','close','leave','stale']){
 await scenario(async({host,guest,walker,prepare,advance,db})=>{
  const id=await prepare();
  await host.serve('hand',{id,via:'buddy',price:1,note});
  switch(reason){
   case 'stand': await guest.stand();await walker.sit();break;
   case 'return': await guest.stand();await guest.sit();break;
   case 'other seat': await guest.sit(5003);break;
   case 'other room': await guest.move(host.uid,740,640);break;
   case 'republish': await host.ask('buildFront',{shop:host.uid,rev:0,layout});break;
   case 'block': await guest.ask('block',{shop:host.uid});break;
   case 'close': await host.ask('close');break;
   case 'leave': await guest.leave();break;
   case 'stale': advance(13000);break;
  }
  advance(5300);
  await denied(guest.serve('collect',{id}),reason+': old seat may not collect.');
  await denied(walker.serve('collect',{id}),reason+': another customer may not collect.');
  assert.equal(db.prepare('SELECT count(*) n FROM offers WHERE ticket_id=?').get(id).n,0);
  if(reason!=='close'){
   const t=ticket(await host.move(),id);
   assert.ok(!t||t.stage>=6,reason+': invalid ticket must not block the active queue.');
  }
 });
}

// Neither a different shop on the same block nor a later customer can claim a ticket.
await scenario(async({host,guest,walker,player,order,outside,craft})=>{
 const second=await player('neighbor',0,1998,590);
 await second.ask('publish',{shop:{...shop,name:'The Bakery',kind:'bakery'}});
 await guest.sit();
 await walker.move(0,1840,584);
 await walker.sit(4002,{shop:second.uid});
 await denied(walker.serve('order',recipe),'The seat belongs to another shop.');
 await denied(guest.serve('order',{...recipe,shop:second.uid}));
 const id=await order();
 await outside();
 await denied(second.serve('accept',{id,shop:second.uid}));
 await host.serve('accept',{id});
 await craft(id);
 await outside();
 await host.serve('hand',{id,price:0});
 await denied(walker.serve('collect',{id,shop:second.uid}));
 await denied(walker.serve('collect',{id}));
 assert.equal((await guest.serve('collect',{id})).receipt.gift.kind,'cafe');
});

await scenario(async({host,guest,player,order,outside})=>{
 const neighbor=await player('earlier0',0,2442,581);
 await guest.move(0,1840,584);
 await guest.sit(4002);
 const id=await order();
 await neighbor.ask('close');
 await outside(1840,584);
 await denied(host.serve('accept',{id}),'Shop moved to a new slot.');
 assert.equal((await guest.move()).seat,0);
},'cafe',1);

await scenario(async({host,guest,walker,order,outside,player,lane,craft})=>{
 assert.equal(lane,-100);
 await host.ask('buildFront',{shop:host.uid,rev:0,layout});
 await guest.move(lane,2624,600);
 await guest.sit(5002,{rev:1});
 const otherBlock=await player('other',0);
 await denied(otherBlock.sit(),'Cannot reserve a chair from another block.');
 await otherBlock.sit(5002,{shop:1});
 await host.move(0,2624,600);
 await denied(guest.serve('order',recipe),'A shopkeeper on another block is away.');
 await outside(2624,600);
 const id=await order();
 assert.equal(ticket(await otherBlock.move(),id),undefined,'No orders from another block.');
 assert.ok(ticket(await walker.move(),id));
 await outside(2284,584);
 await denied(host.serve('accept',{id}),'Use the new chair position, not the default.');
 await outside(2624,600);
 await host.serve('accept',{id});
 await craft(id);
 await outside(2624,600);
 await host.serve('hand',{id,price:0});
 assert.equal((await guest.serve('collect',{id})).receipt.price,0);
},'cafe',8);

await scenario(async({host,guest,order,outside,db})=>{
 await guest.sit();
 const id=await order();
 await outside();
 await host.serve('accept',{id});
 await guest.serve('cancel',{id});
 await host.move(host.uid,610,590);
 await denied(host.serve('step',{id,step:1}),'Canceled patio order cannot be prepared.');
 assert.equal(db.prepare('SELECT count(*) n FROM offers').get().n,0);
});

console.log('Patio service, cross-door queues, companion trips, seat changes, cancellations, pickup privacy and single sales passed.');
