// Run from the checkout root. All accounts and furnishings live only in memory.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';

const read = file => readFileSync(file,'utf8');
const preview = read('preview.mjs');
const adapter = preview.slice(preview.indexOf('const stats ='), preview.indexOf('const server ='));
const worker = read('worker/index.js').replace('export default app;', '');
const loadGame = new Function('db','Date',adapter+worker+'\nreturn (owner,b) => game(DB,owner,b);');
const db = new DatabaseSync(':memory:');
const denied = (request,reason) => assert.rejects(request,e=>e.status>=400 && e.status<500,reason);
let now = Date.now();
const advance = (ms=400) => { now+=ms; };
const roomPiece = (id,k,x,y)=>({id,k,x,y,r:0,size:100,flip:false,a:'#abaabb',b:'#fffaaa',lit:true,z:0,lock:false});
const layout = {
  wall:'#365176',wood:'#794832',accent:'#a35352',trim:'#ffc937',floor:'#9e6d42',rug:'#786388',
  pattern:'plank',lights:true,plants:true,rugOn:true,stock:true,view:'night',
  items:[
    roomPiece(1,'bistro',340,700),roomPiece(2,'chair',240,650),roomPiece(3,'stool',440,650),
    roomPiece(4,'bistro',1060,700),roomPiece(5,'chair',960,650),roomPiece(6,'stool',1160,650)
  ]
};

try{
  db.exec('PRAGMA foreign_keys=ON');
  for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(read('drizzle/'+file));
  const ask=loadGame(db,class extends Date {static now(){return now;}});
  const store={kind:'cafe',name:'Blue Lake',tag:'Coffee to share',host:0,sign:'board',emblem:'star',
    display:[],weather:'rain',sky:'night',awning:'#195656',wall:'#211111',wood:'#973376',trim:'#660009'};
  const place=(await ask('maker',{action:'publish',shop:store,mail:true})).me.id;
  const inspect=name=>ask(name,{action:'layout',shop:place});
  const save=(rev,layout)=>ask('maker',{action:'design',rev,layout});
  const first=await inspect('maker');
  assert.equal(first.layout,null);
  assert.equal(first.rev,0);
  const saved=await save(0,layout);
  assert.equal(saved.rev,1);
  const reload=await inspect('reader');
  assert.equal(reload.rev,saved.rev);
  assert.deepEqual(reload.layout.items.map(o=>[o.id,o.k,o.x,o.y,o.a]),layout.items.map(o=>[o.id,o.k,o.x,o.y,o.a]));
  for(const k of ['wall','floor','rug','pattern','view','lights','plants'])assert.equal(reload.layout[k],layout[k]);
  await denied(save(0,{...layout,wall:'#00bbbb'}),'Stale revisions cannot overwrite the saved room.');
  const rev=reload.rev;
  for(const invalid of [
    {...layout,wall:'invalid-color'},
    {...layout,items:[roomPiece(1,'unknown-object',222,500)]},
    {...layout,items:[roomPiece(1,'chair',99999,620)]},
    {...layout,items:[...layout.items,roomPiece(2,'stool',740,610)]}
  ])await denied(save(rev,invalid),'Invalid artwork or duplicate IDs must be rejected.');
  assert.deepEqual(await inspect('reader'),reload,'Invalid edits must not mutate a published room.');

  async function actor(name){
    let tick=0;
    const session=randomUUID();
    const send=(action,args={})=>ask(name,{action,...args});
    const move=async (dest=place)=>{
      advance();
      const r=await send('move',{session,place:dest,x:700,y:630,dx:0,dy:0,tick:++tick,join:tick===1,
        outfit:{hair:'#221100',skin:'#761212',accent:'#221221',coat:'#112255',cut:2,hat:0},
        pet:{animal:'rabbit',fur:'#ffaabb'}});
      assert.ok(!r.retry && !r.replaced && !r.closed,'Movement session should remain active.');
      return r;
    };
    const lounge=(op,args={})=>send('lounge',{session,place,op,...args});
    const seat=id=>lounge('seat',{id,rev});
    const stand=()=>lounge('stand');
    const talk=text=>lounge('talk',{text});
    const leave=()=>send('depart',{session});
    await send('visit',{shop:place});
    const uid=(await move()).uid;
    return {uid,send,move,lounge,seat,stand,talk,leave};
  }
  const a=await actor('A'),b=await actor('B'),c=await actor('C'),d=await actor('D');
  await denied(a.lounge('seat',{id:2,rev,session:randomUUID()}),'A different session cannot seat a player.');
  await denied(a.lounge('seat',{id:2,rev:0}),'A stale position must not book a chair.');
  await denied(a.seat(1),'Tables are not seats.');
  await denied(a.seat(999),'Seats must be in the current room.');
  await denied(a.talk('From the doorway'),'Table talk requires a seat.');

  const contenders=await Promise.allSettled([a.seat(2),b.seat(2)]);
  assert.equal(contenders.filter(r=>r.status==='fulfilled').length,1,'Only one guest can book an empty chair.');
  const [winner,other]=contenders[0].status==='fulfilled'?[a,b]:[b,a];
  assert.equal((await winner.move()).seat,2);
  const visitors=await other.move();
  assert.equal(visitors.seat,0);
  assert.equal(visitors.players.find(p=>p.id===winner.uid)?.seat,2);
  await winner.stand();
  assert.equal((await winner.move()).seat,0);
  await other.seat(2);
  await winner.seat(3);
  await c.seat(5);
  await d.seat(6);

  await denied(c.lounge('use',{id:99123}),'An unowned receipt cannot create a cup.');
  const chai=await other.lounge('use',{id:0});
  assert.equal(chai.holding.left,4);
  const drink=await other.lounge('sip');
  assert.equal(drink.holding.left,3);
  const cup=await other.lounge('put');
  assert.equal(cup.holding.table,true);
  const observed=(await winner.move()).players.find(p=>p.id===other.uid).holding;
  assert.deepEqual(Object.keys(observed).sort(),['color','kind','left','picks','table']);
  assert.equal(observed.table,true);
  await other.lounge('toast');
  await denied(other.lounge('toast'),'A duplicate toast is throttled.');
  assert.equal((await other.move()).holding.table,false);
  const mark=await other.lounge('mark',{slot:4,at:0});
  assert.equal(mark.match.board,'----X----');
  await denied(other.lounge('mark',{slot:3,at:mark.match.at}),'No second move out of turn.');
  assert.equal((await c.move()).match,null);
  const second=await winner.lounge('mark',{slot:0,at:mark.match.at});
  assert.equal(second.match.board,'O---X----');
  await denied(other.lounge('mark',{slot:5,at:mark.match.at}),'No replay with stale board.');
  await other.lounge('reset');
  assert.equal((await winner.move()).match,null);

  const line='A very good evening! '.repeat(4).padEnd(88,'!');
  assert.equal(line.length,88);
  await denied(other.talk(line+'!'),'Reject more than 88 characters.');
  await other.talk(line);
  await c.talk('Another table, another story.');
  const west=await winner.move(),east=await d.move();
  assert.ok(west.conversation.some(m=>m.player===other.uid&&m.body===line&&m.at>0));
  assert.ok(east.conversation.some(m=>m.player===c.uid&&m.body==='Another table, another story.'));
  assert.ok(!JSON.stringify(west).includes('Another table, another story.'),'A second table stays private.');
  assert.ok(!JSON.stringify(east).includes(line),'No cross-table leak in public speech or metadata.');
  await winner.stand();
  assert.ok(!JSON.stringify(await winner.move()).includes(line),'Standing up leaves the conversation.');
  await winner.seat(3);
  await winner.send('block',{shop:other.uid});
  const filtered=await winner.move();
  assert.ok(!filtered.players.some(p=>p.id===other.uid));
  assert.ok(!JSON.stringify(filtered).includes(line),'Blocked messages are hidden from the table.');
  await d.leave();
  await denied(d.seat(6),'A departed visitor cannot reserve a seat.');
  await c.stand();
  await c.seat(6);
  assert.equal((await c.move()).seat,6,'Departure freed the seat.');
  await c.move(0);
  await denied(c.lounge('seat',{id:5,rev}),'A player on the street cannot sit inside a shop.');
  await winner.stand();
  await winner.seat(6);
  assert.equal((await winner.move()).seat,6,'Walking out also frees the seat.');
  await denied(winner.send('design',{shop:place,layout,rev}),'Only the owner can change the shop.');
  const sample={...roomPiece(9,'special',550,490),kind:'cafe',picks:[0,1,3],note:'private'};
  const refreshed=await save(rev,{...layout,cx:65,cy:20,cs:88,items:[...layout.items,sample]});
  assert.equal(refreshed.layout.items.at(-1).note,undefined);
  const stood=await winner.move();
  assert.equal(stood.seat,0);
  assert.equal(stood.rev,rev+1);
  assert.equal(stood.layout.cs,88);
  console.log('Shop layouts, revision conflicts, seating, private table chat, blocking and departure passed.');
}finally{db.close();}
