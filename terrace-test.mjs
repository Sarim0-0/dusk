// Run from the source root with Node 24. Simulated visitors use the preview DB adapter only.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
const read=f=>readFileSync(f,'utf8'),db=new DatabaseSync(':memory:');
const preview=read('preview.mjs');
const adapter=preview.slice(preview.indexOf('const stats ='),preview.indexOf('const server ='));
const worker=read('worker/index.js').replace('export default app;','');
let now=Date.now();
const denied=(req,label)=>assert.rejects(req,e=>e.status>=400&&e.status<500,label);
const store={kind:'cafe',name:'Blue Lake',tag:'Coffee to share',host:0,sign:'board',emblem:'star',
 display:[],weather:'rain',sky:'night',awning:'#195656',wall:'#211111',wood:'#973376',trim:'#660009'};
const piece=(id,k,x,y)=>({id,k,x,y,r:0,a:'#eaa011',b:'#110033',size:85,flip:false,lock:false,lit:true,z:0});
const layout={
 title:'Lantern Garden',caption:'Sit for a spell',wall:'#887766',wood:'#322112',awning:'#ccaabb',trim:'#88aa33',
 ink:'#ffaacc',sash:'#665544',entry:'#dd8855',paving:'#ff55aa',sign:'marquee',emblem:'moon',stripe:true,plant:false,lights:true,
 roof:2,pane:1,glass:3,display:2,door:0,shade:0,font:2,garland:1,ground:2,
 items:[piece(1,'patioTable',125,620),piece(2,'deckchair',57,582),piece(3,'stool',192,580),
        piece(4,'bistro',366,648),piece(5,'chair',330,596),piece(6,'flowerbox',142,266),piece(7,'parasol',228,603)]
};
try{
 db.exec('PRAGMA foreign_keys=ON');
 for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(read('drizzle/'+f));
 const game=new Function('db','Date',adapter+worker+'\nreturn (id,b)=>game(DB,id,b);')(db,class extends Date{static now(){return now}});
 const ask=(name,action,args={})=>game(name,{action,...args});
 const publish=async name=>(await ask(name,'publish',{shop:store})).me.id;
 const directory=(name,lane=0)=>ask(name,'directory',{lane});
 const front=(name,shop)=>ask(name,'front',{shop});
 const build=(name,shop,rev,plan=layout)=>ask(name,'buildFront',{shop,rev,layout:plan});
 async function join(name,place=0){
   let tick=0;
   const session=randomUUID();
   const move=async (p=place,extra={})=>{
     now+=300;
     place=p;
     const r=await ask(name,'move',{session,place,tick:++tick,join:tick===1,x:700,y:610,dx:0,dy:0,
       outfit:{hair:'#221100',skin:'#761212',accent:'#221221',coat:'#112255',cut:2,hat:0},
       pet:{animal:'rabbit',fur:'#ffaabb'},...extra});
     assert.ok(!r.retry&&!r.closed&&!r.replaced);
     return r;
   };
   const act=(shop,rev,op,args={})=>ask(name,'lounge',{place,session,shop,rev,op,...args});
   const seat=(shop,rev,id)=>act(shop,rev,'seat',{id});
   return {name,uid:(await move()).uid,move,act,seat,stand:()=>act(0,0,'stand'),depart:()=>ask(name,'depart',{session})};
 }
 // A town patio is shared only within its own block and becomes unavailable when a player moves in.
 const a=await join('A'),b=await join('B'),upper=await join('upper',-100);
 assert.equal((await a.seat(-106,0,5002)).patio,-106);
 await b.seat(-106,0,5003);
 await a.act(-106,0,'talk',{text:'Town only'});
 assert.equal((await b.move()).conversation[0].body,'Town only');
 assert.equal((await upper.seat(-106,0,5003)).conversation.length,0);
 const owner=await publish('host'),other=await publish('next');
 assert.equal((await a.move()).seat,0);
 await denied(b.seat(-106,0,5003));
 const first=await front('A',owner);
 assert.equal(first.rev,0);
 assert.equal(first.homeLane,0);
 assert.equal(first.layout,null);
 assert.equal((await directory('host')).homeLane,0);
 assert.equal((await directory('A')).homeLane,null);
 await denied(build('A',owner,0),'Only owners can edit a front.');
 for(const invalid of [
   {title:'visit example.com'}, {caption:'@contact'}, {ink:'private'}, {door:4}, {sign:'unknown'},
   {items:[piece(1,'deckchair',55,300)]}, {items:[piece(1,'chair',445,600)]},
   {items:[piece(1000,'hedge',57,600)]}, {items:[...layout.items,layout.items[1]]},
   {items:[piece(1,'special',33,699)]}, {items:Array.from({length:29},(_,n)=>piece(n+1,'chair',15,621))}
 ])await denied(build('host',owner,0,{...layout,...invalid}),'Invalid plan must not be published.');
 const saved=await build('host',owner,0,{...layout,secret:'private note'});
 assert.deepEqual(saved.layout,layout);
 assert.deepEqual((await front('A',owner)).layout,layout);
 assert.deepEqual((await directory('B')).shops[0].front,{rev:1,layout});
 await denied(build('host',owner,0),'A stale editor cannot overwrite a newer design.');
 const c=await join('C'),d=await join('D'),walk=await join('walking'),inside=await join('inside',owner);
 assert.deepEqual((await walk.move()).fronts,[[owner,1],[other,0]]);
 await denied(a.seat(owner,1,5001),'Tables cannot be occupied.');
 await denied(a.seat(owner,1,4002),'Wrong slot.');
 await denied(a.seat(owner,0,5002),'Old revision.');
 await denied(upper.seat(owner,1,5002),'Shop on a different block.');
 await denied(a.act(owner,1,'seat',{id:5002,session:randomUUID()}),'Wrong session.');
 await denied(a.act(owner,1,'talk',{text:'Standing'}),'Only a seated player can speak at a table.');
 const race=await Promise.allSettled([a.seat(owner,1,5002),b.seat(owner,1,5002)]);
 assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
 const [left,right]=race[0].status==='fulfilled'?[a,b]:[b,a];
 const chosen=await right.seat(owner,1,5003);
 assert.equal(chosen.patio,owner);
 assert.equal(chosen.patioRev,1);
 assert.equal(chosen.circle,5001);
 await c.seat(owner,1,5005);
 await d.seat(other,0,4002);
 await inside.seat(owner,0,2);
 await inside.act(owner,0,'talk',{text:'Indoor conversation'});
 await left.act(owner,1,'talk',{text:'Outside conversation'});
 await denied(left.act(other,0,'talk',{text:'Wrong patio'}));
 assert.equal((await right.move()).conversation[0].body,'Outside conversation');
 assert.equal((await inside.move()).conversation[0].body,'Indoor conversation');
 for(const visitor of [walk,c,d]){
   const state=await visitor.move();
   assert.ok(!JSON.stringify(state).includes('Outside conversation'),'No conversation leaked to a passerby or other table.');
   const person=state.players.find(p=>p.id===left.uid);
   assert.equal(person.patio,owner);
   assert.equal(person.patioRev,1);
   assert.equal(person.seat,5002);
 }
 const mark=await left.act(owner,1,'mark',{slot:4,at:0});
 assert.equal((await walk.move()).match,null);
 assert.equal((await d.move()).match,null);
 assert.equal((await right.act(owner,1,'mark',{slot:8,at:mark.match.at})).match.board,'----X---O');
 await left.act(owner,1,'reset');
 assert.equal((await right.move()).match,null);
 // A drink travels with its player. Set-down cups come back into the player's hand.
 await inside.act(owner,0,'use',{id:0});
 await inside.act(owner,0,'put');
 const takeout=await inside.move(0);
 assert.equal(takeout.seat,0);
 assert.equal(takeout.holding.table,false);
 assert.equal((await inside.act(0,0,'sip')).holding.left,3);
 assert.equal((await inside.move(owner)).holding.left,3);
 await right.act(owner,1,'use',{id:0});
 await right.act(owner,1,'sip');
 await right.act(owner,1,'toast');
 await right.act(owner,1,'put');
 assert.equal((await walk.move()).players.find(p=>p.id===right.uid).holding.table,true);
 assert.equal((await right.stand()).holding.table,false);
 assert.deepEqual((await right.move()).conversation,[]);
 await right.seat(owner,1,5003);
 await ask(right.name,'report',{shop:left.uid,reason:'spam'});
 const filtered=await right.move();
 assert.equal(filtered.conversation.length,0);
 assert.ok(!filtered.players.some(p=>p.id===left.uid));
 const evidence=JSON.parse(db.prepare('SELECT evidence FROM reports WHERE actor=?').get(right.uid).evidence);
 assert.equal(evidence.table[0].body,'Outside conversation');
 await ask(right.name,'block',{shop:owner});
 assert.equal((await right.move()).seat,0);
 assert.equal((await right.move()).fronts[0],null);
 assert.equal((await directory(right.name)).shops[0],null);
 await denied(front(right.name,owner));
 await denied(right.seat(owner,1,5003));
 await denied(right.seat(-106,0,5003));
 await build('host',owner,1,{...layout,caption:'New view'});
 await denied(left.act(owner,1,'talk',{text:'Old patio'}));
 assert.equal((await left.move()).seat,0);
 assert.equal((await left.seat(owner,2,5002)).conversation.length,0);
 await left.depart();
 await walk.seat(owner,2,5002);
 now+=13000;
 await denied(walk.act(owner,2,'talk',{text:'Expired session'}));
 await c.move();
 await c.seat(owner,2,5002);
 assert.equal((await walk.move()).seat,0);
 await d.move();
 await d.seat(other,0,4002);
 // Removing an earlier shop shifts slots. Old seats are invalidated even when the revision matches.
 await ask('host','close');
 await denied(front('C',owner));
 assert.equal((await c.move()).seat,0);
 assert.equal((await d.move()).seat,0);
 await denied(d.seat(other,0,4002));
 await d.seat(other,0,5002);
 const shops=[other];
 for(let i=0;i<8;i++)shops.push(await publish('shop'+i));
 assert.equal((await front('shop7',shops[8])).homeLane,1);
 assert.equal((await directory('shop7')).homeLane,1);
 assert.deepEqual((await upper.move()).fronts,[[shops[8],0]]);
 assert.equal((await upper.seat(shops[8],0,5002)).patio,shops[8]);
 assert.equal((await d.seat(shops[5],0,2)).seat,2,'Slot zero uses local identifiers.');
 await denied(d.seat(shops[8],0,5002));
 // Generate the client presets directly so adding artwork can never silently break publication.
 const window={};
 for(const module of ['furniture','objects','decor','keepsakes','toys','parlor-art','terrace-art','parlor','fronts','terrace']){
   new Function('window',read('client/'+module+'.js'))(window);
 }
 const studio=window.DuskTerrace({P:window.DuskParlor({})});
 const original=studio.preset(store);
 assert.deepEqual(original.items.slice(0,3).map(i=>[i.id,i.x,i.y]),[[1,142,611],[2,64,584],[3,220,584]]);
 for(const n of [-1,0,1,2,3,4,5]){
   const preset=studio.preset(store,n);
   const published=await build('shop7',shops[8],n+1,preset);
   assert.deepEqual(published.layout,preset,'Presets must round-trip through publication without changes.');
 }
 const sign=studio.facade(store,{...original,title:'<svg id="title"/>',caption:'<g id="caption"/>'},5);
 assert.ok(!sign.includes('<svg id="title"/>')&&!sign.includes('<g id="caption"/>'),'Sign text must stay inert.');
 console.log('Fronts, outdoor seating, public presence, separate table chat, games, takeout, moderation, slot changes and expiry passed.');
}finally{db.close();}
