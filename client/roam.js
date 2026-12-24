// Ephemeral animation state is independent of the saved room layout.
window.createDuskPlay=function roaming(api,getRoom,editMode,openToys,summon){
'use strict';
const {esc,icon,show,close,flash}=api, catalog=window.duskPieces;
const pet=()=>api.data.pet;
const $=s=>document.querySelector(s),clamp=(x,min,max)=>Math.max(min,Math.min(x,max)),rand=a=>a[Math.floor(Math.random()*a.length)];
const active=()=>api.active&&!editMode();
const moving=()=>api.data.prefs.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const live=()=>pet().early||api.data.nights.length+(api.data.nightOffset||0)>=5;
const residents=()=>getRoom().items.filter(o=>o.k==='companion'&&!o.hidden);
const home=()=>residents()[0];
const perches={
 armchair:[115,158,121],sofa:[173,119,209],bed:[141,126,210],stool:[65,19,108],pouf:[81,26,140],
 cushion:[72,36,123],bedroll:[106,28,185],rug:[258,80,405],carpet:[270,86,430],
 basket:[112,56,175],tower:[130,30,123],tent:[120,168,134],box:[103,66,157]
};
const label=o=>o.name||catalog[o.k].name;
const available=()=>getRoom().items.filter(o=>!o.hidden&&o.x>15&&o.x<1185&&o.y<=790);
const behavior=o=>o.petUse||'auto';
const isToy=o=>behavior(o)==='toy'||behavior(o)==='auto'&&!!catalog[o.k].play;
const isBed=o=>behavior(o)==='nap'||behavior(o)==='auto'&&Object.hasOwn(perches,o.k);
function anchor(o){
 const c=catalog[o.k];
 const preset=isBed(o)?perches[o.k]:c.play;
 const [x,y,w]=preset||[c.w*.5,c.h*(isBed(o)?.08:.65),c.w*.88];
 return [o.petX==null?x:c.w*o.petX/100,o.petY==null?y:c.h*o.petY/100,w];
}
const toys=()=>available().filter(o=>isToy(o)&&o.k!=='bowl');
const interesting=['books','garden','monstera','bonsai','succulent','bouquet','radio','record','fireplace','globe','mirror','ivy','telescope','jar'];
const places=()=>available().filter(o=>behavior(o)==='auto'&&interesting.includes(o.k)&&(o.k!=='fireplace'||o.lit));
const point=(o,[x,y])=>{
 const {w,h}=catalog[o.k],a=o.angle*Math.PI/180,u=(x-w/2)*o.s*(o.flip?-1:1),v=(y-h/2)*o.s;
 return {x:o.x+u*Math.cos(a)-v*Math.sin(a),y:o.y-o.s*h/2+u*Math.sin(a)+v*Math.cos(a)};
};
const baseSize=()=>clamp(home().s*pet().size/100,.27,1.92);
function bed(o){
 if(!isBed(o)||Math.abs(o.angle)>26)return null;
 const [x,y,w]=anchor(o),pt=point(o,[x,y]);
 const size=Math.min(baseSize(),w*o.s/150,pt.y/130);
 if(size<.29||pt.y>744||pt.x<60*size||pt.x>1200-60*size)return null;
 if(o.k==='stool'&&available().some(q=>q!==o&&q.k!=='companion'&&Math.abs(q.x-pt.x)<w*o.s/2&&Math.abs(q.y-pt.y)<30))return null;
 return {...pt,size,angle:o.angle,seat:o.id};
}
const beds=()=>available().filter(bed);
const floor=(x,y,size=baseSize())=>({x:clamp(x,79*size+4,1196-79*size),y:clamp(y,583,739),size,angle:0,seat:null});
function landing(x,y=688){
 const dest=floor(x,y);
 for(const o of available()){
   if(!['armchair','sofa','bed','tower','basket','scratch','tent','box','sidetable','bookcase','cabinet','monstera','desk','floorlamp','stool','pouf','garden','fireplace','tunnel'].includes(o.k))continue;
   if(Math.abs(dest.x-o.x)<catalog[o.k].w*o.s*.45+dest.size*38&&o.y+14>dest.y)dest.y=Math.min(739,o.y+24);
 }
 return dest;
}
let s=null,node=null,art=null,fx=null,toss=null,frame=0,wake=0,serial=0,previous=0,follow=false,held=false,lastPointer=0;
const critter=(pose='idle')=>window.duskCritter(pet(),pose).replace('<svg ','<svg width="180" height="145" ');
const pointAt=(x,y,scale)=>`translate(${x} ${y}) scale(${scale})`;
const layout=()=>`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.angle.toFixed(2)}) scale(${s.face*s.size} ${s.size}) translate(-90 -132)`;
function display(){
 if(!node)return;
 const pos=layout();if(node.getAttribute('transform')!==pos)node.setAttribute('transform',pos);
 if(art.dataset.pose!==s.pose){
   art.dataset.pose=s.pose;art.innerHTML=critter(s.pose);
   art.querySelectorAll('.dc-dream,.dc-heart0,.dc-heart1,.dc-heart2').forEach(el=>el.remove());
   node.dataset.pose=s.pose;
 }
 const status=$('#petStatus');
 if(status&&status.textContent!==s.status){status.textContent=s.status;status.title=s.status}
 const nap=$('[data-play="nap"]');
 if(nap&&nap.dataset.active!==String(s.asleep)){
   nap.dataset.active=String(s.asleep);
   const word=s.asleep?'Wake up':'Take a nap';
   nap.innerHTML=icon(s.asleep?'Sun':'MoonStar',18);nap.title=word;nap.setAttribute('aria-label',word);
 }
 const stay=$('[data-play="stay"]');
 if(stay)stay.setAttribute('aria-pressed',String(held));
}
function cancelFrame(){cancelAnimationFrame(frame);clearTimeout(wake);previous=frame=wake=0}
function detach(reset=true){
 cancelFrame();node=art=fx=toss=null;
 if(reset){s=null;follow=held=false}
}
function attach(){
 detach(false);
 const o=home();
 if(!active()||!o||!live()){detach();return}
 node=$('#roomArt [data-id="'+o.id+'"]');if(!node)return;
 if(!s||s.home!==o||s.room!==getRoom()||s.pet!==pet()){
   const size=baseSize();
   s={home:o,room:getRoom(),pet:pet(),x:clamp(o.x,74*size,1200-74*size),y:clamp(o.y-13*o.s,117*size,739),size,angle:o.angle,
     face:o.flip?-1:1,seat:'home',pose:'idle',status:'By your side',asleep:false,steps:[],now:null,idle:3500,last:'',effect:null};
   follow=held=false;
 }
 art=node.querySelector('.rArt');
 const objs=node.parentElement;
 objs.appendChild(node);
 node.classList.add('liveCritter');
 node.setAttribute('role','button');node.setAttribute('tabindex','0');
 node.setAttribute('aria-label','Companion, '+pet().name);
 objs.insertAdjacentHTML('beforeend','<g pointer-events="none" id="pToss"></g><g pointer-events="none" id="pMagic"></g>');
 fx=$('#pMagic');toss=$('#pToss');
 if(s.now){s.now.mounted=false;bind(s.now)}
 display();renderFx();schedule();
}
function goStep(step){s.steps.push(step)}
function wait(pose,ms,status,opts={}){goStep({pose,ms,status,...opts})}
function move(target,pose,status,extra={}){
 goStep({target,pose,status,...extra});
}
function restoreToy(){
 if(s?.react){const el=$('#roomArt [data-id="'+s.react+'"] .rArt');el?.removeAttribute('transform');s.react=null}
 if(toss)toss.innerHTML='';
}
function stop(){
 cancelFrame();restoreToy();
 s.steps=[];s.asleep=false;s.now=null;s.effect=null;s.idle=pet().pause*1000;fx.innerHTML='';
}
function schedule(){
 if(!node?.isConnected||!active())return;
 if(frame||wake)return;
 if(s.now?.pose==='sleep'&&!s.effect){
   wake=setTimeout(()=>{
     wake=0;
     if(!node?.isConnected||!active())return;
     if(!$('#sheet').open&&!document.hidden&&s.now)s.now.t+=200;
     previous=0;frame=requestAnimationFrame(tick);
   },200);
   return;
 }
 if(!s.now&&!s.steps.length&&!s.effect&&(!pet().roam||!moving()||held||follow))return;
 if(!s.now&&!s.steps.length&&!s.effect){
   const ms=Math.min(600,s.idle);
   wake=setTimeout(()=>{
     wake=0;
     if(!$('#sheet').open&&!document.hidden&&moving())s.idle-=ms;
     if(s.idle<=0&&pet().roam&&moving()&&!held&&!follow)autonomous();
     else schedule();
   },Math.max(ms,15));return;
 }
 frame=requestAnimationFrame(tick);
}
function bind(q){
 if(q.mounted)return;
 q.mounted=true;
 if(q.prop){
   const c=catalog[q.prop],col=pet().accent;
   toss.innerHTML=`<g>${c.draw(col,pet().metal,'toss'+(++serial),true)}</g>`;
 }
 if(q.object)s.react=q.object.id;
}
function next(){
 const q=s.steps.shift();if(!q)return;
 s.now=q;q.t=0;
 if(q.target){
   const a=q.start={x:s.x,y:s.y,angle:s.angle,size:s.size},b=q.target;
   const d=Math.hypot(b.x-a.x,b.y-a.y);
   if(Math.abs(b.x-a.x)>4)s.face=Math.sign(b.x-a.x);
   q.ms=q.ms??(q.pose==='jump'?clamp(360+d*.7,350,770):Math.max(170,d*1000/(q.pose==='run'?370:173)/(pet().speed/100)));
   if(q.pose==='jump')q.lift=clamp(48+d*.18,46,126);
   s.seat=null;
 }
 if(q.face)s.face=q.face;
 s.pose=q.pose;s.status=q.status;
 if(q.fx)s.effect={type:q.fx,t:0};
 if(q.prop||q.object)bind(q);
 if(q.hold)s.asleep=true;
 display();
}
function tick(time){
 frame=0;
 if(!active()||!node?.isConnected)return;
 if(document.hidden||$('#sheet').open){
   previous=0;wake=setTimeout(()=>{wake=0;schedule()},180);return;
 }
 const dt=previous?Math.min(115,time-previous):s.now?.pose==='sleep'?0:16;previous=time;
 if(!s.now)next();
 const q=s.now;
 if(q){
   const animate=moving();
   q.t+=dt;
   if(!animate&&q.target)q.t=q.ms;
   const u=Math.min(1,q.t/q.ms);
   if(q.target){
     const a=q.start,b=q.target;
     for(const k of ['x','y','angle','size'])s[k]=a[k]+(b[k]-a[k])*u;
     if(q.lift)s.y=Math.max(118*s.size,s.y-q.lift*4*u*(1-u));
     if(u>=1)Object.assign(s,b);
   }
   if(q.object&&animate)react(q,u);
   if(q.prop)project(q,animate?u:1);
   if(u>=1){
     restoreToy();
     s.now=null;
     if(!s.steps.length){
       s.asleep=false;s.pose=q.final||'idle';s.status=held?'Staying here':follow?'Following you':q.hold?'Waking up':'By your side';
       s.idle=(.85+Math.random()*.45)*pet().pause*1000;
     }
   }
 }
 if(s.effect){s.effect.t+=dt;if(s.effect.t>=1650)s.effect=null}
 renderFx();display();
 if(!s.now&&!s.steps.length&&!s.effect)previous=0;
 schedule();
}
function react(q,u){
 const el=$('#roomArt [data-id="'+q.object.id+'"] .rArt');if(!el)return;
 const o=q.object,{w,h}=catalog[o.k],wiggle=Math.sin(u*Math.PI*8)*Math.sin(u*Math.PI);
 let t=`rotate(${wiggle*4} ${w/2} ${h})`;
 if(['yarn','ball','mouse','bone','feather'].includes(o.k)&&!o.locked){
   const f=o.flip?-1:1,dist=Math.sin(u*Math.PI)**2*(o.k==='feather'?18:56);
   const roll=dist*(o.k==='ball'||o.k==='yarn'?2.4:.22);
   t=`translate(${dist*s.face*f} ${-Math.abs(wiggle)*18}) rotate(${roll*s.face*f} ${w/2} ${h/2})`;
 }
 if(!o.locked)el.setAttribute('transform',t);
}
function project(q,u){
 const c=catalog[q.prop],a=q.from,b=q.to;
 let x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
 const bounce=q.bounce?Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*156:0;
 const spin=q.bounce?(b.x-a.x)*u*1.6:0;
 const scale=q.scale||.92;
 toss.setAttribute('transform',`${pointAt(x,y-bounce,scale)} rotate(${spin} 0 ${-c.h/2}) translate(${-c.w/2} ${-c.h})`);
}
function snack(x,y){
 const paths={
  cookie:'<circle r="17" fill="#ebac66"/><path d="M-13-5Q-7-16 5-13" stroke="#ffe5a8" fill="none"/><path fill="#743544" d="M-7-8h4v4h-4zM4-1h4v4h-4zM-8 5h4v4h-4zM5-10h2v3H5zM2 11h3v1H2z"/>',
  berry:'<path fill="#e55768" d="M0 17Q-29-10-8-13H8Q29-10 0 17Z"/><path fill="#73984c" d="M0-6L-14-14H-4L0-22L5-14H14Z"/><path stroke="#ffe49d" d="M-7-5v3M4-3v3M0 5v3"/>',
  carrot:'<path fill="#ed8c40" d="M-17 15L-2-13Q5-22 14-10Q19-3 9 1Z"/><path stroke="#ffd484" d="M-6-4L-3-2M-9 4L-7 6"/><path fill="#81bc62" d="M8-13L9-25L14-16L22-21L17-9L10-8Z"/>',
  apple:'<path fill="#e4545b" d="M0-12C-25-24-19 22 0 14C18 23 26-26 0-12Z"/><path fill="#8eb76b" d="M0-11Q-17-14-14-22Q-5-23 0-11L5-21"/><path stroke="#ffe4bf" d="M-12-4L-10-7"/>',
  fish:'<path fill="#84bcce" d="M-15-8L-8-3Q9-18 19 0Q10 17-8 3L-15 8Z"/><path fill="none" d="M6-8Q-1 0 6 8"/><circle cx="11" cy="-2" r="1" fill="#472d4a"/>'
 };
 return `<g transform="translate(${x} ${y})" stroke="#492733" stroke-width="2">${paths[pet().snack]}</g>`;
}
function renderFx(){
 const q=s.now;
 let art='';
 if(s.pose==='sleep'&&pet().bubbles){
   art=`<g fill="#fff0cc" stroke="#3c2a4d" stroke-width="3" paint-order="stroke" font-family="Georgia" font-weight="bold">${[0,1,2].map(i=>{
     const t=moving()?((q?.t||0)/2600+i/3)%1:i/3+.12;
     return `<text x="${-26-36*t}" y="${-90-64*t}" font-size="${15+15*t}" opacity="${Math.sin(Math.PI*t)}">z</text>`
   }).join('')}</g>`;
 }
 if(q?.snack)art+=snack(s.face*64,-18);
 if(s.effect&&s.effect.type!=='none'){
   const f=s.effect,t=moving()?f.t/1650:.45;
   const [char,c]={hearts:['♥','#ff99af'],stars:['✦','#ffda82'],bloom:['✿','#ffbbd7'],music:['♪','#b9edff']}[f.type];
   art+=`<g fill="${c}" stroke="#502d54" stroke-width="2" paint-order="stroke" text-anchor="middle" font-family="Georgia" opacity="${Math.sin(t*Math.PI)**.6}">${[-1,0,1].map((i,j)=>`<text x="${i*(33+25*t)}" y="${-92-(68-j*10)*t+i*9}" font-size="${i===0?36:23}">${char}</text>`).join('')}</g>`;
 }
 if(fx.childNodes.length||art){
   fx.setAttribute('transform',pointAt(s.x,s.y,s.size));
   if(fx.lastMarkup!==art||!fx.childNodes.length){fx.innerHTML=art;fx.lastMarkup=art}
 }
}

function travel(dest,run,status){
 const from=landing(s.x,s.y);
 if((s.seat&&Math.abs(from.y-s.y)>40)||s.y<578){
   const side=Math.sign(dest.x-from.x)||1;
   move(landing(from.x+side*84,Math.max(690,from.y)),'jump','Hopping down');
 }
 move(dest,run?'run':'walk',status);
}
function where(){
 const r=pet().range*(pet().manner==='shy'?2.3:6.8);
 const min=clamp(s.home.x-r,78,1020),max=clamp(s.home.x+r,180,1122);
 let x=clamp(s.home.x+(Math.random()-.5)*2*r,min,max);
 if(Math.abs(x-s.x)<110)x=(max-s.x>s.x-min)?max:min;
 return landing(x,629+Math.random()*98);
}
function rest(o){
 const pt=o&&bed(o);
 if(pt){
   const dir=pt.x>600?1:-1;
   const start=landing(pt.x-dir*90,Math.min(715,Math.max(pt.y+42,o.y+20)));
   travel(start,false,'Finding a spot');
   move(pt,'jump','Settling in');
   wait('sleep',pet().nap*1000,'On '+label(o),{hold:true,face:-dir});
 }else wait('sleep',pet().nap*1000,'Napping',{hold:true});
}
function interact(o){
 const c=catalog[o.k],pt=point(o,isToy(o)?anchor(o):[c.w/2,c.h*.72]);
 const near=pt.x<205? -1:pt.x>995?1:pt.x>s.x?1:-1;
 const music=o.k==='radio'||o.k==='record',food=o.k==='bowl',heat=o.k==='fireplace';
 const dist=heat?78:isToy(o)?66:96;
 const dest=landing(pt.x-near*dist*baseSize(),Math.max(pt.y+(food?18:31),o.y+6));
 const high=pt.y<dest.y-108&&isToy(o);
 const activity=food?'Having a snack':music?'Dancing':heat?'By the fire':isToy(o)?'Playing':'Exploring';
 travel(dest,!food&&isToy(o),'Visiting '+label(o));
 if(high)move({...dest,y:Math.max(130*dest.size,pt.y+37)},'jump','Pouncing');
 wait(food?'eat':heat?'sit':'play',heat?4500:2460,activity,{object:o,face:near,fx:music?'music':heat?'hearts':'stars'});
 if(high)move(dest,'jump','Hopping down');
 if(music||isToy(o)&&!food)wait('love',900,'Delighted',{fx:music?'music':pet().effect});
}
function fetchToy(x){
 const key=['ball','yarn','mouse','bone','feather'].includes(pet().toy)?pet().toy:'ball';
 const origin=landing(s.x,687);
 const end=landing(x??(origin.x<600?rand([935,1010,870]):rand([196,298,350])),712);
 const face=end.x>origin.x?1:-1;
 const hit=landing(end.x-67*baseSize()*face,end.y);
 const part=(from,to,bounce=false)=>({prop:key,from,to,bounce,scale:.84});
 const start={x:origin.x,y:Math.min(s.y,687)-38};
 if(s.seat&&s.y<580)move(origin,'jump','Hopping down');
 wait('play',660,'Ready to chase',{face,...part(start,end,true)});
 move(hit,'run','Chasing',{...part(end,end)});
 wait('play',820,'Caught it!',{...part(end,end),fx:'stars',face});
 wait('play',680,'Sending it back',{...part(end,origin,true),face:-face});
 move(landing(origin.x+67*baseSize()*face,origin.y),'run','Racing back',{...part(origin,origin)});
 wait('love',1200,'Good catch',{fx:pet().effect,face:-face});
}
function choose(list,preference){
 const priority=list.filter(o=>o.petFav);
 if(priority.length)return rand(priority);
 const fav=list.filter(o=>o.k===preference||preference==='rug'&&o.k==='carpet');
 const plush=list.filter(o=>!['carpet','rug','bedroll','cushion'].includes(o.k));
 return rand(fav.length?fav:plush.length?plush:list);
}
function command(cmd,o=null,auto=false){
 if(!s||!node||!active())return;
 if(!auto){follow=cmd==='follow'?!follow:cmd==='track'&&follow;held=cmd==='stay'?!held:false}
 const awake=s.asleep;
 if(s.now?.pose==='jump'&&s.now.target)Object.assign(s,s.now.target);
 stop();
 const p=pet();
 switch(cmd){
   case 'nap':if(awake&&!o){wait('love',1200,'Wide awake',{fx:'stars'});break}rest(o||choose(beds(),p.bed));break;
   case 'home':{
     const pt={x:clamp(home().x,74*baseSize(),1200-74*baseSize()),y:clamp(home().y-home().s*13,118*baseSize(),739),size:baseSize(),angle:home().angle,seat:'home'};
     travel(landing(pt.x,Math.max(pt.y,680)),false,'Going home');
     move(pt,'jump','Almost home');wait('sit',2000,'At home',{face:home().flip?-1:1});break;
   }
   case 'toy':if(o)interact(o);else fetchToy();break;
   case 'play':fetchToy();break;
   case 'look':if(o)interact(o);else{travel(landing(getRoom().wx,600),false,'Window watching');wait('sit',4200,'Watching the sky',{fx:'stars'})}break;
   case 'treat':wait('eat',2200,'Snack time',{snack:true});wait('love',1500,'Delicious',{fx:p.effect});break;
   case 'love':wait('love',2000,'Loving the pats',{fx:p.effect});break;
   case 'stay':wait('sit',540,held?'Staying here':'Ready to roam',{final:held?'sit':'idle'});break;
   case 'follow':wait('sit',560,follow?'Following you':'By your side');if(follow)flash('Move over the room or tap where you want me to go.');break;
   case 'track':case 'walk':travel(o||where(),p.manner==='bold',follow?'Following you':'Exploring');wait('sit',follow?650:1550,'Taking a look');break;
   case 'trick':{
     const d=landing(s.x,Math.max(s.y,670));
     if(s.y<580)move(d,'jump','Hopping down');
     wait('play',550,'Winding up');
     for(let i=0;i<3;i++)move({...d,x:d.x+(i===1?56:0)},'jump','Happy hops',{ms:460,face:i===1?1:-1,fx:'stars'});
     wait('love',1300,'Ta-da!',{fx:p.effect});break;
   }
 }
 if(!moving()){
   const last=s.steps.slice().reverse().find(q=>q.target);
   if(last)Object.assign(s,last.target);
   s.steps=s.steps.filter(q=>!q.target);
   if(cmd==='play'||cmd==='toy'&&!o)s.steps=[{pose:'play',ms:1800,status:'Playing',fx:'stars',prop:'ball',from:s,to:{x:s.x+s.face*68,y:s.y}}];
 }
 next();renderFx();schedule();
}
function autonomous(){
 const p=pet(),spots=beds(),items=toys(),objects=places();
 const list=['walk','walk','home'];
 if(p.autoSleep)list.push('nap',...Array(p.manner==='sleepy'?6:0).fill('nap'));
 if(p.autoPlay)list.push('toy','toy',...Array(p.manner==='bold'?5:0).fill('toy'));
 if(p.explore&&(objects.length||getRoom().window))list.push('look',...Array(p.manner==='curious'?5:0).fill('look'));
 if(p.manner==='shy')list.push('home','home');
 const cmd=s.last?rand(list.filter(k=>k!==s.last)):'walk';
 s.last=cmd;
 command(cmd,cmd==='look'?rand(objects):cmd==='toy'?choose(items,p.toy):cmd==='nap'?choose(spots,p.bed):null,true);
}
function floorTap(x,y,hover=false){
 if(!s||!active()||hover&&!follow||!follow&&(!pet().tapWalk||y<541))return;
 if(hover){
   const t=performance.now();
   if(t-lastPointer<170||Math.abs(x-s.x)<30&&Math.abs(y-s.y)<30)return;
   lastPointer=t;
 }
 command(follow?'track':'walk',landing(x,y));
}
function target(o){
 if(!home()||!live())return '';
 if(o===home()&&o.action==='pet')return 'love';
 if(isToy(o)&&o.action==='toy')return 'toy';
 if(isBed(o)&&o.action==='nap')return 'nap';
 return '';
}
function visit(o){
 const cmd=target(o);if(!cmd)return false;
 if(cmd==='nap'&&!bed(o)){flash('Move this piece into the room and keep it level for a nap.');return true}
 command(cmd,o);return true;
}
const controls={
  love:['Heart','Pet'],play:['Orbit','Play fetch'],nap:['MoonStar','Take a nap'],treat:['Gift','Give a treat'],
  follow:['MousePointer2','Follow me'],stay:['Pause','Stay here'],home:['House','Go home'],trick:['Sparkles','Happy hops'],
  walk:['Waypoints','Take a walk'],toys:['Box','Pet shop'],style:['Palette','Customize companion'],menu:['PawPrint','Pet activities']
};
function button(k,small=false){
 const [i,t]=controls[k],on=k==='follow'?follow:k==='stay'?held:null;
 const sleepy=k==='nap'&&s?.asleep,word=sleepy?'Wake up':t;
 return `<button data-play="${k}" ${on===null?'':`aria-pressed="${on}"`} title="${word}" aria-label="${word}" class="${small?'mini':''}">${icon(sleepy?'Sun':i,18)}${small?'':word}</button>`;
}
function dock(){
 if(!home())return `<div class="petDock absent"><button data-play="summon">${icon('PawPrint',17)}Bring ${esc(pet().name)} here</button></div>`;
 if(!live())return `<div class="petDock absent"><button data-play="early">${icon('PawPrint',17)}Invite ${esc(pet().name)} early</button></div>`;
 return `<div class="petDock" role="group" aria-label="Companion activities"><button data-play="menu" id="petMenu" title="More activities">
 ${icon('PawPrint',20)}<span><b>${esc(pet().name)}</b><small id="petStatus">By your side</small></span>${icon('ChevronDown',15)}</button>
 ${['love','play','treat','nap','style'].map(k=>button(k,true)).join('')}</div>`
}
function menu(){
 const list=(arr,cmd,heading)=>arr.length?`<h3>${heading}</h3><div class="petTargets">${arr.map(o=>`<button data-play="${cmd}" data-for="${o.id}">${api.thumb(o.k,o)}<span>${esc(label(o))}</span></button>`).join('')}</div>`:'';
 const p=pet(),n=api.data.nights.length+(api.data.nightOffset||0);
 show('visit',p.name,`<div class="friendInfo">${critter(s.pose)}<div><b>${esc(s.status)}</b>
 <p class="sub">${n<5?`Visiting early · ${n} of 5 nights until hatching`:n+' nights together'}</p></div></div>
 <div class="petCommands">${['love','play','treat','nap','trick','walk','follow','stay','home'].map(k=>button(k)).join('')}</div>
 <div class="petCommands shopLink">${button('style')}${button('toys')}</div>
 <p class="sub">Tap your companion to pet them. ${p.tapWalk?'Tap the floor to call them over. ':''}Use Decorate to move their home spot.</p>
 ${list(toys(),'toy','Play together')}${list(beds(),'nap','Nap spots')}${list(places(),'look','Explore together')}
 <div class="actions"><button class="outline" data-r="pet">${icon('PawPrint',17)}Companion profile</button></div>`);
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-play]');if(!btn||!active()||api.busy)return;
 const cmd=btn.dataset.play;
 if(cmd==='menu'){if(s)menu();return}
 const o=btn.dataset.for&&getRoom().items.find(o=>o.id===btn.dataset.for);
 if(cmd==='style'){api.dress();return}
 if($('#sheet').open)close();
 if(cmd==='early'){pet().early=true;api.changed();api.redraw();return}
 if(cmd==='summon'){summon();return}
 if(cmd==='toys'){openToys();return}
 if(cmd==='follow'&&follow){follow=false;command('love');return}
 command(cmd,o);
});
return {attach,detach,dock,visit,target,live,floorTap,isToy,isBed,critter,anchor};
};
