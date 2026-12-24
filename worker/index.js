const fail=(msg,status=400)=>{throw Object.assign(new Error(msg),{status})};
const token=(v,a)=>a.includes(v)?v:fail('Check your choices.');
const num=(v,min=1,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max?v:fail('Check your choices.');
const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:fail('Choose a color.');
function words(v,n,required=false){
 if(typeof v!=='string'||v.length>n||/[\x00-\x08\x0b-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(v))fail(`Use up to ${n} characters.`);
 if(required&&!v.trim())fail('Write a few words first.');
 if(/https?:|www\.|@|(?:\d[^\p{L}\d]{0,3}){7,}|[\p{L}\d-]+\.\p{L}{2,}\b/iu.test(v.normalize('NFKC')))fail('Leave links and contact details out of your shop and notes.');
 return v.trim();
}
const kinds=['cafe','florist','bakery'],seals=['moon','star','leaf','heart'];
function product(g,display=false){
 if(!g||!Array.isArray(g.picks)||g.picks.length!==3)fail('Choose a recipe.');
 return {kind:token(g.kind,kinds),picks:g.picks.map(n=>num(n,0,3)),title:words(g.title,34,true),note:display?'':words(g.note,160),
         color:color(g.color),seal:token(g.seal,seals)};
}
const props='desk armchair bookcase bed sofa sidetable stool fireplace cabinet shelf pouf lamp floorlamp garland candle lantern pendant rug carpet mirror art moon tapestry cushion pinboard monstera ivy succulent bouquet cactus bonsai notebook tea books jar radio globe record telescope clock yarn ball mouse feather bowl bone basket scratch tower tent box tunnel'.split(' ');
function storefront(s){
 if(!s||!Array.isArray(s.display)||s.display.length>40)fail('Check your display.');
 return {
  kind:token(s.kind,kinds),name:words(s.name,22,true),tag:words(s.tag,60),emblem:token(s.emblem,seals),
  wood:color(s.wood),wall:color(s.wall),awning:color(s.awning),trim:color(s.trim),
  sign:token(s.sign,['arch','board','oval']),stripe:!!s.stripe,lights:!!s.lights,plant:!!s.plant,
  sky:token(s.sky,['dusk','night','morning']),weather:token(s.weather,['rain','petals','still','snow']),
  host:num(s.host,0,9),display:s.display.map(o=>({
   x:num(o.x,0,960),y:num(o.y,0,710),r:num(o.r,-180,180),size:num(o.size,25,225),
   flip:!!o.flip,a:color(o.a),b:color(o.b),...(o.recipe?{recipe:product(o.recipe,true)}:{k:token(o.k,props)})
  }))
 };
}
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const profile=row=>row?.face?JSON.parse(row.face):null;
const visible=(a,b)=>`NOT EXISTS (SELECT 1 FROM blocks WHERE (actor=${a} AND target=${b}) OR (actor=${b} AND target=${a}))`;
const stock=`withdrawn=0 AND recipient IS NULL`;
const funds=id=>`(5+COALESCE((SELECT SUM(price) FROM offers WHERE seller=${id} AND payer IS NOT NULL),0)-COALESCE((SELECT SUM(price) FROM offers WHERE payer=${id}),0)+COALESCE((SELECT SUM(price) FROM fashion_sales WHERE seller=${id}),0)-COALESCE((SELECT SUM(price) FROM fashion_sales WHERE buyer=${id}),0))`;
function showItem(o,uid){
 const gift=JSON.parse(o.gift);
 if(uid!==o.seller&&uid!==o.recipient)gift.note='';
 return {id:o.id,seller:o.seller,sponsor:o.recipient===uid&&o.dedication?o.payer:null,gift,price:o.payer?0:o.price,paid:o.price,paidAhead:!!o.dedication,
         dedication:o.recipient===uid||o.payer===uid?o.dedication:'',sold:o.sold,collected:o.collected};
}

// A garment is bounded data. No customer-supplied markup or asset URLs.
function patternPiece(g){
 if(!g||!Array.isArray(g.ink)||g.ink.length!==6||typeof g.pixels!=='string'||!/^[0-6]{144}$/.test(g.pixels))fail('Check the fabric pattern.');
 const out={};
 for(const [k,hi] of Object.entries({cut:7,sleeve:5,neck:6,hem:4,detail:8,repeat:2}))out[k]=num(g[k],0,hi);
 return {...out,base:color(g.base),arm:color(g.arm),trim:color(g.trim),ink:g.ink.map(color),pixels:g.pixels}
}
function fashionSku(id){
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))fail('Check the clothing label.');
 return id
}
function boutiqueFace(s){
 if(!s||!Array.isArray(s.rack)||s.rack.length>3)fail('Show up to three pieces.');
 const rack=s.rack.map(i=>({slot:num(i.slot,0,2),sku:fashionSku(i.sku),name:words(i.name,28,true),price:num(i.price,1,5),design:patternPiece(i.design)}));
 for(const k of ['slot','sku'])if(new Set(rack.map(i=>i[k])).size!==rack.length)fail('Each display needs a different piece.');
 return {...storefront({...s,kind:'cafe',display:[]}),boutique:true,rack}
}
async function boutique(db,q,uid,b,now,player){
 const current=profile(player);
 if(b.action==='openBoutique'){
  const shop=boutiqueFace(b.shop);
  // Save the previous storefront only on entry into fashion mode.
  const changed=await q(`UPDATE players SET prior_shop=CASE WHEN json_extract(face,'$.boutique')=1 THEN prior_shop
   ELSE json_object('face',face,'open',is_open,'mail',mail) END,face=?,is_open=1
   WHERE id=? AND face IS ? AND NOT EXISTS(SELECT 1 FROM tickets t WHERE t.shop=? AND t.stage<6 AND t.touched>? AND ${unsold}) RETURNING id`,
   JSON.stringify(shop),uid,player.face,uid,now-orderWindow).first();
  if(!changed)fail('Finish active orders first, then reopen the boutique menu.',409);
  return {open:true,shop}
 }
 if(b.action==='restoreShop'){
  if(!current?.boutique)fail('Your shop is no longer a boutique.',409);
  const saved=JSON.parse(player.prior_shop||'{}');
  const changed=await q('UPDATE players SET face=?,is_open=?,mail=?,prior_shop=NULL WHERE id=? AND face=? RETURNING id',
    saved.face||null,saved.open||0,saved.mail||0,uid,player.face).first();
  if(!changed)fail('Your shop changed. Refresh first.',409);
  return {open:!!saved.open}
 }
 let receipt=null;
 if(b.action==='buyFashion'){
  const seller=num(b.shop),sku=fashionSku(b.sku),price=num(b.price,1,5);
  if(seller===uid)fail('You already own your designs.');
  // Freeze a copy from the current public rack. The price, edition, balance
  // and block list are all checked by the very same write as the purchase.
  receipt=await q(`INSERT OR IGNORE INTO fashion_sales(buyer,seller,sku,title,brand,design,price,sold)
   SELECT ?,p.id,?,json_extract(r.value,'$.name'),json_extract(p.face,'$.name'),json_extract(r.value,'$.design'),?,?
   FROM players p,json_each(p.face,'$.rack') r WHERE p.id=? AND p.is_open=1 AND p.suspended=0
   AND json_extract(p.face,'$.boutique')=1 AND json_extract(r.value,'$.sku')=? AND json_extract(r.value,'$.price')=?
   AND json_extract(r.value,'$.design')=json(?) AND ${visible(uid,'p.id')} AND ${funds(uid)}>=? RETURNING id`,
   uid,sku,price,now,seller,sku,price,JSON.stringify(patternPiece(b.design)),price).first();
  if(!receipt)fail('Already owned, not enough stamps, or the display changed. Refresh the collection.',409)
 }
 const info=await q(`SELECT ${funds(uid)} AS balance,(SELECT count(*) FROM fashion_sales WHERE seller=?) AS sold,
    (SELECT coalesce(sum(price),0) FROM fashion_sales WHERE seller=?) AS earned`,uid,uid).first();
 const purchases=(await q('SELECT * FROM fashion_sales WHERE buyer=? ORDER BY id DESC',uid).all()).results.map(r=>({
  receipt:r.id,seller:r.seller,sku:r.sku,name:r.title,brand:r.brand,price:r.price,date:r.sold,design:JSON.parse(r.design)
 }));
 const sales=(await q(`SELECT id,title,price,sold FROM fashion_sales WHERE seller=? ORDER BY id DESC LIMIT 40`,uid).all()).results;
 return {uid,...info,purchases,sales,receipt:receipt?.id||0,shop:player.is_open&&current?.boutique?current:null,open:!!player.is_open}
}

/* Only a signed-in player's latest in-game position is needed. */
function publicLooks(b){
 const a=b.outfit,p=b.pet;
 if(!a||!p)fail('Choose an outfit.');
 // Accept existing six-field outfits and the new wardrobe. Share only the
 // worn colors and indices, never a private closet name or saved design.
 const custom=a.v===2;
 const look={skin:color(a.skin),hair:color(a.hair),coat:color(a.coat),accent:color(a.accent),hat:num(a.hat,0,custom?19:4),cut:num(a.cut,0,custom?23:3)};
 if(custom){
  look.v=2;
  if(a.garment)look.garment=patternPiece(a.garment);
  const max={build:7,faceShape:5,eyeShape:9,brows:7,nose:6,mouth:9,beard:9,marks:10,blush:6,glasses:11,earrings:10,ears:5,lashes:5,
   bangs:7,streak:7,hairpin:9,top:13,outer:11,bottom:13,socks:6,shoes:11,neck:8,bag:8,wrist:6,pattern:9,badge:8,belt:5};
  for(const [k,hi] of Object.entries(max))look[k]=num(a[k],0,hi);
  const sizes={height:[86,116],width:[82,120],legLength:[84,118],headSize:[87,112],eyeSize:[75,120],eyeGap:[84,112],eyeHeight:[-3,3]};
  for(const [k,r] of Object.entries(sizes))look[k]=num(a[k],...r);
  for(const k of 'dye hatColor hatTrim pinColor iris iris2 browColor lipColor beardColor frameColor metalColor blushColor outerColor pantsColor sockColor shoeColor soleColor neckColor bagColor gloveColor patternColor beltColor'.split(' '))look[k]=color(a[k]);
 }
 const pet={blush:!!p.blush,whiskers:!!p.whiskers};
 for(const k of ['fur','mark','bib','ear','eyes','eye2','accent','metal','hatColor'])if(p[k])pet[k]=color(p[k]);
 for(const k of ['earSize','eyeSize','tailSize'])if(p[k])pet[k]=num(p[k],55,155);
 const styles={animal:'fox cat dog rabbit bear panda',pattern:'plain stripe patch freckles star heart tuxedo',
  accessory:'none scarf bowtie bell bandana pearls star',headwear:'none bow flower crown beret wizard sprout halo',glasses:'none round heart sun'};
 for(const [k,v] of Object.entries(styles))if(p[k])pet[k]=token(p[k],v.split(' '));
 return [JSON.stringify(look),JSON.stringify(pet)];
}
// Live orders and companion invitations use the same scene and identity as movement.
// Only the receipt row transfers a stamp. Its unique ticket_id prevents double collection.
const orderWindow=600000;
const unsold=`NOT EXISTS (SELECT 1 FROM offers o WHERE o.ticket_id=t.id)`;
const unlocked=(a,b)=>`(${visible(a,b)} AND EXISTS (SELECT 1 FROM players g WHERE g.id=${b} AND g.suspended=0))`;
const deliveryMs=5200,returnMs=8500;
const inFlight=(id,now)=>`EXISTS(SELECT 1 FROM tickets trip WHERE trip.shop=${id} AND trip.courier IS NOT NULL AND trip.sent>${now-returnMs})`;
const atTable=(t,f)=>`${f}.place=${t}.market AND ${f}.patio=${t}.shop AND ${f}.seat=${t}.seat AND ${f}.seat_rev=${t}.seat_rev AND ${f}.seat_visit=${t}.seat_visit`;
// Only a live reservation can tie up the shop's queue. Indoor tickets keep
// their existing timeout so a guest can come back to the counter.
const reservation=(t,fresh)=>`(${t}.seat=0 OR EXISTS(
 SELECT 1 FROM footprints g LEFT JOIN terraces v ON v.shop=g.patio
 WHERE g.player=${t}.guest AND g.touched>=${fresh} AND ${atTable(t,'g')} AND g.seat_rev=COALESCE(v.rev,0)))`;
function address(rank){
 const slot=frontSlots[rank%8];
 return {slot,center:444*slot+222,market:-100*Math.floor(rank/8)};
}
async function serviceArea(q,uid,place,now,block){
 const rooms=new Map(),serviceHosts=[];
 const add=(r,rank)=>{
   const spot=address(rank),active=r.hostStamp>=now-12500;
   const hostInside=active&&r.hostPlace===r.id;
   const hostHere=hostInside||active&&r.hostPlace===spot.market&&Math.abs(r.hostX-spot.center)<=320;
   rooms.set(r.id,{hostInside:+hostInside,hostHere:+hostHere,...spot,rev:r.rev});
   if(hostHere)serviceHosts.push(r.id);
 };
 if(place>0){
   const r=await q(`SELECT p.id,${shopRank('p.id')} AS rank, COALESCE(t.rev,0) AS rev,
      h.touched AS hostStamp,h.place AS hostPlace,h.x AS hostX
    FROM players p LEFT JOIN footprints h ON h.player=p.id LEFT JOIN terraces t ON t.shop=p.id
    WHERE p.id=? AND p.is_open=1 AND p.suspended=0 AND ${visible(uid,'p.id')}`,place).first();
   if(r)add(r,r.rank);
 }else if(place%100===0){
   const lane=-place/100;
   (block??await blockRows(q,uid,lane)).forEach((r,i)=>{if(r.allowed)add(r,lane*8+i)});
 }
 return {rooms,serviceHosts};
}
async function shared(q,uid,place,now,block){
 const games=(await q(`SELECT d.id,a,b,game,start FROM playdates d
   JOIN footprints x ON x.player=d.a AND x.place=d.place
   JOIN footprints y ON y.player=d.b AND y.place=d.place
   JOIN players p ON x.player=p.id JOIN players h ON y.player=h.id
   WHERE d.place=? AND expires>? AND x.touched>=? AND y.touched>=?
    AND p.suspended=0 AND h.suspended=0 AND ${visible('d.a','d.b')}
    AND (start>0 OR a=${uid} OR b=${uid}) AND ${visible(uid,'d.a')} AND ${visible(uid,'d.b')}
   ORDER BY (a=${uid} OR b=${uid}) DESC,d.id DESC LIMIT 24`,place,now,now-12500,now-12500).all()).results;
 const {rooms,serviceHosts}=await serviceArea(q,uid,place,now,block);
 if(!rooms.size)return {tickets:[],games,serviceHosts};
 // On the pavement only the owner sees indoor orders, even while crossing the door.
 const scope=place>0?'1':`((t.seat>0 AND t.market=${place}) OR t.shop=${uid})`;
 const orders=(await q(`SELECT t.id,t.shop,t.guest,t.recipe,t.price,t.touched,t.seat,t.seat_rev,t.market,t.sent,
    t.courier IS NOT NULL AS buddy, CASE WHEN t.sent>? THEN t.courier END AS companion,
    CASE WHEN o.id IS NOT NULL THEN 6 ELSE t.stage END AS stage,
    CASE WHEN o.id IS NOT NULL AND t.guest=${uid} THEN t.message ELSE '' END AS note,
    (f.player IS NOT NULL) AS present
   FROM tickets t LEFT JOIN offers o ON o.ticket_id=t.id
    LEFT JOIN footprints f ON f.player=t.guest AND f.touched>=? AND
      ((t.seat=0 AND f.place=t.shop) OR (t.seat>0 AND ${atTable('t','f')}))
   WHERE t.shop IN (${[...rooms.keys()].join(',')}) AND ${scope} AND t.touched>?
    AND ${unlocked('t.shop','t.guest')} AND ${visible(uid,'t.guest')}
    AND ((o.id IS NULL AND t.stage<6 AND (t.seat=0 OR f.player IS NOT NULL))
     OR o.collected>? OR (t.stage=7 AND t.touched>?))
   ORDER BY (o.id IS NULL AND t.stage<6) DESC,t.id DESC LIMIT 72`,
   now-returnMs,now-12500,now-orderWindow,now-12000,now-9000).all()).results;
 const tickets=[];
 for(const {recipe,seat_rev,market,buddy,companion,...t} of orders.reverse()){
   const room=rooms.get(t.shop),patio=t.seat>0;
   if(patio&&(room.slot!==Math.floor(t.seat/1000)||room.market!==market||room.rev!==seat_rev))continue;
   tickets.push({...t,...JSON.parse(recipe),patio,via:buddy?'buddy':'hand',hostHere:room.hostHere,hostInside:room.hostInside,
     ...(companion&&t.stage!==7?{pet:JSON.parse(companion)}:{})});
 }
 return {tickets,games,serviceHosts};
}
// The worker resolves both the public lot and the exact chair from the saved
// plan. Neither the host nor the customer supplies delivery coordinates.
async function counterOrder(q,uid,b,now,me,changed){
 const {op,place,session}=b,fresh=now-12500;
 const owner=place>0?place:num(b.shop),host=uid===owner;
 const room=await q(`SELECT p.face,${shopRank('p.id')} AS rank, v.layout,COALESCE(v.rev,0) AS rev
    FROM players p LEFT JOIN terraces v ON v.shop=p.id WHERE p.id=? AND p.is_open=1
    AND p.suspended=0 AND ${visible(uid,owner)}`,owner).first();
 if(!room)fail('This shop is unavailable.',409);
 const shop=profile(room),{market,slot,center}=address(room.rank);
 if(place<=0&&place!==market)fail('Visit the right block first.',409);
 const id=op==='order'?0:num(b.id);
 const ticket=id?await q('SELECT * FROM tickets WHERE id=? AND shop=? AND (shop=? OR guest=?)',id,owner,uid,uid).first():null;
 if(id&&!ticket)fail('That ticket belongs to another traveler.',403);
 const seat=ticket?ticket.seat:place<=0?me.seat:0,patio=seat>0;
 if((patio||place<=0)&&b.shop!==owner)fail('Choose the matching shop.');
 if(!host&&patio!==(place<=0))fail('Return to the right seat or counter.',409);
 if(patio){
   if(Math.floor(seat/1000)!==slot||ticket&&(ticket.seat_rev!==room.rev||ticket.market!==market))fail('This patio has changed.',409);
   if(!host&&(me.seat!==seat||me.patio!==owner||me.seat_rev!==room.rev))fail('Sit at the right patio first.',409);
 }else if(place<=0&&!(host&&op==='cancel'))fail('Come inside to use the counter.',409);
 const live=`EXISTS(SELECT 1 FROM players p LEFT JOIN terraces v ON v.shop=p.id
   WHERE p.id=${owner} AND p.is_open=1 AND p.suspended=0 ${patio?'AND COALESCE(v.rev,0)='+room.rev+' AND '+shopRank('p.id')+'='+room.rank:''})`;
 const base=`t.shop=${owner} AND t.touched>${now-orderWindow} AND ${unsold} AND t.stage<6 AND ${reservation('t',fresh)}`;
 // Every write rechecks the initiating session as well as the other party.
 const mine=`EXISTS(SELECT 1 FROM footprints me WHERE me.player=${uid} AND me.session=? AND me.place=${place} AND me.touched>=${fresh}
   ${patio&&!host?'AND me.patio='+owner+' AND me.seat='+seat+' AND me.seat_rev='+room.rev:''})`;
 const serving=`EXISTS(SELECT 1 FROM footprints h WHERE h.player=${owner} AND h.touched>=${fresh} AND
   (h.place=${owner}${patio?' OR (h.place='+market+' AND abs(h.x-'+center+')<=320)':''}))`;
 const guestHere=patio?'1':`EXISTS(SELECT 1 FROM footprints g WHERE g.player=t.guest AND g.place=t.shop AND g.touched>=${fresh})`;
 const available=`${base} AND ${live} AND ${unlocked('t.shop','t.guest')} AND ${guestHere} AND ${serving} AND ${mine}`;
 if(op==='order'&&shop.boutique)fail('Use a mannequin to shop for clothes.',409);
 if(op==='order'&&!host){
   if(!Array.isArray(b.picks)||b.picks.length!==3)fail('Finish choosing your recipe.');
   const recipe={picks:b.picks.map(n=>num(n,0,3)),color:color(b.color),kind:shop.kind};
   await changed(q(`INSERT INTO tickets(shop,guest,recipe,touched,seat,seat_rev,market,seat_visit) SELECT ?,?,?,?,?,?,?,(SELECT seat_visit FROM footprints WHERE player=${uid})
    WHERE ${live} AND ${mine} AND ${serving} AND ${visible(uid,owner)}
    AND NOT EXISTS(SELECT 1 FROM tickets t WHERE ${base} AND t.guest=${uid})
    AND (SELECT count(*) FROM tickets t WHERE ${base} AND ${visible(owner,'t.guest')})<6`,
    owner,uid,JSON.stringify(recipe),now,seat,patio?room.rev:0,patio?market:0,session),
    'The shopkeeper is away, the queue is full, or you already have a ticket.');
 }else if(op==='cancel'){
   await changed(q(`UPDATE tickets AS t SET stage=7,touched=? WHERE t.id=? AND ${base} AND (t.shop=? OR t.guest=?) AND ${mine}`,now,id,uid,uid,session));
 }else if(op==='collect'&&!host){
   const r=JSON.parse(ticket.recipe);
   const title=({cafe:['Latte','Mocha','Matcha','Chai'],bakery:['Cupcake','Donut','Cake slice','Cookie'],florist:['Rose bouquet','Daisies','Tulip bouquet','Sunflowers']})[r.kind][r.picks[0]];
   const gift={...r,title,seal:['heart','leaf','star','moon'][r.picks[2]],note:ticket.message,shop:shop.name};
   await changed(q(`INSERT INTO offers(seller,gift,price,posted,payer,recipient,sold,collected,ticket_id)
     SELECT t.shop,?,t.price,?,t.guest,t.guest,?,?,t.id FROM tickets t
     WHERE t.id=? AND t.guest=? AND t.stage=5 AND ${available} AND (t.courier IS NULL OR t.sent<=?) AND (t.price=0 OR ${funds(uid)}>=t.price)`,
     JSON.stringify(gift),now,now,now,id,uid,session,now-deliveryMs),'The order is still on its way, the host left, or you need another stamp.');
   return showItem(await q('SELECT * FROM offers WHERE ticket_id=?',id).first(),uid);
 }else if(host&&['accept','step','hand'].includes(op)){
   const buddy=op==='hand'&&token(b.via??'hand',['buddy','hand'])==='buddy';
   if(buddy&&!patio)fail('Companions deliver to outdoor tables.');
   let near='1';
   if(patio&&!buddy&&op!=='step'){
     if(place!==market)fail('Walk outside to the table first.',409);
     const items=room.layout?JSON.parse(room.layout).items:firstPatio;
     const chair=items.find(o=>o.id+slot*1000===seat&&terraceSeats.includes(o.k));
     if(!chair)fail('That chair has moved.',409);
     const x=slot*444+chair.x,y=chair.y;
     near=`EXISTS(SELECT 1 FROM footprints h WHERE h.player=${uid} AND h.place=${market}
       AND (h.x-${x})*(h.x-${x})+(h.y-${y})*(h.y-${y})<=25600)`;
   }else if(place!==owner)fail('Return to the counter first.',409);
   if(op==='accept'){
     await changed(q(`UPDATE tickets AS t SET stage=1,touched=? WHERE t.id=? AND ${available} AND ${near} AND t.stage=0
      AND NOT EXISTS(SELECT 1 FROM tickets j WHERE j.shop=${uid} AND j.stage BETWEEN 1 AND 4 AND j.touched>? AND ${unlocked(uid,'j.guest')} AND ${reservation('j',fresh)})`,
      now,id,session,now-orderWindow),'Finish your current order and move closer to the guest.');
   }else if(op==='step'){
     await changed(q(`UPDATE tickets AS t SET stage=stage+1,touched=? WHERE t.id=? AND ${available} AND t.stage=?`,
      now,id,session,num(b.step,1,3)),'This step changed or your guest stepped out.');
   }else{
     const free=buddy?`NOT ${inFlight(uid,now)} AND NOT EXISTS(
       SELECT 1 FROM playdates d JOIN footprints a ON a.player=d.a AND a.place=d.place
       JOIN footprints b ON b.player=d.b AND b.place=d.place
       WHERE (d.a=${uid} OR d.b=${uid}) AND d.expires>${now} AND a.touched>=${fresh} AND b.touched>=${fresh})`:'1';
     await changed(q(`UPDATE tickets AS t SET stage=5,price=?,message=?,touched=?,sent=?,courier=?
       WHERE t.id=? AND ${available} AND ${near} AND ${free} AND t.stage=4`,
      num(b.price,0,1),words(b.note??'',120),now,now,buddy?me.companion:null,id,session),
      buddy?'Check on your guest and wait until your companion is free.':'Move closer to your guest and check the order is ready.');
   }
 }else fail('That action belongs to the other traveler.',403);
}
async function serve(q,uid,b,now){
 const op=b.op,place=num(b.place,-9999900,1e9),fresh=now-12500;
 if(typeof b.session!=='string'||!/^[a-f0-9-]{36}$/.test(b.session))fail('Join live first.');
 const here=id=>`EXISTS(SELECT 1 FROM footprints z JOIN players k ON k.id=z.player
    WHERE z.player=${id} AND z.place=${place} AND z.touched>=${fresh} AND k.suspended=0)`;
 const me=await q(`SELECT touched,seat,patio,seat_rev,companion FROM footprints WHERE player=? AND session=? AND place=? AND touched>=?`,uid,b.session,place,fresh).first();
 if(!me)fail('Join live in this area first.',409);
 const room=place>0?await q(`SELECT face FROM players WHERE id=? AND is_open=1 AND suspended=0 AND ${visible(uid,place)}`,place).first():null;
 if(place>0&&!room)fail('The shop closed.',409);
 const changed=async(stmt,msg='That ticket changed. Check the counter again.')=>{
   if(!(await stmt.run()).meta.changes)fail(msg,409)
 };
 const opId=()=>num(b.id);
 // Session was checked above. Only current integer player and room IDs enter SQL expressions.
 const mine=here(uid);
 const stillHere=other=>`${mine} AND ${here(other)} AND ${visible(uid,other)}`;
 let receipt;
 if(op==='invite'){
  const to=num(b.to),game=token(b.game,['ball','chase','dance']);
  if(to===uid)fail('Pick another player.');
  await changed(q(`INSERT INTO playdates(place,a,b,game,expires) SELECT ?,?,?,?,?
    WHERE ${stillHere(to)} AND NOT ${inFlight(uid,now)} AND NOT ${inFlight(to,now)} AND NOT EXISTS(SELECT 1 FROM playdates d WHERE d.expires>? AND d.place=${place}
     AND (a IN (${uid},${to}) OR b IN (${uid},${to})) AND ${here('d.a')} AND ${here('d.b')} AND ${visible('d.a','d.b')})`,
    place,uid,to,game,now+35000,now),'That companion is busy or has moved on.');
 }else if(op==='play'){
   await changed(q(`UPDATE playdates AS d SET start=?,expires=? WHERE id=? AND place=? AND b=? AND start=0 AND expires>? AND ${stillHere('d.a')} AND NOT ${inFlight('d.a',now)} AND NOT ${inFlight(uid,now)}`,
    now,now+16000,opId(),place,uid,now),'This invitation expired.');
 }else if(op==='stop'){
   await changed(q(`DELETE FROM playdates WHERE id=? AND place=? AND (a=? OR b=?)`,opId(),place,uid,uid),'The playdate has ended.');
 }else{
   receipt=await counterOrder(q,uid,b,now,me,changed);
 }
 return {uid,now,receipt,...await shared(q,uid,place,now)};
}

// Fixtures are bottom-centred on the 1400 by 900 interior. No markup or arbitrary assets cross the wire.
const sitTypes='chair stool booth cushionSeat armchair pouf sofa'.split(' ');
const tableTypes='bistro dining lowtable sidetable desk'.split(' ');
const fixtures=[...props,'special',...'bloom boat luna pine shroom wish stone sun'.split(' '),...sitTypes,...tableTypes,...'teacart recordbox gameboard guestbook cookiejar catbed teaSet stringlight chalkboard'.split(' ')];
function safeRoom(d){
 if(!d||!Array.isArray(d.items)||d.items.length>72)fail('Use at most 72 furnishings.');
 const result={pattern:token(d.pattern,['plank','tile','check','stone']),view:token(d.view,['night','sunset','snow','rain','day'])};
 for(const k of ['wood','accent','wall','trim','floor','rug'])result[k]=color(d[k]);
 for(const k of ['plants','lights','rugOn','stock'])result[k]=d[k]!==false;
 for(const k of ['clockOn','signOn','crates','windows','machine','pendants','backbar'])if(k in d)result[k]=d[k]!==false;
 for(const [k,min,max] of [['cx',-208,208],['cy',-40,94],['cs',65,112]])if(k in d)result[k]=num(d[k],min,max);
 const ids=new Set();
 result.items=d.items.map(o=>{
   if(!o||ids.has(o.id))fail('Choose distinct pieces.');ids.add(o.id);
   let extra={};
   if(o.k==='special'){
    if(!Array.isArray(o.picks)||o.picks.length!==3)fail('Choose a valid sample.');
    extra={kind:token(o.kind,kinds),picks:o.picks.map(i=>num(i,0,3))};
   }
   return {...extra,id:num(o.id,1,1e8),k:token(o.k,fixtures),x:num(o.x,0,1400),y:num(o.y,0,900),r:num(o.r,-180,180),
     a:color(o.a),b:color(o.b),size:num(o.size,25,225),flip:!!o.flip,lock:!!o.lock,lit:o.lit!==false,z:num(o.z,-900,900)};
 });
 return result;
}
const initialSeats=[{id:1,x:222,y:657,k:'bistro'},{id:2,x:108,y:621,k:'chair'},{id:3,x:336,y:621,k:'chair'},
 {id:4,x:1178,y:657,k:'bistro'},{id:5,x:1064,y:621,k:'chair'},{id:6,x:1292,y:621,k:'chair'}];
// Each outdoor chair has a small local ID. On a block it is addressed by
// slot * 1000 + id. The shop and revision are still checked separately.
const frontSlots=[5,4,6,1,9,0,10,8];
const terraceSeats=[...sitTypes,'deckchair'],terraceTables=[...tableTypes,'patioTable'];
const terracePieces=[...fixtures.filter(k=>k!=='special'),...'parasol flowerbox cobblelamp hedge birdbath bicycle deckchair patioTable pennants sandwich'.split(' ')];
const firstPatio=[{id:1,x:142,y:611,k:'bistro'},{id:2,x:64,y:584,k:'chair'},{id:3,x:220,y:584,k:'chair'}];
function safeFront(d){
 if(!d||!Array.isArray(d.items)||d.items.length>28)fail('Use at most 28 outdoor pieces.');
 const result={title:words(d.title,22),caption:words(d.caption,36),emblem:token(d.emblem,seals),sign:token(d.sign,['arch','board','oval','marquee'])};
 for(const k of ['wood','wall','awning','trim','ink','sash','entry','paving'])result[k]=color(d[k]);
 for(const k of ['stripe','lights','plant'])result[k]=!!d[k];
 for(const k of ['roof','pane','glass','display','door','shade','font','garland','ground'])result[k]=num(d[k],0,3);
 const ids=new Set();
 result.items=d.items.map(o=>{
   if(!o||ids.has(o.id))fail('Choose distinct pieces.');ids.add(o.id);
   const k=token(o.k,terracePieces),grounded=terraceSeats.includes(k)||terraceTables.includes(k);
   return {id:num(o.id,1,999),k,x:num(o.x,0,444),y:num(o.y,grounded?535:200,746),r:num(o.r,-180,180),
     a:color(o.a),b:color(o.b),size:num(o.size,35,140),flip:!!o.flip,lock:!!o.lock,lit:o.lit!==false,z:num(o.z,-300,300)};
 });
 return result;
}
const shopRank=id=>`(SELECT count(*) FROM players WHERE is_open=1 AND suspended=0 AND id<${id})`;
async function blockRows(q,uid,lane,full=false){
 const detail=full?`p.face, t.layout, (SELECT count(*) FROM offers WHERE seller=p.id AND ${stock}) AS stock,`:'';
 return (await q(`SELECT p.id,${detail} COALESCE(t.rev,0) AS rev, ${visible(uid,'p.id')} AS allowed,
   h.touched AS hostStamp,h.place AS hostPlace,h.x AS hostX
   FROM players p LEFT JOIN terraces t ON t.shop=p.id LEFT JOIN footprints h ON h.player=p.id WHERE p.is_open=1 AND p.suspended=0
   ORDER BY p.id ASC LIMIT ? OFFSET ?`,full?9:8,lane*8).all()).results;
}
async function design(q,uid,b){
 const outside=b.action==='front'||b.action==='buildFront';
 const write=b.action==='design'||b.action==='buildFront';
 const owner=num(write?(b.shop??uid):b.shop),source=outside?'terraces':'parlors';
 if(write&&uid!==owner)fail('Only the shopkeeper can change this design.',403);
 const row=await q(`SELECT p.face, ${outside?shopRank('p.id'):'0'} AS rank, t.layout, COALESCE(t.rev,0) AS rev
   FROM players p LEFT JOIN ${source} t ON t.shop=p.id
   WHERE p.id=? AND p.is_open=1 AND p.suspended=0 AND ${visible(uid,owner)}`,owner).first();
 if(!row)fail('This shop is closed.',404);
 const rev=row.rev,location=outside?{homeLane:Math.floor(row.rank/8)}:{};
 if(!write)return {layout:row.layout?JSON.parse(row.layout):null,rev,shop:profile(row),...location};
 if(b.rev!==rev)fail('Your shop has a newer design. Reopen the editor to see it.',409);
 const layout=outside?safeFront(b.layout):safeRoom(b.layout);
 const saved=await q(`INSERT INTO ${source} (shop,rev,layout) VALUES(?,?,?) ON CONFLICT(shop) DO UPDATE SET
    layout=excluded.layout,rev=excluded.rev WHERE ${source}.rev=? RETURNING rev`,uid,rev+1,JSON.stringify(layout),rev).first();
 if(!saved)fail('Another tab just updated this design. Reopen the editor.',409);
 return {layout,rev:saved.rev,...location};
}
// Positive room keys are interiors, negative owner IDs are player patios.
// Town terraces use a separate range, distinct for each block and door.
const patioKey=(place,owner)=>owner<0?-1000000000000+place+owner:-owner;
const vacant=(slot,count)=>slot>=0&&slot<=10&&(!frontSlots.includes(slot)||frontSlots.indexOf(slot)>=count);
function validPatio(fp,fronts){
 if(!fp.seat||!fp.patio)return false;
 const slot=Math.floor(fp.seat/1000);
 if(fp.patio<0)return vacant(slot,fronts.length)&&fp.patio===-101-slot&&fp.seat_rev===0;
 const entry=fronts[frontSlots.indexOf(slot)];
 return entry?.[0]===fp.patio&&entry[1]===fp.seat_rev;
}
const handBack=`CASE WHEN holding IS NOT NULL THEN json_set(holding,'$.table',json('false')) END`;
const release=`UPDATE footprints SET seat=0,patio=0,circle=0,holding=${handBack}`;
function tableFor(o,items,patio=false){
 let circle=0,r=patio?124:251;
 const types=patio?terraceTables:tableTypes;
 for(const t of items.filter(i=>types.includes(i.k))){
  const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<r){circle=t.id;r=d}
 }
 return circle;
}
async function tableInfo(q,uid,place,now,fp,known){
 const patio=place<=0&&place%100===0;
 if(place<=0&&!patio)return {};
 const plan=patio?null:await q('SELECT rev, CASE WHEN rev<>? THEN layout END AS plan FROM parlors WHERE shop=?',known??-1,place).first();
 const rev=patio?fp.seat_rev:plan?.rev||0,seat=fp.seat_rev===rev?fp.seat:0,circle=seat?fp.circle:0;
 const room=patio?patioKey(place,fp.patio):place;
 const info={seat,circle,holding:fp.holding?JSON.parse(fp.holding):null,conversation:[],match:null};
 if(patio){info.patio=seat?fp.patio:0;info.patioRev=seat?rev:0}
 else{
  info.rev=rev;
  if(rev!==known)info.layout=plan?.plan?JSON.parse(plan.plan):null;
 }
 if(!seat)return info;
 info.conversation=(await q(`SELECT n.id,n.player,n.body,n.at FROM table_notes n JOIN players p ON p.id=n.player
   WHERE shop=? AND rev=? AND circle=? AND at>? AND p.suspended=0 AND ${visible(uid,'n.player')} ORDER BY n.id DESC LIMIT 24`,
   room,rev,circle,now-180000).all()).results.reverse();
 info.match=await q(`SELECT board,first,second,at FROM table_rounds WHERE shop=? AND rev=? AND circle=? AND at>?
  AND ${visible(uid,'table_rounds.first')} AND ${visible(uid,'table_rounds.second')}`,room,rev,circle,now-180000).first();
 return info;
}
function finished(board){
 return !board.includes('-')||['012','345','678','036','147','258','048','246'].some(([i,j,k])=>board[i]!=='-'&&board[i]===board[j]&&board[j]===board[k]);
}
async function lounge(q,uid,b,now){
 const place=num(b.place,-9999900,1e9),patio=place<=0,op=b.op;
 if(patio&&place%100!==0)fail('Choose a market block.');
 if(typeof b.session!=='string')fail('Go live first.');
 const owner=patio?num(b.shop,-111,1e9):place;
 const shop=patio?patioKey(place,owner):place;
 const fresh=now-12500,who=[uid,b.session,place,fresh],where=`player=? AND session=? AND place=? AND touched>=?`;
 const read=()=>q(`SELECT seat,seat_rev,circle,holding,said,patio FROM footprints WHERE ${where}`,...who).first();
 const fp=await read();if(!fp)fail('Join live here first.',409);
 const write=async(stmt,msg='This seat changed. Please try again.')=>{if(!(await stmt.run()).meta.changes)fail(msg,409)};
 if(op==='stand'){
   await write(q(`${release} WHERE ${where}`,...who));
   const result=await read();if(!result)fail('You left the table.',409);
   return {now,...await tableInfo(q,uid,place,now,result,Number.isSafeInteger(b.rev)?b.rev:0)};
 }
 let offset=0,plan=null,valid='1';
 if(owner>0){
   const source=patio?'terraces':'parlors';
   plan=await q(`SELECT ${patio?shopRank('p.id'):'0'} AS rank,t.rev,t.layout
     FROM players p LEFT JOIN ${source} t ON t.shop=p.id
     WHERE p.id=? AND p.is_open=1 AND p.suspended=0 AND ${visible(uid,owner)}`,owner).first();
   if(!plan)fail('This shop is closed.',404);
   if(patio){
     if(Math.floor(plan.rank/8)!==-place/100)fail('This shop moved to another block.',409);
     offset=frontSlots[plan.rank%8]*1000;
   }
   valid=`EXISTS(SELECT 1 FROM players p LEFT JOIN ${source} t ON p.id=t.shop
    WHERE p.id=${owner} AND p.is_open=1 AND p.suspended=0 AND ${visible(uid,owner)}
     AND COALESCE(t.rev,0)=${plan.rev||0}${patio?' AND '+shopRank('p.id')+'='+plan.rank:''})`;
 }else if(owner<0){
   const slot=-101-owner;
   if(!vacant(slot,0))fail('Choose a town patio.');
   offset=slot*1000;
   if(frontSlots.includes(slot)){
     valid=`(SELECT count(*) FROM players WHERE is_open=1 AND suspended=0)<=${-place/100*8+frontSlots.indexOf(slot)}`;
     if(!await q(`SELECT 1 WHERE ${valid}`).first())fail('This patio changed.',409);
   }
 }else if(fp.seat||op==='seat')fail('Choose the correct patio.',409);
 const rev=plan?.rev||0,patioId=patio?owner:0;
 const current=fp.seat&&fp.seat_rev===rev&&fp.patio===patioId&&(!patio||Math.floor(fp.seat/1000)*1000===offset);
 if(patio&&op!=='seat'&&fp.seat&&(!current||b.rev!==rev))fail('This patio changed.',409);
 if(op==='seat'){
   if(b.rev!==rev)fail('The shopkeeper changed the layout.',409);
   const items=plan?.layout?JSON.parse(plan.layout).items:patio?firstPatio:initialSeats;
   const o=items.find(x=>x.id+offset===b.id&&(patio?terraceSeats:sitTypes).includes(x.k));if(!o)fail('Choose a chair.');
   const table=tableFor(o,items,patio);
   await write(q(`UPDATE footprints SET seat=?,seat_rev=?,circle=?,patio=?,seat_visit=hex(randomblob(16)),dx=0,dy=0,holding=${handBack} WHERE ${where}
     AND ${valid} AND NOT EXISTS(SELECT 1 FROM footprints f WHERE f.place=? AND f.patio=? AND f.seat=? AND f.seat_rev=? AND f.player<>? AND f.touched>=?)`,
     b.id,rev,table?table+offset:0,patioId,...who,place,patioId,b.id,rev,uid,fresh),'That seat is taken or has moved. Pick another chair.');
 }else if(op==='talk'){
   if(!current)fail('Sit down to chat.');
   const body=words(b.text,88,true);
   await write(q(`INSERT INTO table_notes (shop,rev,circle,player,body,at)
    SELECT ?,seat_rev,circle,player,?,? FROM footprints WHERE ${where} AND seat=? AND seat_rev=? AND patio=? AND ${valid}
     AND NOT EXISTS(SELECT 1 FROM table_notes n WHERE n.shop=? AND n.player=? AND n.at>?)`,
    shop,body,now,...who,fp.seat,rev,patioId,shop,uid,now-1600),'Give others a moment before sending again.');
 }else if(op==='mark'){
   if(!current)fail('Sit down to play.');
   const slot=num(b.slot,0,8);
   const last=await q('SELECT * FROM table_rounds WHERE shop=? AND circle=?',shop,fp.circle).first();
   const reset=!last||last.rev!==rev||last.at<now-180000||finished(last.board);
   let {first,second,board}=reset?{first:uid,second:0,board:'---------'}:last;
   if((b.at||0)!==(last?.at||0)&&!reset)fail('The board changed. Try again.',409);
   if(board[slot]!=='-')fail('That square is taken.');
   const turn=board.replaceAll('-','').length%2;
   if(!turn&&first!==uid||turn&&(uid===first||second&&second!==uid))fail('Wait for the other player.');
   if(turn)second=uid;
   if(!reset&&!await q(`SELECT 1 FROM footprints f WHERE f.place=? AND f.patio=? AND f.circle=? AND f.seat_rev=? AND f.seat>0 AND f.player=? AND f.touched>=? AND ${visible(uid,'f.player')}`,place,patioId,fp.circle,rev,turn?first:second,fresh).first())fail('The other player left the table. Start a new round.');
   board=board.slice(0,slot)+(turn?'O':'X')+board.slice(slot+1);
   await write(q(`INSERT INTO table_rounds(shop,rev,circle,board,first,second,at) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(shop,circle) DO UPDATE SET rev=excluded.rev,board=excluded.board,first=excluded.first,second=excluded.second,at=excluded.at
    WHERE table_rounds.at=?`,shop,rev,fp.circle,board,first,second,Math.max(now,(last?.at||0)+1),last?.at||0),'The board just changed.');
 }else if(op==='reset'){
   if(!current)fail('Choose a seat.');
   await write(q(`DELETE FROM table_rounds WHERE shop=? AND rev=? AND circle=? AND (first=? OR second=? OR NOT EXISTS
    (SELECT 1 FROM footprints f WHERE f.seat_rev=? AND f.place=? AND f.patio=? AND f.circle=? AND f.seat>0 AND f.touched>=? AND f.player IN (table_rounds.first,table_rounds.second) AND ${visible(uid,'f.player')}))`,
    shop,rev,fp.circle,uid,uid,rev,place,patioId,fp.circle,fresh),'This round belongs to other guests.');
 }else if(op==='tray'){
   const items=(await q(`SELECT id,gift FROM offers WHERE recipient=? AND ${visible(uid,'offers.seller')} AND ${visible(uid,'offers.payer')} ORDER BY collected DESC LIMIT 20`,uid).all()).results;
   return {items:items.map(({id,gift})=>{const {kind,title,picks,color}=JSON.parse(gift);return {id,kind,title,picks,color}})}
 }else if(op==='use'){
   let held;
   if(b.id===0)held={kind:'cafe',title:'House chai',picks:[3,0,0],color:'#79b7a9'};
   else if(b.id===-1)held={kind:'bakery',title:'Butter cookie',picks:[3,0,2],color:'#e7a673'};
   else{
    const offer=await q(`SELECT gift FROM offers WHERE id=? AND recipient=? AND ${visible(uid,'offers.seller')} AND ${visible(uid,'offers.payer')}`,num(b.id),uid).first();
    if(!offer)fail('Pick a gift from your tray.');
    const {kind,picks,color,title}=JSON.parse(offer.gift);held={kind,picks,color,title};
   }
   await write(q(`UPDATE footprints SET holding=? WHERE ${where}`,JSON.stringify({...held,left:4,table:false}),...who))
 }else if(op==='put'||op==='clear'||op==='sip'||op==='toast'){
   const h=fp.holding?JSON.parse(fp.holding):null;
   if(!h)fail('Pick something from your tray first.');
   if(op==='put'&&!current)fail('Sit down to set your cup down.');
   if(op==='put')h.table=!h.table;
   if(op==='sip'){h.left--;h.table=false}
   if(op==='toast')h.table=false;
   const act=op==='sip'||op==='toast';
   await write(q(`UPDATE footprints SET holding=?,gesture=CASE WHEN ? THEN ? ELSE gesture END,gestured=CASE WHEN ? THEN ? ELSE gestured END
      WHERE ${where} AND holding=? AND (?=0 OR gesture<>? OR gestured<?)`,h.left&&op!=='clear'?JSON.stringify(h):null,+act,op,+act,now,...who,fp.holding,+act,op,now-450),'Give it a moment.');
 }else fail('Choose an activity.');
 const result=await read();if(!result)fail('You left this shop.',409);
 return {now,...await tableInfo(q,uid,place,now,result,rev)}
}

async function plaza(q,uid,b,now,player){
 const visibleTo=who=>visible(uid,who),fresh=now-12500;
 if(b.action==='directory'){
  const lane=num(b.lane,0,99999);
  const rows=await blockRows(q,uid,lane,true);
  const homeLane=player.is_open?Math.floor((await q(`SELECT ${shopRank(uid)} AS rank`).first()).rank/8):null;
  const crowd=(await q(`SELECT f.place,COUNT(*) AS people FROM footprints f JOIN players visitor ON visitor.id=f.player
    WHERE f.touched>=? AND f.player<>? AND visitor.suspended=0 AND ${visibleTo('f.player')} GROUP BY f.place ORDER BY people DESC LIMIT 80`,fresh,uid).all()).results;
  const candidates=(await q(`SELECT p.id,json_extract(p.face,'$.name') AS name,json_extract(p.face,'$.kind') AS kind,
      ${shopRank('p.id')} AS rank,f.place,f.x
    FROM footprints f JOIN players p ON p.id=f.player
    WHERE f.touched>=? AND (f.place=p.id OR f.place%100=0) AND p.is_open=1 AND p.suspended=0 AND coalesce(json_extract(p.face,'$.boutique'),0)=0 AND ${visibleTo('p.id')}
    ORDER BY f.touched DESC LIMIT 80`,fresh).all()).results;
  const hosts=candidates.flatMap(({rank,x,place,...h})=>{
    const spot=address(rank);
    if(place!==h.id&&(place!==spot.market||Math.abs(x-spot.center)>320))return [];
    return [{...h,lane:Math.floor(rank/8),outside:place!==h.id}]
  }).slice(0,40);
  const own=player.is_open?profile(player):null;
  return {uid,homeLane,personal:own&&{kind:own.kind,name:own.name,awning:own.awning,boutique:!!own.boutique},open:!!player.is_open,hosts,crowd,next:rows.length>8,shops:rows.slice(0,8).map(p=>p.allowed?{id:p.id,shop:profile(p),stock:profile(p).boutique?profile(p).rack.length:p.stock,front:{rev:p.rev,layout:p.layout?JSON.parse(p.layout):null}}:null)};
 }
 if(!/^[a-f0-9-]{36}$/.test(b.session))fail('Return to the square.');
 if(b.action==='depart'){
  await q('DELETE FROM footprints WHERE player=? AND session=?',uid,b.session).run();return {left:true};
 }
 const place=num(b.place,-9999900,1e9);
 const outdoor=place<=0&&place%100===0;
 if(!outdoor&&place<=0&&(place>-101||place< -111))fail('Unknown shop.');
 const x=num(b.x,0,outdoor?4884:1400),y=num(b.y,485,830);
 const dx=num(b.dx,-330,330),dy=num(b.dy,-330,330);
 const [look,pet]=publicLooks(b),tick=num(b.tick);
 if(b.outfit.receipt){
   const piece=await q('SELECT design FROM fashion_sales WHERE id=? AND buyer=?',num(b.outfit.receipt),uid).first();
   if(!piece||piece.design!==JSON.stringify(patternPiece(b.outfit.garment)))fail('Choose a garment from your own collection.',403)
 }
 const say=b.say?words(b.say,88,true):'';
 const act=b.act?token(b.act,['wave','dance','sit','cheer','pet','lantern','bow','heart','jump','bell','chime0','chime1','chime2','chime3','chime4','chime5','chime6','chime7','song0','song1','song2']):'';
 // Interior access is rechecked on each heartbeat. Use server time for message cooldowns.
 const access=place<=0?'1':`EXISTS (SELECT 1 FROM players p WHERE p.id=${place} AND is_open=1 AND suspended=0 AND ${visibleTo('p.id')})`;
 const f='footprints',newChat=`(excluded.said>0 AND ${f}.said<=excluded.touched-3000)`,
   newAct=`(excluded.gestured>0 AND ${f}.gestured<=excluded.touched-420)`;
 const sameSession="footprints.session=excluded.session AND footprints.touched>=excluded.touched-12500";
 const keep="footprints.place=excluded.place AND "+sameSession;
 const updated=await q(`INSERT INTO footprints(player,place,session,tick,x,y,dx,dy,outfit,companion,touched,gesture,gestured,bubble,said)
   SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${access}
   ON CONFLICT(player) DO UPDATE SET place=excluded.place,session=excluded.session,tick=excluded.tick,
   x=excluded.x,y=excluded.y,dx=excluded.dx,dy=excluded.dy,outfit=excluded.outfit,companion=excluded.companion,touched=excluded.touched,
   seat=CASE WHEN ${keep} THEN footprints.seat ELSE 0 END,circle=CASE WHEN ${keep} THEN footprints.circle ELSE 0 END,
   patio=CASE WHEN ${keep} THEN footprints.patio ELSE 0 END,
   holding=CASE WHEN ${keep} THEN footprints.holding WHEN ${sameSession} AND footprints.holding IS NOT NULL
     THEN json_set(footprints.holding,'$.table',json('false')) ELSE NULL END,
   gesture=CASE WHEN ${newAct} THEN excluded.gesture WHEN footprints.place<>excluded.place OR footprints.gestured<excluded.touched-5300 THEN '' ELSE footprints.gesture END,
   gestured=CASE WHEN ${newAct} THEN excluded.gestured ELSE footprints.gestured END,
   bubble=CASE WHEN ${newChat} THEN excluded.bubble WHEN footprints.place<>excluded.place OR footprints.said<excluded.touched-9000 THEN '' ELSE footprints.bubble END,
   said=CASE WHEN ${newChat} THEN excluded.said ELSE footprints.said END
   WHERE ((footprints.session=excluded.session AND footprints.tick<excluded.tick) OR footprints.touched<? OR ?=1)
   AND (footprints.touched<=excluded.touched-220 OR footprints.place<>excluded.place OR ?=1)
   RETURNING said,gestured,seat,seat_rev,circle,holding,patio`,uid,place,b.session,tick,x,y,dx,dy,look,pet,now,act,act?now:0,say,say?now:0,fresh,b.join?1:0,b.join?1:0).first();
 if(!updated){
   const info=await q('SELECT session FROM footprints WHERE player=?',uid).first();
   if(info&&info.session!==b.session)return {replaced:true};
   if(place>0&&!(await q(`SELECT ${access} AS allowed`).first()).allowed)return {closed:true};
   return {retry:true};
 }
 if(b.join||Math.random()<.008){
  await q('DELETE FROM table_notes WHERE id IN (SELECT id FROM table_notes WHERE at<? LIMIT 72)',now-180000).run();
  await q('DELETE FROM table_rounds WHERE at<?',now-180000).run();
  await q('DELETE FROM playdates WHERE id IN (SELECT id FROM playdates WHERE expires<? LIMIT 36)',now).run();
  await q('DELETE FROM tickets WHERE id IN (SELECT id FROM tickets WHERE touched<? LIMIT 36)',now-orderWindow-30000).run();
 }
 if(b.join||Math.random()<.008)await q('DELETE FROM footprints WHERE player IN (SELECT player FROM footprints WHERE touched<? LIMIT 36)',now-60000).run();
 const rows=(await q(`SELECT f.*,p.is_open FROM footprints f JOIN players p ON p.id=f.player
  WHERE f.place=? AND f.touched>=? AND f.player<>? AND p.suspended=0 AND ${visibleTo('f.player')}
  ORDER BY abs(f.x-?)+abs(f.y-?) LIMIT 24`,place,fresh,uid,x,y).all()).results;
 let shelf,rackShop,recentSale;
 if(b.shelf&&place>0){
  const face=profile(await q('SELECT face FROM players WHERE id=?',place).first());
  rackShop=face?.boutique?face:null;
  if(rackShop&&uid===place)recentSale=await q('SELECT id,title,price,sold FROM fashion_sales WHERE seller=? ORDER BY id DESC LIMIT 1',uid).first();
  const list=rackShop?[]:(await q(`SELECT id,gift,payer FROM offers WHERE seller=? AND ${stock} AND (payer IS NULL OR (payer<>? AND ${visibleTo('offers.payer')})) ORDER BY id DESC LIMIT 8`,place,uid).all()).results;
  shelf=list.map(o=>{const g=JSON.parse(o.gift);return {id:o.id,kind:g.kind,picks:g.picks,color:g.color}});
 }
 const sharedFood=value=>{
  if(!value)return null;
  const {kind,picks,color,left,table}=JSON.parse(value);return {kind,picks,color,left,table};
 };
 // Seat IDs are only meaningful against the current owner and slot.
 const block=outdoor?await blockRows(q,uid,-place/100):null;
 const fronts=block?.map(p=>p.allowed?[p.id,p.rev]:null);
 if(outdoor&&updated.seat&&!validPatio(updated,fronts)){
   await q(`${release} WHERE player=? AND session=? AND place=? AND seat=? AND patio=? AND seat_rev=?`,
    uid,b.session,place,updated.seat,updated.patio,updated.seat_rev).run();
   updated.seat=updated.patio=updated.circle=0;
   if(updated.holding)updated.holding=JSON.stringify({...JSON.parse(updated.holding),table:false});
 }
 const loungeState=await tableInfo(q,uid,place,now,updated,Number.isSafeInteger(b.rev)?b.rev:0);
 const seated=r=>{
  if(!outdoor)return {seat:r.seat_rev===loungeState.rev?r.seat:0};
  return validPatio(r,fronts)?{patio:r.patio,patioRev:r.seat_rev,seat:r.seat}:{patio:0,patioRev:0,seat:0};
 };
 return {uid,now,shelf,rackShop,recentSale,fronts,...loungeState,...await shared(q,uid,place,now,block),chatOK:!say||updated.said===now,actOK:!act||updated.gestured===now,players:rows.map(r=>({
  id:r.player,...seated(r),holding:sharedFood(r.holding),x:r.x,y:r.y,dx:r.dx,dy:r.dy,time:r.touched,open:!!r.is_open,
  outfit:JSON.parse(r.outfit),pet:JSON.parse(r.companion),
  act:r.gestured>=now-5300?r.gesture:'',gestured:r.gestured,
  say:r.said>=now-9000?r.bubble:'',said:r.said
 }))};
}

async function game(db,owner,b){
 const query=(sql,...values)=>values.length?db.prepare(sql).bind(...values):db.prepare(sql);
 const first=(...args)=>query(...args).first();
 const run=(...args)=>query(...args).run();
 const all=async(...args)=>(await query(...args).all()).results;
 const now=Date.now(),action=b.action;
 let player=await first('SELECT * FROM players WHERE owner=?',owner);
 if(!player){
   await run('INSERT OR IGNORE INTO players(owner) VALUES(?)',owner);
   player=await first('SELECT * FROM players WHERE owner=?',owner);
 }
 if(player.suspended)fail('This stall is paused for review.',403);
 const uid=player.id;
 if(['directory','move','depart'].includes(action))return plaza(query,uid,b,now,player);
 const mutual=other=>visible(uid,other);
 const available=`p.is_open=1 AND p.suspended=0 AND p.id<>${uid} AND ${mutual('p.id')}`;
 const badge=async()=>first(`SELECT (SELECT count(*) FROM cards c WHERE ${mutual('c.sender')} AND ${mutual('c.receiver')} AND
 ((receiver=${uid} AND sent>last_seen) OR (sender=${uid} AND answered>last_seen))) AS unread,
 (SELECT count(*) FROM offers WHERE seller=${uid} AND sold>last_seen) AS sales FROM players WHERE id=${uid}`);
 if(action==='pulse')return badge();
 if(action==='fashion')return boutique(db,query,uid,b,now,player);
 if(action==='layout'||action==='front')return design(query,uid,b);
 if(!['home','mailbox','album','visit','random'].includes(action)){
   const edits=await first(`INSERT INTO rate_counts(player,window_start,edits) VALUES(?,?,1)
     ON CONFLICT(player) DO UPDATE SET edits=CASE WHEN window_start<? THEN 1 ELSE edits+1 END,window_start=CASE WHEN window_start<? THEN ? ELSE window_start END RETURNING edits`,action==='serve'||action==='lounge'?-uid:uid,now,now-60000,now-60000,now);
   if(edits.edits>(action==='serve'||action==='lounge'?100:24))fail('Pause for a minute, then try again.',429);
 }
 // Look up public window displays only. No traveler identity or purchase history is queried.
 if(action==='findFashion'){
   const design=JSON.stringify(patternPiece(b.design));
   const matches=await all(`SELECT p.id,json_extract(p.face,'$.name') AS brand,json_extract(r.value,'$.name') AS title,
    json_extract(r.value,'$.price') AS price,json_extract(r.value,'$.sku') AS sku
    FROM players p,json_each(p.face,'$.rack') r WHERE ${available} AND json_extract(p.face,'$.boutique')=1
    AND json_extract(r.value,'$.design')=json(?) ORDER BY price,p.id LIMIT 8`,design);
   return {matches}
 }
 if(['buyFashion','openBoutique','restoreShop'].includes(action))return boutique(db,query,uid,b,now,player);
 if(action==='design'||action==='buildFront')return design(query,uid,b);
 if(action==='lounge')return lounge(query,uid,b,now);
 if(action==='serve')return serve(query,uid,b,now);
 let target,receipt,empty=false;
 switch(action){
 case 'home':case 'album':case 'mailbox':break;
 case 'publish':{
   const shop=storefront(b.shop);
   await run('UPDATE players SET face=?, is_open=1, mail=?,prior_shop=NULL WHERE id=?',JSON.stringify(shop),b.mail===true?1:0,uid);break;
 }
 case 'close':
   await run('UPDATE players SET is_open=0,mail=0 WHERE id=?',uid);
   await run(`${release} WHERE patio=?`,uid);
   await run('DELETE FROM tickets WHERE shop=?',uid);break;
 case 'post':{
   if(!player.is_open)fail('Open your shop first.');
   if(profile(player)?.boutique)fail('Switch back from your boutique to stock the shelf.',409);
   const gift={...product(b.gift),shop:profile(player).name};
   const added=await run(`INSERT INTO offers(seller,gift,price,posted)
   SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM offers WHERE seller=${uid} AND ${stock})<8
    AND (SELECT COUNT(*) FROM offers WHERE seller=${uid} AND ticket_id IS NULL AND posted>?)<50`,uid,JSON.stringify(gift),num(b.price,0,1),now,now-3600000);
   if(!added.meta.changes)fail('Eight items fit on your shelf. You can post 50 per hour.');
   break;
 }
 case 'withdraw':
   if(!(await run(`UPDATE offers SET withdrawn=1 WHERE seller=? AND id=? AND ${stock} AND payer IS NULL`,uid,num(b.id))).meta.changes)fail('This item is already gone.');
   break;
 case 'random':{
   const skip=b.skip?num(b.skip):0;
   const kind=b.kind?token(b.kind,[...kinds,'boutique']):'';
   const row=await first(`SELECT p.id,coalesce(json_array_length(p.face,'$.rack'),(SELECT count(*) FROM offers WHERE seller=p.id AND ${stock})) AS n FROM players p
    LEFT JOIN visits v ON v.visitor=${uid} AND v.shop=p.id
    WHERE ${available} AND p.id<>? AND (?='' OR CASE WHEN json_extract(p.face,'$.boutique')=1 THEN 'boutique' ELSE json_extract(p.face,'$.kind') END=?)
    ORDER BY (n>0) DESC,(v.first_seen IS NULL) DESC,random() LIMIT 1`,skip,kind,kind);
   if(row)target=row.id;else empty=true;
   break;
 }
 case 'visit':target=num(b.shop);break;
 case 'save':{
   target=num(b.shop);
   await run('UPDATE visits SET saved=? WHERE visitor=? AND shop=?',b.saved?1:0,uid,target);break;
 }
 // A conditional update assigns the item. Both balances derive from that row.
 case 'buy':case 'sponsor':{
   const donate=action==='sponsor';
   const note=donate?(words(b.note,120)||'A little gift for whoever comes next.'):'';
   const acquired=await first(`UPDATE offers SET payer=COALESCE(payer,${uid}),sold=COALESCE(sold,?),
     recipient=${donate?'NULL':uid},collected=${donate?'NULL':'?'},dedication=${donate?'?':'dedication'}
     WHERE id=? AND ${stock} AND seller IN (SELECT p.id FROM players p WHERE ${available} AND coalesce(json_extract(p.face,'$.boutique'),0)=0)
     AND EXISTS(SELECT 1 FROM visits WHERE visitor=${uid} AND shop=offers.seller)
     AND (payer IS NULL OR (payer<>${uid} AND ${mutual('offers.payer')}))
     AND (payer IS NOT NULL OR price=0 OR ${funds(uid)}>=price)
     AND ${donate?'price=1 AND payer IS NULL':'1'} RETURNING *`,now,donate?note:now,num(b.id));
   if(!acquired)fail('That offer has changed or you’re out of stamps. Refresh the shop.',409);
   target=acquired.seller;receipt=showItem(acquired,uid);break;
 }
 case 'write':{
   target=num(b.shop);
   const message=words(b.text,160,true);
   const res=await run(`INSERT INTO cards(sender,receiver,body,seal,sent)
     SELECT ?,p.id,?,?,? FROM players p JOIN visits v ON v.shop=p.id AND v.visitor=${uid}
     WHERE p.id=? AND ${available} AND p.mail=1
     AND (SELECT COUNT(*) FROM cards WHERE sender=${uid} AND sent>?)<15
     AND NOT EXISTS(SELECT 1 FROM cards WHERE sender=${uid} AND receiver=p.id AND sent>? AND answer IS NULL)`,
     uid,message,token(b.seal,seals),now,target,now-3600000,now-86400000);
   if(!res.meta.changes)fail('You can leave one unanswered postcard per shop each day and send 15 per hour. The mailbox may also be closed.');
   break;
 }
 case 'reply':
   if(!(await run(`UPDATE cards SET answer=?,answered=? WHERE id=? AND receiver=${uid} AND answer IS NULL AND ${mutual('cards.sender')}`,words(b.text,160,true),now,num(b.id))).meta.changes)fail('This postcard can no longer be answered.');
   break;
 case 'unblock':
   await run('DELETE FROM blocks WHERE actor=? AND target=?',uid,num(b.shop));break;
 case 'block':case 'report':{
   const id=num(b.shop);
   if(id===uid)fail('Choose another shop.');
   const person=await first(`SELECT * FROM players p WHERE id=? AND (p.is_open=1 OR EXISTS(SELECT 1 FROM footprints a JOIN footprints z ON z.place=a.place WHERE a.player=${uid} AND z.player=p.id AND z.touched>${now-90000}) OR EXISTS(SELECT 1 FROM cards WHERE sender=${uid} AND receiver=p.id OR receiver=${uid} AND sender=p.id) OR EXISTS(SELECT 1 FROM offers WHERE recipient=${uid} AND payer=p.id))`,id);
   if(!person)fail('This player is no longer available.');
   if(action==='report'){
     const reason=token(b.reason,['contact','abuse','spam','other']);
     const mail=await all('SELECT * FROM cards WHERE (sender=? AND receiver=?) OR (receiver=? AND sender=?) ORDER BY id DESC LIMIT 10',uid,id,uid,id);
     const merchandise=await all('SELECT * FROM offers WHERE (seller=? AND (recipient=? OR recipient IS NULL)) OR (payer=? AND recipient=?) ORDER BY id DESC LIMIT 12',id,uid,id,uid);
     await run('INSERT OR IGNORE INTO reports VALUES(?,?,?,?,?)',uid,id,reason,now,JSON.stringify({shop:profile(person),front:person.is_open?await first('SELECT layout FROM terraces WHERE shop=?',id):null,mail,merchandise,table:await all('SELECT n.body,n.at FROM table_notes n JOIN footprints f ON n.shop=CASE WHEN f.patio>0 THEN -f.patio WHEN f.patio<0 THEN -1000000000000+f.place+f.patio ELSE f.place END AND n.rev=f.seat_rev AND n.circle=f.circle WHERE f.player=? AND f.seat>0 AND n.player=? AND n.at>? ORDER BY n.id DESC LIMIT 8',uid,id,now-180000),street:await first('SELECT bubble,said,gesture,place FROM footprints WHERE player=? AND touched>?',id,now-90000)}));
   }
   await run('INSERT OR IGNORE INTO blocks VALUES(?,?)',uid,id);
   await run(`${release} WHERE (player=? AND patio=?) OR (player=? AND patio=?)`,uid,id,id,uid);
   await run('DELETE FROM playdates WHERE a=? AND b=? OR a=? AND b=?',uid,id,id,uid);
   await run('DELETE FROM tickets WHERE shop=? AND guest=? OR shop=? AND guest=?',uid,id,id,uid);break;
 }
 default:fail('Unknown action.');
 }
 const items=rows=>rows.map(o=>showItem(o,uid));
 let door=null;
 if(target){
   const p=await first(`SELECT id,face,mail FROM players p WHERE id=? AND ${available}`,target);
   if(p){
     const stamp=await first(`INSERT INTO visits(visitor,shop,first_seen,last_seen) VALUES(?,?,?,?)
         ON CONFLICT(visitor,shop) DO UPDATE SET last_seen=excluded.last_seen RETURNING saved,first_seen`,uid,target,now,now);
     const shelf=profile(p).boutique?[]:await all(`SELECT * FROM offers WHERE seller=? AND ${stock} AND (payer IS NULL OR (payer<>${uid} AND ${mutual('offers.payer')})) ORDER BY id DESC LIMIT 8`,target);
     door={id:p.id,shop:profile(p),mail:!!p.mail,first:stamp.first_seen===now,saved:!!stamp.saved,items:items(shelf)};
   }else if(!receipt)fail('This shop is closed. Try another door.',404);
 }
 const me=await first(`SELECT *,${funds(uid)} AS balance,(SELECT count(*) FROM visits WHERE shop=${uid}) AS visitors,
   (SELECT count(*) FROM players p WHERE ${available}) AS others FROM players WHERE id=?`,uid);
 const info={id:uid,balance:me.balance,shop:profile(me),open:!!me.is_open,mail:!!me.mail,others:me.others,visitors:me.visitors};
 const out={me:info,door,receipt,empty};
 if(!door){
   out.stock=info.shop?.boutique?[]:items(await all(`SELECT * FROM offers WHERE seller=? AND ${stock} ORDER BY id DESC LIMIT 8`,uid));
   out.album=(await all(`SELECT p.id,p.face,v.saved,v.first_seen FROM visits v JOIN players p ON p.id=v.shop
      WHERE visitor=? AND ${available} ORDER BY v.saved DESC,v.last_seen DESC LIMIT 100`,uid)).map(p=>{
     const {name,kind,emblem,awning,boutique}=profile(p);return {id:p.id,name,kind,emblem,awning,boutique:!!boutique,saved:!!p.saved,first:p.first_seen}
   });
   out.blocks=await all(`SELECT target AS id FROM blocks WHERE actor=?`,uid);
 }
 if(['mailbox','reply'].includes(action)){
   const cards=await all(`SELECT c.id,c.sender,c.receiver,c.body,c.seal,c.sent,c.answer,c.answered,p.is_open,p.face,p.id AS other FROM cards c
     JOIN players p ON p.id=CASE WHEN c.sender=${uid} THEN c.receiver ELSE c.sender END
     WHERE (sender=${uid} OR receiver=${uid}) AND p.suspended=0 AND ${mutual('p.id')}
     ORDER BY COALESCE(c.answered,c.sent) DESC LIMIT 60`);
   out.cards=cards.map(({face,is_open,...c})=>({...c,name:is_open?JSON.parse(face).name:'Traveler '+c.other,open:!!is_open}));
   out.sales=items(await all('SELECT * FROM offers WHERE seller=? AND payer IS NOT NULL ORDER BY sold DESC LIMIT 40',uid));
   out.received=items(await all(`SELECT * FROM offers WHERE recipient=? AND ${mutual('offers.seller')} AND ${mutual('offers.payer')} ORDER BY collected DESC LIMIT 40`,uid));
   out.sponsored=items(await all('SELECT * FROM offers WHERE payer=? AND dedication IS NOT NULL ORDER BY sold DESC LIMIT 40',uid));
   await run('UPDATE players SET last_seen=max(last_seen,?) WHERE id=?',now,uid);
 }
 return {...out,...await badge()};
}
const app={
 async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==='GET'&&['/','/index.html'].includes(url.pathname)){
    return new Response(GAME_HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()'}});
  }
  if(url.pathname!=='/dusk/street'||req.method!=='POST')return json({error:'Page not found.'},404);
  if(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({error:'Use the market page.'},403);
  const user=req.headers.get('oai-authenticated-user-id');
  if(!user)return json({login:true});
  if(Number(req.headers.get('content-length'))>32000)return json({error:'Display too large.'},413);
  try{
    const str=await req.text();
    if(str.length>32000)fail('Display too large.');
    const b=JSON.parse(str);
    if(!b||typeof b.action!=='string')fail('Check your request.');
    return json(await game(env.DB,user,b));
  }catch(e){
    if(e.status&&e.status>=400&&e.status<500)return json({error:e.message},e.status);
    if(e instanceof SyntaxError||e instanceof TypeError)return json({error:'Check your request.'},400);
    console.error('Street database request failed',e.name);
    return json({error:'The street is busy. Refresh your shelf before trying again.'},503);
  }
 }
};

export default app;
