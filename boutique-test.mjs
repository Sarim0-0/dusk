// Exercise the real market worker and the same garment artwork used on the street.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import vm from 'node:vm';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const db=new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys=ON');
for(const f of readdirSync(new URL('drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort()){
 db.exec(read('drizzle/'+f));
}
const preview=read('preview.mjs');
const adapter=preview.slice(preview.indexOf('const stats ='),preview.indexOf('const server ='));
const src=read('worker/index.js').replace('export default app;','');
const ask=new Function('db',adapter+src+'\nreturn (owner,action,extra={})=>game(DB,owner,{action,...extra})')(db);
const refused=(promise,status=409)=>assert.rejects(promise,{status});
const scope={window:{}};
for(const module of ['face-art','hair-art','loom-art','clothes-art','style-data','walkers']){
 vm.runInNewContext(read('client/'+module+'.js'),scope,{filename:module+'.js'});
}
const {DuskStyle:S,DuskFit:fit,DuskGarment:art,DuskWalker:avatar}=scope.window;
const original={kind:'florist',name:'The Rose',tag:'Fresh flowers',host:0,sign:'board',emblem:'star',
 display:[],weather:'rain',sky:'night',awning:'#195656',wall:'#211111',wood:'#973376',trim:'#660009'};
const prior=(await ask('maker','publish',{shop:original,mail:true})).me;
const shop=prior.id;
const flower={kind:'florist',title:'Violet',picks:[2,1,0],note:'Enjoy!',color:'#51142d',seal:'moon'};
const offer=(await ask('maker','post',{gift:flower,price:1})).stock[0];
assert.equal((await ask('buyer','visit',{shop})).door.items[0].id,offer.id);
const design={cut:7,sleeve:5,neck:6,hem:4,detail:8,repeat:2,base:'#bd4272',arm:'#ee866e',trim:'#372744',
 ink:['#fff1bf','#ee866e','#72beb2','#ffcb58','#bd4272','#372744'],pixels:'012345'.repeat(24)};
const blush={slot:0,sku:randomUUID(),name:'Blush',price:2,design};
const sky={slot:1,sku:randomUUID(),name:'Sky',price:3,design:{...design,cut:4,base:'#3473bc'}};
const sea={slot:2,sku:randomUUID(),name:'Sea',price:1,design:{...design,cut:2,base:'#149381'}};
const rack=[blush,sky,sea];
const boutique={...original,boutique:true,kind:'cafe',name:'Cloud House',rack};
const publish=(pieces=rack)=>ask('maker','openBoutique',{shop:{...boutique,rack:pieces}});
const buy=(who,item)=>ask(who,'buyFashion',{shop,sku:item.sku,price:item.price,design:item.design});
const ledger=who=>ask(who,'fashion');
const session=randomUUID();
const move=(who,place,outfit=S.defaultLook)=>ask(who,'move',{place,x:730,y:670,dx:0,dy:0,join:true,
 tick:1,session,outfit,pet:{animal:'rabbit',fur:'#ffaabb'}});

// The old shop cannot disappear during a real order. Restoring it later also restores its mailbox.
await move('maker',shop);
await move('buyer',shop);
const order=()=>ask('buyer','serve',{place:shop,session,op:'order',picks:[1,0,1],color:'#aabbcc'});
const ticket=(await order()).tickets[0];
await refused(publish());
await ask('buyer','serve',{place:shop,session,op:'cancel',id:ticket.id});
await refused(publish([blush,{...sky,slot:0}]),400);
await refused(publish([blush,{...sky,sku:blush.sku}]),400);
for(const invalid of [{pixels:'1'.repeat(143)},{pixels:'7'.repeat(144)},{cut:8},{ink:['#333333']},{trim:'pink'}]){
 const bad={...design,...invalid};
 assert.equal(S.garment(bad),null);
 await refused(publish([{...blush,design:bad}]),400);
}
await publish();
await refused(order());
const directory=await ask('buyer','directory',{lane:0});
assert.equal(directory.shops.find(d=>d?.id===shop).stock,3);
assert.equal((await ask('buyer','random',{kind:'florist'})).empty,true);
const door=(await ask('buyer','random',{kind:'boutique'})).door;
assert.deepEqual(door.shop.rack,rack);
assert.equal(door.shop.boutique,true);
assert.deepEqual(door.items,[]);
await refused(ask('buyer','buy',{id:offer.id}));
await refused(ask('buyer','sponsor',{id:offer.id,note:'A flower for you'}));
await refused(ask('maker','post',{gift:flower,price:1}));
assert.equal((await ask('buyer','album')).album[0].boutique,true);
await refused(buy('maker',blush),400);
await refused(buy('buyer',{...blush,price:1}));
await refused(buy('buyer',{...blush,design:sky.design}));
await ask('blocked','block',{shop});
await refused(buy('blocked',blush));
const find=who=>ask(who,'findFashion',{design});
assert.deepEqual((await find('blocked')).matches,[]);
assert.deepEqual((await find('another')).matches.map(m=>({...m})),[{id:shop,brand:boutique.name,title:blush.name,sku:blush.sku,price:blush.price}]);
assert.equal((await ledger('buyer')).balance,5);

// Duplicate clicks should issue only one receipt and move the exact price once.
const race=await Promise.allSettled([buy('buyer',blush),buy('buyer',blush)]);
assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
assert.equal(race.find(r=>r.status==='rejected').reason.status,409);
const {receipt,balance,purchases}=race.find(r=>r.status==='fulfilled').value;
assert.ok(receipt>0);
assert.equal(purchases[0].receipt,receipt);
assert.equal(purchases[0].brand,boutique.name);
assert.deepEqual(purchases[0].design,design);
assert.equal(balance,3);
assert.equal((await buy('buyer',sky)).balance,0);
await refused(buy('buyer',sea));
assert.equal((await buy('another',blush)).balance,3);
const sales=await ledger('maker');
assert.equal(sales.earned,7);
assert.equal(sales.sold,3);
assert.equal(sales.balance,12);
const shelf=who=>ask(who,'move',{place:shop,x:700,y:685,dx:0,dy:0,join:true,shelf:true,session,tick:2,outfit:S.defaultLook,pet:{animal:'rabbit',fur:'#ffaabb'}});
assert.equal((await shelf('maker')).recentSale.title,'Blush');
assert.equal((await shelf('buyer')).recentSale,undefined);
assert.equal(sales.sales.some(s=>'buyer' in s),false);
assert.equal((await ask('maker','home')).me.balance,sales.balance);
assert.equal((await ask('buyer','home')).me.balance,0);

// A shopper looking at a stale display must see the replacement before paying.
await publish([{...sea,price:3},{...sky,design:sea.design},{...blush,sku:randomUUID()}]);
for(const old of rack)await refused(buy('late',old));
assert.equal((await ledger('late')).balance,5);
await ask('maker','restoreShop');
const restored=(await ask('maker','home')).me;
assert.equal(restored.open,true);
assert.equal(restored.mail,prior.mail);
assert.deepEqual(restored.shop,prior.shop);
assert.equal((await ask('buyer','visit',{shop})).door.items[0].id,offer.id);
await refused(buy('late',{...sea,price:3}));
await refused(ask('maker','restoreShop'));
await ask('newMaker','openBoutique',{shop:boutique});
assert.equal((await ask('newMaker','restoreShop')).open,false);
const closet=await ledger('buyer');
assert.deepEqual(closet.purchases.map(i=>i.name),['Sky','Blush']);
assert.deepEqual(closet.purchases[1],purchases[0]);

// Purchased designs remain wearable in public. Only the art is shared with nearby players.
const worn=fit(S.defaultLook,design,receipt);
assert.equal(worn.receipt,receipt);
await refused(move('another',0,worn),403);
await refused(move('buyer',0,fit(S.defaultLook,sky.design,receipt)),403);
await move('buyer',0,worn);
const peer=(await move('maker',0)).players.find(p=>p.id===closet.uid);
assert.deepEqual(peer.outfit.garment,design);
assert.ok(!('receipt' in peer.outfit));
for(let cut=0;cut<8;cut++){
 for(let repeat=0;repeat<3;repeat++){
  const pattern={...design,cut,repeat,sleeve:cut%6,neck:cut%7,hem:cut%5};
  for(const svg of [art(pattern,'form'),art(pattern),avatar(fit(S.defaultLook,pattern))]){
   assert.ok(svg.includes('<svg')&&svg.includes(pattern.base));
   assert.doesNotMatch(svg,/undefined|NaN|Infinity|\[object/);
  }
 }
}
db.close();
console.log('Boutique passed. Verified 3 displays, checkout, stamps, stale editions, restoration, wearable receipts and artwork.');
