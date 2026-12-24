// Run from the project root with Node 24+. No production credentials or network.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';

const read = name => readFileSync(name, 'utf8');
const migrations = readdirSync('drizzle').filter(f => f.endsWith('.sql')).sort();
const preview = read('preview.mjs');
const adapter = preview.slice(preview.indexOf('const stats ='), preview.indexOf('const server ='));
const worker = read('worker/index.js').replace('export default app;', '');
const loadGame = new Function('db', 'Date', adapter + worker + '\nreturn (owner,b) => game(DB,owner,b);');
const recipe = {picks:[1,0,3], color:'#acddef'};
const note = 'Wrapped by hand under moonlight';
const getTicket = (r, id) => r.tickets.find(t => t.id === id);
const getGame = (r, id) => r.games.find(g => g.id === id);
const denied = promise => assert.rejects(promise, e => e.status >= 400 && e.status < 500);

async function shopTest(kind, run) {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=ON');
    for (const file of migrations) db.exec(read('drizzle/' + file));
    let clock = Date.now();
    const game = loadGame(db, class extends Date { static now(){return clock;} });
    const advance = ms => {clock += ms;};
    const shop = {kind, name:'Midnight Garden', tag:'Made with care', host:0, sign:'board',
      emblem:'star', display:[], weather:'rain', sky:'night', awning:'#195656', wall:'#211111',
      wood:'#973376', trim:'#660009'};
    const place = (await game('host', {action:'publish', shop, mail:true})).me.id;
    const outfit = {hair:'#221100',skin:'#761212',accent:'#221221',coat:'#112255',cut:2,hat:0};
    const pet = {animal:'rabbit',fur:'#ffaabb'};
    async function player(name) {
      const session = randomUUID();
      let tick = 0;
      const ask = (action, args={}) => game(name,{action,...args});
      const move = (dest=place) => ask('move',{place:dest,x:735,y:610,dx:0,dy:0,
        outfit,pet,session,tick:++tick,join:true});
      const serve = (op,args={}) => ask('serve',{session,place,op,...args});
      const leave = () => ask('depart',{session});
      if (name !== 'host') await ask('visit',{shop:place});
      const uid = (await move()).uid;
      return {uid, ask, move, serve, leave};
    }
    const host = await player('host'), buyer = await player('buyer'), guest = await player('guest');
    const order = async () => {
      const result = await buyer.serve('order',recipe);
      const ticket = result.tickets.find(t => t.guest === buyer.uid && t.stage === 0);
      assert.equal(ticket?.shop,host.uid);
      assert.deepEqual(ticket.picks,recipe.picks);
      return ticket.id;
    };
    await run({host,buyer,guest,order,advance,db});
  } finally { db.close(); }
}

// A second guest can order while someone is served. A first guest can still
// pick up their drink while the host is already preparing the next one.
await shopTest('cafe',async ({host,buyer,guest,order})=>{
  const first=await order();
  await host.serve('accept',{id:first});
  await denied(buyer.serve('order',recipe));
  const other=(await guest.serve('order',recipe)).tickets.find(t=>t.guest===guest.uid);
  await denied(host.serve('accept',{id:other.id}));
  for(const step of [1,2,3])await host.serve('step',{id:first,step});
  await host.serve('hand',{id:first,price:0});
  await host.serve('accept',{id:other.id});
  await buyer.serve('collect',{id:first});
  assert.equal(getTicket(await guest.move(),other.id).stage,1);
  await host.serve('cancel',{id:other.id});
  const open=await buyer.ask('directory',{lane:0});
  assert.ok(open.hosts.some(t=>t.id===host.uid));
  await host.leave();
  assert.equal((await buyer.ask('directory',{lane:0})).hosts.length,0);
});

for (const [kind,price] of [['cafe',1],['florist',0],['bakery',1]]) {
  await shopTest(kind,async ({host,buyer,guest,order,advance,db}) => {
    const id = await order();
    assert.equal(getTicket(await host.move(),id).stage,0);
    await denied(guest.serve('accept',{id}));
    await denied(buyer.serve('accept',{id}));
    await denied(guest.serve('cancel',{id}));
    await denied(buyer.serve('collect',{id}));
    assert.equal(getTicket(await host.serve('accept',{id}),id).stage,1);
    await denied(host.serve('step',{id,step:2}));
    await denied(buyer.serve('step',{id,step:1}));
    await denied(host.serve('hand',{id,price,note}));
    for (const step of [1,2,3]) {
      advance(1250);
      await host.serve('step',{id,step});
      assert.equal(getTicket(await buyer.move(),id).stage,step+1);
      assert.equal(getTicket(await guest.move(),id).stage,step+1);
    }
    advance(1250);
    await host.serve('hand',{id,price,note});
    const offered = getTicket(await buyer.move(),id);
    assert.equal(offered.stage,5);
    assert.equal(offered.price,price);
    assert.equal(JSON.stringify(await guest.move()).includes(note),false);
    await denied(guest.serve('collect',{id}));
    assert.equal((await buyer.ask('home')).me.balance,5);
    assert.equal((await host.ask('home')).me.balance,5);
    const collect = () => buyer.serve('collect',{id});
    const race = await Promise.allSettled([collect(),collect()]);
    assert.ok(race.some(p=>p.status === 'fulfilled'), 'The intended recipient can collect');
    assert.equal(getTicket(await host.move(),id).stage,6);
    assert.equal(JSON.stringify(await guest.move()).includes(note),false);
    const sales = db.prepare('SELECT * FROM offers WHERE seller=? AND recipient=?').all(host.uid,buyer.uid);
    assert.equal(sales.length,1,'Repeated pickup must never double-charge');
    assert.equal(sales[0].price,price);
    const receipt = (await buyer.ask('mailbox')).received;
    assert.equal(receipt.length,1);
    assert.equal(receipt[0].gift.note,note);
    assert.equal(receipt[0].gift.kind,kind);
    assert.deepEqual(receipt[0].gift.picks,recipe.picks);
    assert.equal((await buyer.ask('home')).me.balance,5-price);
    assert.equal((await host.ask('home')).me.balance,5+price);
    assert.equal((await guest.ask('mailbox')).received.length,0);
  });
}

await shopTest('cafe',async ({host,buyer,order})=>{
  await denied(buyer.serve('order',{...recipe,session:randomUUID()}));
  await denied(buyer.serve('order',{...recipe,picks:[1,-1,99]}));
  const id = await order();
  await host.serve('accept',{id});
  await buyer.serve('cancel',{id});
  await denied(host.serve('step',{id,step:1}));
  assert.equal((await buyer.ask('mailbox')).received.length,0);
  assert.equal((await host.ask('home')).me.balance,5);
});

await shopTest('florist',async ({host,buyer,order})=>{
  const id = await order();
  await buyer.leave();
  await denied(host.serve('accept',{id}));
  await denied(buyer.serve('order',recipe));
});

for (const game of ['ball','chase','dance']) {
  await shopTest('bakery',async ({host,buyer,guest,advance})=>{
    const invite = await host.serve('invite',{to:buyer.uid,game});
    const request = invite.games.find(g=>g.a===host.uid && g.b===buyer.uid);
    assert.equal(request?.start,0);
    const id = request.id;
    assert.equal(getGame(await buyer.move(),id).game,game);
    await denied(guest.serve('play',{id}));
    await denied(host.serve('play',{id}));
    await buyer.serve('play',{id});
    advance(1000);
    const observed = getGame(await guest.move(),id);
    assert.ok(observed.start>0);
    assert.equal(observed.start,getGame(await host.move(),id).start);
    await denied(guest.serve('stop',{id}));
    await host.serve('stop',{id});
    assert.equal(getGame(await buyer.move(),id),undefined);
  });
}

await shopTest('cafe',async ({buyer,guest,host})=>{
  const invite = () => buyer.serve('invite',{to:guest.uid,game:'ball'});
  await guest.move(0);
  await denied(invite());
  await guest.move();
  await buyer.ask('block',{shop:guest.uid});
  await denied(invite());
  await host.leave();
  await denied(buyer.serve('order',recipe));
});
console.log('Live crafting, handoffs, private notes, balances, cancellations, presence and companion play passed.');
