// Exercise actual walk-in order stories, settlement and market-only backups.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
let counter, saves=0;
const sandbox={
 window:{DuskStreet:()=>({}),makeShopDisplay:()=>({}),DuskWalk:o=>{counter=o;return {}}},
 document:{addEventListener(){},documentElement:{hasAttribute:()=>false}},
 crypto
};
for(const name of ['goods','market','neighbors']){
 const src=readFileSync(new URL('./client/'+name+'.js',import.meta.url),'utf8');
 vm.runInNewContext(src,sandbox,{filename:name+'.js'})
}
const api={data:{},saveMarketNow(){saves++}};
const market=sandbox.window.createMarket(api);
const d=market.snapshot();
d.locals={open:true,pace:'busy',invite:9};
for(let visit=0;visit<10;visit++){
 for(let i=0;i<10;i++){
  const kind=(i+visit)%3;
  const req=counter.requestFor(i,kind);
  assert.ok(req.story&&req.reply);
  assert.equal(req.visit,visit);
  const g=counter.localSale({...req,index:i,talked:visit%2===0,color:sandbox.window.DuskNeighbors[i].color},d.shops[kind]);
  assert.equal(g.stars,visit%2?2:3);
  assert.equal(g.kind,d.shops[kind].kind);
  assert.equal(g.walkIn,true);
  assert.equal(d.book[0],g);
  assert.equal(d.visits[i],visit+1)
 }
}
assert.equal(saves,100);
assert.equal(d.stars,250);
assert.equal(d.book.length,100);
assert.deepEqual(Array.from(d.queue),[0,1,2]);
assert.equal(d.served.length,0);
const restored=market.readMarket(JSON.parse(JSON.stringify(d)));
assert.equal(restored.stars,d.stars);
assert.equal(restored.locals.invite,9);
assert.equal(restored.locals.pace,'busy');
assert.equal(restored.served.length,0);
assert.equal(restored.book.filter(x=>x.walkIn).length,100);
assert.deepEqual(restored.visits,d.visits);
// A regular three-person shift can have an open spot and a walk-in by the same character.
const mixed=JSON.parse(JSON.stringify(d));
mixed.book.unshift({...mixed.book[0],p:0,stars:1,walkIn:false});
mixed.queue.shift();
const copy=market.readMarket(mixed);
assert.equal(copy.served.length,1);
assert.equal(copy.served[0].p,0);
assert.equal(copy.stars,251);
assert.equal(copy.visits[0],11);
console.log('Passed 100 walk-in settlements, ten story arcs, reset-safe progress and mixed counter backups.');
