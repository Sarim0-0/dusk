window.DuskLounge=function(ctx){
'use strict';
const {P,get,request,esc,icon,show,flash,close,sound,walkTo,magic,bubble,perform,beat,halt}=ctx;
const $=s=>document.querySelector(s),G=window.DuskGoods;
const b=(k,label,n='',sym='',cls='outline')=>`<button type="button" data-pq="${k}" data-id="${n}" aria-label="${esc(label)}" title="${esc(label)}" class="${cls}">${sym?icon(sym,18):''}<span>${esc(label)}</span></button>`;
const gold=(k,label,n='',sym='')=>b(k,label,n,sym,'primary');
const bar=(k,label,n='',sym='')=>b(k,label,n,sym,'qwExit');
const dialog=(label,html)=>show('parlor',label,html);
const holder=()=>get().me?.cup;
const player=id=>id===get().uid?get().me:get().remote.get(id);
const label=id=>id===get().uid?'You':id===-500?'Pip · Local':id===get().inside?.id?'Shopkeeper':'Traveler '+id;
const outdoor=()=>!!layout?.outdoor;
const real=()=>get().joined&&(outdoor()||get().inside?.id>0);
const lot=()=>piece(seat())?.lot??Math.max(0,Math.min(10,Math.floor(get().me.x/444)));
const shopName=i=>get().doors[i]?.plan?.title||get().doors[i]?.shop.name||'Patio';
const title=id=>{
 const f=piece(id),t=table(id);
 const label=t?'Table '+(1+sites().filter(o=>o.lot===f?.lot).findIndex(o=>o.id===t)):'The lounge';
 return outdoor()?shopName(f?.lot)+' · '+label:label
};
const sameGroup=a=>!!a?.seat&&!!seat()&&piece(a.seat)?.lot===piece(seat())?.lot&&table(a.seat)===circle();
const seat=()=>get().me?.seat||0;
const piece=id=>layout?.items.find(f=>f.id===id);
const chairs=()=>layout?.items.filter(f=>P.seats.includes(f.k))||[];
const sites=()=>layout?.items.filter(f=>P.tables.includes(f.k))||[];
const table=id=>piece(id)?P.tableFor(piece(id),layout.items):0;
const circle=()=>table(seat());
const other=id=>[...get().remote.values()].find(a=>a.seat===id)||get().locals?.find(a=>a.seat===id);
const mapKey=()=>get().trial?'trial':get().inside?.id;
let layout=null,rev=0,seen=0,version=0,waiting=false,sendLock=false,chat=[],match=null,unread=0,rail='',historyKey='',typing='',scurrying=null;
let cheers=0,rhythm=0,lastGroupToast=0,mostRecent=0,privateTrial=0;
function clean(){
 $('#qwIn')?.removeAttribute('style');
 version++;rhythm++;seen=rev=unread=mostRecent=0;layout=match=null;waiting=sendLock=false;chat=[];rail=historyKey=typing='';scurrying=null;
 document.querySelectorAll('#pqChat,#pqBoard,.pqPiece,.pqCup,#pqSeatMenu').forEach(e=>{if(!e.closest('#pqEditor'))e.remove()});
 $('#qwRoot')?.classList.remove('pqSeated','pqOpen','pqHasRoom','tfStreet');$('#pqBar')?.remove();
 if($('#sheet[open][data-modal="parlor"]'))close()
}
function pavement(items){
 const {me,remote,layer}=get();
 const next={outdoor:true,items};
 if(!outdoor())clean();
 else{
   for(const a of [me,...remote.values()]){
    if(!a.seat)continue;
    const prev=piece(a.seat),f=items.find(o=>o.id===a.seat);
    if(!f||prev?.rev!==f.rev||prev?.shop!==f.shop)pose(a,0)
   }
   scurrying=null;
 }
 layout=next;
 layer.querySelectorAll('.pqPiece').forEach(el=>el.remove());
 layer.insertAdjacentHTML('afterbegin',items.map(f=>P.node(f)).join(''));
 $('#qwRoot').classList.add('tfStreet');rail='';controls()
}
function prepare(d){
 clean();
 if(!d||d.local&&!d.trial&&!d.localShop)return null;
 layout=d.trial||d.localShop?(P.read(d.shop.kind)||P.preset(d.shop)):(d.floor?.layout||P.preset(d.shop));
 rev=d.floor?.rev||0;
 return layout
}
function anchor(){
 const el=$('#qwIn');if(!el||!layout)return;
 el.style.setProperty('--cx',(Number(layout.cx)||0)+'px');
 el.style.setProperty('--cy',(Number(layout.cy)||0)+'px');
 el.style.setProperty('--cs',(Number(layout.cs)||100)/100)
}
function place(){
 if(!layout)return;
 anchor();const {layer,inside,uid}=get();
 layer.querySelectorAll('.pqPiece').forEach(el=>el.remove());
 layer.insertAdjacentHTML('afterbegin',layout.items.map(f=>P.node(f)).join(''));
 $('#qwRoot').classList.add('pqHasRoom');
 const owns=inside?.localShop||inside?.trial||inside?.id===uid;
 const e=$('#qwRoot [data-q=run]');
 e.querySelector('span').textContent=owns?'Decorate':'Run shop';e.ariaLabel=e.title=owns?'Decorate interior':'Run shop';
 if(inside?.trial){
   const pip=get().remote.get(-500),dest=chairs().find(c=>c.x>=700)||chairs()[0];
   if(pip&&dest)pose(pip,dest.id);
 }
 controls()
}
function replace(d){
 const {inside,me,remote}=get();if(!inside)return;
 rev=d.rev;layout=d.layout||P.preset(inside.shop);inside.floor=d;
 const box=$('#qwIn .dwInside');
 if(box)box.outerHTML=window.DuskInside(inside.shop,layout);
 pose(me,0);remote.forEach(a=>pose(a,0));
 chat=[];match=null;hideChat();place();beat()
}
async function edit(){
 if(P.editing)return;
 close();halt();
 const {inside,uid,published,current}=get(),ticket=version;
 const publish=!!uid&&!!published&&!inside?.trial||uid&&inside?.id===uid;
 try{
  const state=publish?await request('layout',{shop:uid}):null;
  if(ticket!==version||!get().mounted)return;
  if(state?.login){flash('Sign in again to publish.');return}
  const shop=state?.shop||current;
  P.open({shop,layout:state?.layout,rev:state?.rev,publish:!!publish,id:uid,
   local:(d,tryNow)=>{
    if(get().inside?.trial||get().inside?.localShop)replace({layout:d,rev:0});
    else if(tryNow)ctx.trial()
   },
   published:d=>{if(get().inside?.id===uid)replace(d)}
  })
 }catch(e){flash(e.message)}
}
function pose(a,id){
 if(!a)return;
 const o=piece(id);if(!o||!P.seats.includes(o.k))id=0;
 if(a.seat===id)return;
 const mine=a===get().me;
 if(mine&&id!==a.seat){hideChat();historyKey='';unread=0;mostRecent=0;match=null;chat=[]}
 a.seat=id;
 a.el.classList.toggle('pqInSeat',!!id);
 if(id){
  if(mine)halt();
  a.x=o.x;a.y=o.y;a.vx=a.vy=0;
  const tableItem=piece(table(id));
  a.dir=tableItem?Math.sign(tableItem.x-o.x)||1:o.flip?-1:1;
  const h=(P.pieces[o.k].seat||({armchair:65,sofa:58,pouf:48})[o.k]||45)*o.size/100;
  a.el.style.setProperty('--seatY',Math.round(33-h)+'px');
 }else{
   if(a.cup)a.cup.table=false;
   if(outdoor()){a.x=Math.min(4828,Math.max(56,a.x));a.y=Math.min(728,Math.max(615,a.y+88))}
   else{a.x=Math.min(1290,Math.max(110,a.x+(a.x<700?114:-114)));a.y=Math.min(758,Math.max(515,a.y+93))}
 }
 if(mine)rail='';
 cup(a,a.cup);if(mine)ctx.seatChange?.()
}
function pin(a){
 if(!a.seat)return;
 const o=piece(a.seat);if(!o)return;
 a.x=o.x;a.y=o.y;a.vx=a.vy=0;
 const tableItem=piece(table(o.id));
 a.dir=tableItem?Math.sign(tableItem.x-a.x)||1:o.flip?-1:1;
}
function cup(a,h){
 if(!a)return;
 const k=JSON.stringify([h||null,a.seat,rev]);if(k===a.drinkKey)return;
 a.drinkKey=k;a.cup=h||null;a.drink?.remove();a.drink=null;
 if(!h)return;
 const el=document.createElement('div');el.className='pqCup';
 el.innerHTML=G.draw(h.kind,h.picks,h.color);a.drink=el;
 const t=piece(table(a.seat));
 if(h.table&&t&&a.seat){
   const edge=a.x<t.x?-1:1;
   const y=t.y-(P.pieces[t.k].surface||78)*t.size/100;
   el.classList.add('pqOnTable');
   if(outdoor()){el.style.width='47px';el.style.height='41px'}
   el.style.left=(t.x+(outdoor()?edge*22-24:edge*40-32))+'px';el.style.top=(y-(outdoor()?34:48))+'px';el.style.zIndex=Math.max(1,t.y+t.z+3);
   get().layer.append(el)
 }else a.el.append(el)
}
function action(a,k){
 if(!a||!layout)return;
 if(k.startsWith('song')){
  const n=+k.slice(-1),songs=[[0,2,4,6,5,4,2,1,0],[2,5,4,5,7,6,5,2],[7,4,3,0,2,3,4,0]];
  const token=++rhythm;
  songs[n]?.forEach((note,i)=>setTimeout(()=>{if(rhythm===token)ctx.chime(note)},i*310));
  magic(a,'dance');bubble(a,['Tea at dusk','Lantern waltz','Last tram'][n],2700);return
 }
 if(k!=='toast'&&k!=='sip')return;
 a.el.classList.remove('pqSip','pqToast');void a.el.offsetWidth;
 a.el.classList.add(k==='toast'?'pqToast':'pqSip');
 const same=sameGroup(a);
 if(k==='toast'){
  magic(a,'heart');bubble(a,'Cheers!',2300);
  if(same){
   const now=Date.now();
   if(now-cheers<4500&&lastGroupToast!==a.id){sound(true);for(let i=0;i<7;i++)magic(a,i%2?'heart':'dance',i*38-115,i*.12)}
   cheers=now;lastGroupToast=a.id
  }
 }else{
   const last=a.cup?.left===1;
   bubble(a,a.cup?.kind==='florist'?'So fragrant!':last?'Lovely!':'Mmm…',1900);if(last)magic(a,'heart')
 }
}
function update(r){
 if(!layout||!real()||r.now<seen||(!outdoor()&&r.rev===undefined))return;
 if(!outdoor()&&r.rev!==rev){
  if(r.rev<rev||r.layout===undefined)return;
  replace(r);flash('The shopkeeper updated the room.')
 }
 seen=r.now;
 const {me,remote}=get();
 const seated=row=>{
  if(!outdoor()||!row.seat)return row.seat;
  const f=piece(row.seat);
  return f&&f.shop===row.patio&&f.rev===row.patioRev?row.seat:0
 };
 pose(me,seated(r));cup(me,r.holding);
 if(r.players){
  for(const row of r.players){
   const a=remote.get(row.id);pose(a,seated(row));cup(a,row.holding);
  }
 }
 chat=r.conversation||[];match=r.match||null;
 refreshChat();controls()
}
async function ask(op,extra={}){
 const {session,inside}=get();const v=version;
 try{
   const ref=piece(op==='seat'?extra.id:seat());
   const r=await request('lounge',{op,session,place:inside?.id??get().scene,shop:ref?.shop??0,rev:ref?.rev??rev,...extra});
   if(version!==v||session!==get().session)return null;
   if(r.login)throw Error('Sign in again to join.');
   if(op!=='tray'){update(r);beat()}
   return r
 }catch(e){flash(e.message);const msg=$('#pqChat .pqError');if(msg)msg.textContent=e.message;return null}
}
function leave(){
 const {me}=get();if(!me?.seat)return;
 pose(me,0);controls();
 if(real())ask('stand')
}
async function sit(id){
 if(!layout||waiting)return;
 close();
 const peer=other(id);if(peer){flash(peer.name+' is already sitting here.');return}
 if(seat()===id){openChat();return}
 const item=piece(id);if(!item)return;
 const s=version;
 if(seat())leave();
 const done=async()=>{
  if(s!==version||!piece(id)||piece(id).shop!==item.shop||piece(id).rev!==item.rev)return;
  waiting=true;
  if(real())await ask('seat',{id});
  else{pose(get().me,id);controls()}
  waiting=false;if(seat())sound();
 };
 if(Math.abs(get().me.x-item.x)>510){get().me.x=item.x+(item.x>695?-215:215)}
 walkTo(item.x,item.y,done)
}
function disconnect(){
 if(!layout)return;
 const {me}=get();pose(me,0);cup(me,null);seen=0;controls()
}
function joinTable(a){
 const f=piece(a?.seat);if(!f)return;
 if(sameGroup(a)){close();openChat();return}
 showSeats(table(f.id),f.lot,!table(f.id))
}
function showSeats(target,override,unlinked=false){
 if(!layout)return;
 const slot=outdoor()?(override??piece(target)?.lot??lot()):null;
 const list=chairs().filter(o=>(slot===null||o.lot===slot)&&(unlinked?!table(o.id):!target||table(o.id)===target));
 const where=item=>outdoor()?(item.x%444<222?'Left':'Right'):item.x<460?'Left':item.x>940?'Right':'Middle';
 const pos=(o)=>table(o.id)?'Table '+(1+sites().filter(t=>t.lot===o.lot).findIndex(i=>i.id===table(o.id))):'Lounge';
 dialog(outdoor()?'Patio · '+shopName(slot):target?'Join the table':'Find a seat',`<div class="pqChoices">${list.map(o=>`<button data-pq="sit" data-id="${o.id}" ${other(o.id)?'disabled':''}>${P.graphic(o)}<b>${esc(pos(o))}</b><small>${seat()===o.id?'You':other(o.id)?'Occupied':where(o)+' · '+esc(P.pieces[o.k].name)}</small></button>`).join('')}</div>`+
 (!list.length?'<p>This spot has no chairs yet.</p>':'<p class="sub">Sit together to talk, play a round or raise your cups.</p>')+
 `<div class="actions">${target||unlinked?b('seats','All seats',slot??''):''}${b('tray','Your tray','','Coffee')}${outdoor()?b('visitLot','Enter shop',slot,'House')+(get().doors[slot]?.id===get().uid?b('front','Design storefront','','Palette'):''):get().owns?gold('edit','Decorate','','Palette'):''}</div>`);
}

const snacks=[
 {id:0,title:'House chai',kind:'cafe',color:'#79b7a9',picks:[3,0,0]},
 {id:-1,title:'Butter cookie',kind:'bakery',color:'#e7a673',picks:[3,0,2]}
];
function controls(){
 if(!layout)return;
 const h=holder(),s=seat(),verb=h?.kind==='cafe'?'Sip':h?.kind==='bakery'?'Bite':'Smell';
 const key=[s,unread,h?.left,h?.kind,h?.table,scurrying?.id,!!$('#pqChat')].join(':');
 if(key===rail&&$('#pqBar'))return;
 rail=key;
 let p=$('#pqBar');
 if(!p){p=document.createElement('div');p.id='pqBar';$('.qwBottom').insertBefore(p,$('#qwPrompt'))}
 $('#qwRoot').classList.toggle('pqSeated',!!s);
 p.innerHTML=(s?bar('stand','Stand','','Armchair'):outdoor()?'':bar('seats','Seats','','Armchair'))+
 (s?bar('talk','Table talk'+(unread?' · '+unread:''),'','MessageCircleHeart'):'')+
 (h?bar('sip',verb+' · '+h.left,'','Coffee')+bar('toast','Cheers','','Heart'):'')+(s||h||!outdoor()?bar('tray',h?'Tray':'Drinks','','Coffee'):'')+
 (s?bar('board','Play','','Grid2x2'):'')+(scurrying?bar('recall','Call buddy','','PawPrint'):'');
}
async function tray(){
 const c=holder(),v=version;
 const r=real()?await ask('tray'):null;if(version!==v||!layout)return;
 const local=real()?[]:get().goods.filter(g=>g.account===get().uid).slice(0,12).map(g=>({...g,id:g.order}));
 const items=[...snacks,...(r?.items||local)];
 dialog('Your tray',`<p>Try a house treat or enjoy a purchase again. Your keepsake stays in the guestbook.</p>
 ${c?`<div class="pqCarry">${G.draw(c.kind,c.picks,c.color)}<div><strong>${esc(c.title)}</strong><p>${c.left} left</p></div>${circle()?b('put',c.table?'Pick up':'Set down'):''}${b('clear','Put away')}</div>`:''}
 <div class="pqChoices">${items.map(g=>`<button data-pq="use" data-id="${g.id}">${G.draw(g.kind,g.picks,g.color)}<b>${esc(g.title)}</b><small>${g.id<=0?'On the house':'Your collection'}</small></button>`).join('')}</div>`+
 ((outdoor()||get().inside.id>0)&&!real()?`<div class="actions">${b('join','Go live for shared drinks')}</div>`:''));
}
async function use(op,id,gift){
 if(!layout||sendLock)return;
 sendLock=true;
 const {me,goods}=get(),prev=holder(),v=version;
 try{
  if(real()){
    const ok=await ask(op,{id});
    if(!ok||v!==version)return;
    if(op==='sip'||op==='toast')action(me,op);
  }else if(op==='use'){
   const chosen=gift||snacks.find(x=>x.id===id)||goods.find(g=>g.order===id);
   if(chosen)cup(me,{...chosen,left:4,table:false});
  }else if(prev){
    if(op==='sip'||op==='toast')action(me,op);
    const h={...prev,table:op==='put'?!prev.table:false,left:op==='sip'?prev.left-1:prev.left};
    cup(me,op==='clear'||h.left<1?null:h)
  }
  sound(op==='toast');controls()
 }finally{sendLock=false}
}
function hideChat(){
 $('#pqChat')?.remove();$('#qwRoot')?.classList.remove('pqOpen');rail='';historyKey='';typing=''
}
function lines(board){
 return ['012','345','678','036','147','258','048','246'].find(([i,j,k])=>board[i]!=='-'&&board[i]===board[j]&&board[j]===board[k])
}
function openChat(game=false){
 if(!seat()){showSeats();return}
 const root=$('#qwRoot');let panel=$('#pqChat');
 if(!panel){panel=document.createElement('div');panel.id='pqChat';root.append(panel)}
 panel.dataset.mode=game?'game':'chat';panel.classList.toggle('pqWest',!outdoor()&&get().me.x<475);root.classList.add('pqOpen');
 panel.innerHTML=`<div class="pqHead"><b>${esc(title(seat()))}</b>${b(game?'talk':'board',game?'Chat':'Play')}${b('hideChat','Close','','X','pqIcon')}</div>
 ${game?'<div id="pqMatch"></div>':`<div id="pqThread" role="log"></div>
 <div class="pqChatQuick">${b('prompt','Icebreaker','','Shuffle')}${b('toast','Cheers','','Heart')}</div>
 ${outdoor()&&real()?'<div class="pqChatQuick">'+b('inviteWalkers','Wave people over','','Hand')+b('copyPatio','Copy link','','Copy')+'</div>':''}
 <form id="pqComposer"><input id="pqText" aria-label="Table message" maxlength="88" placeholder="Say something…" autocomplete="off" value="${esc(typing)}">${gold('talkSend','Send','','Send')}</form>
 <small>${real()?'Anyone at this table can read the last 3 minutes. Reports can retain messages.':get().trial?'Private practice with Pip, a story character.':'Go live to chat with other guests.'}</small>`}
 <div class="pqError" role="status"></div>`;
 if(!game){
  $('#pqComposer').onsubmit=e=>{e.preventDefault();speak()};
  $('#pqText').oninput=e=>{typing=e.target.value};if(innerWidth>720)$('#pqText').focus()
 }
 unread=0;historyKey='';refreshChat();controls()
}
function refreshChat(){
 const panel=$('#pqChat'),uid=get().uid;
 if(!seat()){if(panel)hideChat();return}
 for(const m of chat){
  if(m.id>mostRecent){
   mostRecent=m.id;
   if(m.player!==uid&&(!panel||panel.dataset.mode==='game'))unread++;
   const peer=player(m.player);
   if(sameGroup(peer)&&m.at>seen-6500){
    if(outdoor()){
     for(const a of [get().me,...get().remote.values()])if(a!==peer&&a.words.classList.contains('tfAside'))a.words.hidden=true;
     if(!panel){bubble(peer,m.body,4000);peer.words.classList.add('tfAside')}
    }else bubble(peer,m.body,4600)
   }
  }
 }
 if(!panel)return;
 const key=JSON.stringify([chat,match,seat()]);
 if(historyKey===key)return;historyKey=key;
 if(panel.dataset.mode==='chat'){
  const feed=$('#pqThread');
  feed.innerHTML=chat.map(m=>`<div class="${m.player===uid?'pqMine':''}"><b>${esc(label(m.player))}</b><span>${esc(m.body)}</span></div>`).join('')||'<p>Pull up a chair and say hello.</p>';
  feed.scrollTop=feed.scrollHeight;unread=0
 }else{
  const board=match?.board||'---------',won=lines(board),done=won||!board.includes('-');
  const next=board.replaceAll('-','').length%2?'O':'X';
  const who=n=>n==='X'?match?.first:match?.second;
  const nextUid=who(next);
  const msg=won?label(who(board[won[0]]))+' won!':done?'A draw!':nextUid===uid||!match?'Your move · '+next:nextUid?label(nextUid)+' to play':match?.first===uid?'Waiting for a second player':'Join in · O';
  $('#pqMatch').innerHTML=`<p>${esc(msg)}</p><div class="pqTiles">${[...board].map((v,i)=>`<button data-pq="mark" data-id="${i}" aria-label="Square ${i+1}" class="${won?.includes(i)?'pqWon':''}" ${done||v!=='-'?'disabled':''}>${v==='-'?'':v}</button>`).join('')}</div><small>Three in a row wins. Everyone at this table can watch.</small>${match?b('reset','New round','','RotateCcw'):''}`;
 }
}
async function speak(){
 const input=$('#pqText');if(!input||sendLock)return;
 const text=input.value.trim();if(!text||text.length>88)return;
 if(!real()&&!get().trial){hideChat();ctx.live();return}
 if(/https?:|www\.|@|(?:\d[^\p{L}\d]{0,3}){7,}/iu.test(text)){$('#pqChat .pqError').textContent='Leave out links and contact details.';return}
 sendLock=true;
 try{
  if(real()){if(!await ask('talk',{text}))return}
  else{
   const s=version,id=seat(),at=Date.now();chat.push({id:at,at,player:get().uid,body:text});
   setTimeout(()=>{
    if(version!==s||seat()!==id)return;
    const reply=['I could stay here all evening.','A little music with that?','I’m saving a seat for my bunny.','I like this corner. It smells like vanilla.'][privateTrial++%4];
    chat.push({id:at+1,at:Date.now(),player:-500,body:reply});refreshChat();controls()
   },1100)
  }
  input.value='';typing='';if($('#pqChat .pqError'))$('#pqChat .pqError').textContent='';
  refreshChat();controls()
 }finally{sendLock=false}
}
async function play(id){
 if(real()){await ask('mark',{slot:id,at:match?.at||0});return}
 if(!get().trial){hideChat();ctx.live();return}
 const m=match||{first:get().uid,second:-500,board:'---------'};
 if(m.board[id]!=='-')return;
 const add=(i,v)=>m.board=m.board.slice(0,i)+v+m.board.slice(i+1);
 add(id,'X');
 if(!lines(m.board)){
  const index=[4,8,6,0,2,5,3,1,7].find(n=>m.board[n]==='-');
  if(index!==undefined)add(index,'O')
 }
 match=m;refreshChat();sound(true)
}

function tap(id){
 const o=piece(id);if(!o)return;
 const k=o.k,name=P.pieces[k].name;
 if(outdoor()&&(k==='sandwich'||k==='chalkboard'||k==='pinboard'))return showSeats(0,o.lot);
 if(k==='special')return ctx.sample(o);
 if(P.seats.includes(k))return sit(id);
 if(P.tables.includes(k)){
  if(seat()&&circle()===id)return openChat();
  return showSeats(id)
 }
 if(['radio','record','recordbox'].includes(k))return dialog('Pick a record',`<p>Play a short tune for everyone in the shop.</p><div class="qwGroup">${['Tea at dusk','Lantern waltz','Last tram'].map((v,n)=>b('song',v,n,'Music2')).join('')}</div>`);
 if(k==='gameboard')return openChat(true);
 if(k==='cookiejar'||k==='teaSet')return use('use',k==='cookiejar'?-1:0);
 if(['teacart','tea','jar'].includes(k))return tray();
 if(k==='guestbook'||k==='notebook'||k==='chalkboard'||k==='pinboard')return dialog(name,`<p>Leave a postcard at the counter or strike up a conversation over coffee.</p><div class="qwGroup">${b('talk','Table talk')}${get().inside?.id>0?b('shelf','Open counter'):''}${b('seats','Find a seat')}</div>`);
 if(P.pieces[k].category==='Pets'||k==='catbed'){
   scurrying=o;controls();sound();return
 }
 if(P.pieces[k].category==='Lights'||['stringlight','fireplace','cobblelamp'].includes(k)){
  o.lit=!o.lit;const el=$('#qwActors [data-pf="'+id+'"]');
  el.innerHTML=P.graphic(o);el.classList.toggle('pqDim',!o.lit);sound();return
 }
 const el=$('#qwActors [data-pf="'+id+'"]');
 el.animate([{filter:'brightness(1)'},{filter:'brightness(1.38)'},{filter:'brightness(1)'}],{duration:770});
 magic({x:o.x,y:o.y},P.pieces[k].category==='Plants'?'heart':'spark');sound()
}
function petTarget(){
 if(!scurrying)return;
 return {x:scurrying.x,y:scurrying.y-12,sleep:['basket','catbed','tent','cushion','bed'].includes(scurrying.k)}
}
function recall(){scurrying=null;controls()}
function dispatch(k,n,explicit){
 switch(k){
 case 'edit':edit();break;
 case 'front':ctx.front();break;
 case 'inviteWalkers':{
  if(!real()||!outdoor()||!seat())break;
  if(!chairs().some(f=>f.id!==seat()&&f.lot===lot()&&table(f.id)===circle()&&!other(f.id))){flash('Your table is full.');break}
  ctx.inviteWalkers();break
 }
 case 'copyPatio':ctx.copyPatio();break;
 case 'visitLot':ctx.visit(n);break;
 case 'seats':showSeats(0,Number.isInteger(n)&&outdoor()&&explicit?n:undefined);break;
 case 'sit':sit(n);break;
 case 'stand':leave();break;
 case 'talk':close();openChat();break;
 case 'board':openChat(true);break;
 case 'hideChat':hideChat();controls();break;
 case 'talkSend':speak();break;
 case 'prompt':{
   const prompts=['What would you name our signature drink?','If this shop had a secret room, what would be inside?','What was the best part of your day?','What song would you put on here?','What should our companions do together?'];
   const t=$('#pqText');typing=t.value=prompts[Math.floor(Math.random()*prompts.length)];t.focus();break
 }
 case 'mark':play(n);break;
 case 'reset':if(real())ask('reset');else{match=null;refreshChat()}break;
 case 'tray':tray();break;
 case 'join':close();ctx.live();break;
 case 'shelf':close();ctx.interact();break;
 case 'song':close();perform('song'+n);break;
 case 'toast':case 'sip':if(holder())use(k);else tray();break;
 case 'use':case 'clear':case 'put':close();use(k,n);break;
 case 'recall':recall();break;
 }
}
document.addEventListener('click',e=>{
 if(!get().mounted||P.editing)return;
 const t=e.target.closest('[data-pq]');
 if(t){dispatch(t.dataset.pq,+t.dataset.id,t.dataset.id!=='');return}
 const f=e.target.closest('#qwActors [data-pf]');if(f&&e.detail===0)tap(+f.dataset.pf)
});
document.addEventListener('parlorReceipt',e=>{
 if(get().mounted&&layout&&e.detail)use('use',e.detail.id,e.detail.gift)
});
return {get items(){return layout?.items||[]},poseLocal:pose,cupLocal:cup,prepare,seatPip:pose,pavement,showSeats,joinTable,place,edit,clean,update,disconnect,leave,pin,tap,action,seat,petTarget,recall,openChat,hideChat,
 get offset(){return [Number(layout?.cx)||0,Number(layout?.cy)||0]},get rev(){return rev},get available(){return !!layout},get chatting(){return !!$('#pqChat')}}
};
