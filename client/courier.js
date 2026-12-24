// Hand deliveries and companion runs share one ticket clock across both scenes.
window.DuskCourier=function(ctx){
'use strict';
const jobs=new Map(), tables=['bistro','dining','lowtable','sidetable','desk','patioTable'];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),unit=x=>clamp(x,0,1);
const phase=(age,start,end)=>unit((age-start)/(end-start));
const smooth=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
const ease=(age,start,end)=>smooth(phase(age,start,end));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const arc=(start,end,p,h=0)=>({x:mix(start.x,end.x,p),y:mix(start.y,end.y,p)-Math.sin(p*Math.PI)*h});
const trayArt=`<svg class="dcqPlate" viewBox="0 0 96 28" fill="none" stroke="#462435" stroke-width="2" stroke-linejoin="round">
 <ellipse cx="48" cy="21" rx="30" ry="6" fill="#945337"/>
 <path d="M4 11H92Q90 24 48 24Q5 24 4 11Z" fill="#346660"/>
 <ellipse cx="48" cy="11" rx="45" ry="9" fill="#ffc970"/>
 <ellipse cx="48" cy="11" rx="39" ry="6.8" fill="#9e5839" stroke="#6c3741" stroke-width="1.4"/>
 <path d="M7 9Q26 -1 73 5M76 5L83 7" stroke="#fff2bd" stroke-linecap="round"/>
 <path d="M13 19Q48 26 83 19" stroke="#ffb360" stroke-width="1.6"/>
 <path d="M51 16A5 5 0 1 0 52 23A5 5 0 0 1 51 16Z" fill="#ffeaa3" stroke-width=".9"/>
 </svg>`;
// Little brass-rimmed wheels turn with the trolley rather than a timer.
const wheel=x=>`<g transform="translate(${x} 37)"><g class="dcqWheel">
  <circle r="9" fill="#623845"/><circle r="6.4" fill="#e99248" stroke="#ffcf77"/>
  <path d="M0 -6V6M-6 0H6" stroke="#653041"/><circle r="2.5" fill="#fff0ae"/>
 </g></g>`;
const trolleyArt=`<svg class="dcqWagon" viewBox="0 0 95 48" fill="none" stroke="#422339" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="37" cy="44" rx="34" ry="4" fill="#29102d" opacity=".42" stroke="none"/>
 <path d="M61 27L91 10" stroke-width="6"/><path d="M61 26L91 9" stroke="#f4b561" stroke-width="3"/>
 <circle cx="90" cy="10" r="3" fill="#fff2b5"/>
 <path d="M14 23V7Q9 2 6 7Q4 11 9 11M58 23V7Q64 2 67 7Q69 11 64 11" stroke-width="5"/>
 <path d="M14 23V7Q9 2 6 7Q4 11 9 11M58 23V7Q64 2 67 7Q69 11 64 11" stroke="#ffcd78" stroke-width="2.6"/>
 <path d="M6 14Q37 10 66 14L62 29Q36 36 10 29Z" fill="#256961"/>
 <path d="M9 17Q35 25 63 17L60 24Q39 30 12 24Z" fill="#56b7a1" stroke="none"/>
 <rect x="3" y="11" width="67" height="6" rx="3" fill="#ffd487"/>
 <path d="M8 13H58" stroke="#fff3be"/>
 <path d="M10 26Q36 33 62 26" stroke="#efb65e"/>
 <circle cx="36" cy="23" r="9" fill="#ffce7d" stroke-width="1.4"/>
 <path d="M31 26Q31 23 36 21Q41 23 41 26Q40 29 36 27Q31 29 31 26Z" fill="#985047" stroke="none"/>
 <g fill="#985047" stroke="none"><circle cx="32" cy="21" r="1.45"/><circle cx="36" cy="18" r="1.65"/><circle cx="40" cy="21" r="1.45"/></g>
 ${wheel(17)}${wheel(56)}</svg>`;
function element(parent,cls,t,art=''){
 const el=document.createElement('div');
 el.className='dcq '+cls;el.dataset.ticket=t.id;el.setAttribute('aria-hidden','true');
 el.innerHTML=art;parent.append(el);return el
}
function place(el,x,y,z,scale=1,alpha=1){
 el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale('+scale.toFixed(3)+')';
 const depth=String(Math.round(z));if(el.style.zIndex!==depth)el.style.zIndex=depth;
 el.style.opacity=alpha.toFixed(2)
}
function dish(j,t,s,key,point,scale=1,alpha=1){
 if(!j.tray){
  j.tray=element(s.layer,'dcqDish',t,trayArt+
   '<div class="dcqFood">'+window.DuskGoods.draw(t.kind,t.picks,t.color)+'</div>'+
   '<div class="dcqTicket">'+(t.local?window.DuskNeighbors[t.index].name:'#'+Number(t.id))+'</div><i></i><i></i><i></i>');
 }
 if(j.phase!==key){j.tray.className='dcq dcqDish '+key;j.phase=key}
 place(j.tray,point.x,point.y,point.depth||1090,scale,alpha)
}
function remove(j,key){
 if(j[key]){j[key].remove();j[key]=null;if(key==='tray')j.phase=''}
}
function carrier(j,a){
 if(j.owner===a)return;
 j.owner?.el.classList.remove('dcqWaiter');
 if(a)a.el.classList.add('dcqWaiter');
 j.owner=a
}
function releaseBuddy(j){
 if(j.buddy)j.buddy.el.classList.remove('dcqAway');
 j.buddy=null
}
function vanishing(j,p,hidden){
 if(j.buddy!==p){releaseBuddy(j);j.buddy=p}
 if(p)p.el.classList.toggle('dcqAway',hidden)
}
function clear(j){
 for(const key of ['cart','tray','runner'])remove(j,key);
 carrier(j,null);releaseBuddy(j)
}
function reset(){for(const j of jobs.values())clear(j);jobs.clear()}
function hand(a){
 const size=clamp(.86+(a.y-530)*.0009,.8,1.13);
 return {x:a.x+(Math.abs(a.vx)>4?Math.sign(a.vx):a.dir||1)*47*size,y:a.y-45*size,depth:a.y+67,scale:size*.81}
}
// The guest's seat is the stable address. Use the closest linked table when available.
function destination(j,t,s,guest,door){
 const plot=door?.plan?.items;
 if(plot!==j.plot||j.seat!==t.seat){
  j.seat=t.seat;j.plot=plot;j.table=null;
  const chair=plot?.find(f=>f.id===t.seat%1000);
  if(chair){
   let best=124;
   for(const f of plot)if(tables.includes(f.k)){
    const d=Math.hypot(f.x-chair.x,f.y-chair.y);if(d>=best)continue;
    best=d;
    const surface=(window.DuskParlorArt[f.k]?.surface||78)*f.size/100;
    const dx=(chair.x<f.x?-1:1)*Math.min(23,.27*f.size);
    j.table={x:door.x-222+f.x+dx,y:f.y-surface,depth:Math.max(f.y+105,f.y+f.z+7)}
   }
  }
 }
 if(j.table)return j.table;
 if(!guest)return null;
 return {x:guest.x+(guest.dir||1)*45,y:guest.y-43,depth:guest.y+88}
}
function wagon(j,t,s,pos,direction,opacity,inside){
 const k=pos.scale||1;
 if(!j.cart)j.cart=element(s.layer,inside?'dcqWork':'dcqCart',t,trolleyArt);
 const x=pos.x-direction*64*k;
 const angle=Math.round((pos.x-(j.startX??=pos.x))*direction*6.4);
 if(j.angle!==angle){j.angle=angle;j.cart.style.setProperty('--dcq-wheel',angle+'deg')}
 if(j.direction!==direction){j.direction=direction;j.cart.style.setProperty('--dcq-facing',direction)}
 place(j.cart,x,pos.y+2,pos.y+4,k,opacity);
 return {x,y:pos.y-34*k,depth:pos.y+69}
}
function run(j,t,s,pos,dir,pose,opacity){
 if(!j.runner){
  j.runner=element(s.layer,'dcqCourier',t);
  j.model=t.pet||{};
 }
 if(j.pose!==pose){
  j.pose=pose;j.runner.innerHTML=window.duskCritter(j.model,pose);
 }
 if(j.dir!==dir){j.runner.style.setProperty('--dcq-dir',dir);j.dir=dir}
 place(j.runner,pos.x,pos.y,pos.y+5,pos.scale||1,opacity)
}
// 0–1.6s leaves the shop. The matching outdoor route deposits the tray at
// 5.2s. The pet returns even if the recipient picks up as soon as it lands.
function indoor(j,t,s,host,age,dt,stamp,engaged){
 const pet=host?.buddy;
 if(!pet||age>=8200)return;
 const departing=age<1600,returning=age>6750;
 const id=host===s.me?s.uid:t.shop;
 engaged.add(id);
 vanishing(j,pet,!departing&&!returning);
 if(!departing&&!returning){
  remove(j,'cart');remove(j,'tray');pet.vx=pet.vy=0;return
 }
 const offset=ctx.offset?.()||[0,0];
 const start=j.pickup||={x:pet.x||636+offset[0],y:pet.y||575+offset[1]};
 const door={x:700,y:802},home={x:clamp(host.x-(host.dir||1)*90,85,1315),y:host.y+10};
 const amount=departing?ease(age,0,1590):ease(age,6750,8170);
 const pt=departing?arc(start,door,amount):arc(door,home,amount);
 pt.x+=(departing?-45:45)*Math.sin(amount*Math.PI);
 const dir=Math.abs(pt.x-pet.x)>1?Math.sign(pt.x-pet.x):pet.dir||1;
 const dx=pt.x-pet.x,dy=pt.y-pet.y;
 pet.vx=dx/Math.max(dt,.001);pet.vy=dy/Math.max(dt,.001);
 pet.x=pt.x;pet.y=pt.y;pet.dir=dir;
 if(departing){
  const point=wagon(j,t,s,pt,start.x<door.x?1:-1,1-phase(age,1340,1590),true);
  dish(j,t,s,'dcqOnCart',point,.72,1-phase(age,1340,1590))
 }else{
  remove(j,'cart');remove(j,'tray');
  if(amount>.94){pet.gesture='heart';pet.until=stamp+850;pet.vx=pet.vy=0}
 }
}
function outdoor(j,t,s,host,guest,age,door){
 const landing=destination(j,t,s,guest,door);
 const entrance={x:door?.x??(Math.floor(t.seat/1000)*444+222),y:520};
 const buddy=t.via==='buddy';
 if(buddy&&age<8200){
  const real=host?.buddy;
  vanishing(j,real,true);
  const side=(guest?.x??landing?.x??entrance.x)<entrance.x-12?-1:1;
  const chair=door?.plan?.items.find(f=>f.id===t.seat%1000);
  const gx=chair?entrance.x-222+chair.x:guest?.x??entrance.x,gy=chair?.y??guest?.y??585;
  const stop=j.stop||={x:clamp(gx+side*24,64,4820),y:clamp(gy+92,627,746),side};
  if(age>=1450&&(age<7050||real)){
   const going=age<5410;
   const home=real?{x:clamp(host.x-(host.dir||1)*87,64,4820),y:clamp(host.y+12,535,745)}:entrance;
   const to=going?stop:home;
   const k=going?ease(age,1450,4480):ease(age,5410,real?8110:7040);
   const pt=going?arc(entrance,stop,k,-28):arc(stop,home,k,-18);
   if(!reduced.matches)pt.x+=Math.sin(k*Math.PI)*(going?23:-23)*stop.side;
   const dir=going?stop.side:to.x<stop.x?-1:1;
   const alpha=going?phase(age,1450,1770):real?1:1-phase(age,6720,7050);
   pt.scale=clamp(.86+(pt.y-530)*.0009,.85,1.12);
   const pose=going&&k===1?'love':!going&&k>.96?'idle':'run';
   run(j,t,s,pt,dir,pose,alpha);
   if(going){
    const cart=wagon(j,t,s,pt,dir,alpha,false),p=ease(age,4450,5200);
    if(!p||!landing) dish(j,t,s,'dcqOnCart',cart,.7*pt.scale,alpha*(landing?1:1-p));
    else if(p<1){
     const item=arc(cart,landing,p,reduced.matches?0:33);
     dish(j,t,s,'dcqPass',item,.7+.09*Math.sin(p*Math.PI))
    }
   }else remove(j,'cart');
   if(real&&!going){real.x=pt.x;real.y=pt.y}
  }else{remove(j,'runner');remove(j,'cart')}
 }else{
  releaseBuddy(j);remove(j,'runner');remove(j,'cart')
 }
 if(t.stage===6||!landing||!guest||!t.present){
  if(!buddy||age>=5200)remove(j,'tray');
  return
 }
 if(buddy&&age<5200)return;
 if(!buddy&&host&&age<770){
  const source=j.from||=hand(host),k=ease(age,0,770);
  dish(j,t,s,'dcqPass',arc(source,landing,k,reduced.matches?0:42),mix(source.scale,.7,k))
 }else dish(j,t,s,'dcqArrival',landing,.7)
}
function frame(tickets,lookup,now,dt,worldTime,engaged){
 if(!tickets.length&&!jobs.size)return;
 const s=ctx.scene();if(!s.layer)return;
 const live=new Set();
 for(const t of tickets){
  if(!t.patio||t.stage<4||t.stage>6)continue;
  const age=Math.max(0,now-t.sent);
  const host=lookup(t.shop);
  if(t.stage===4&&(s.inside||!host))continue;
  if(t.stage===6&&(t.via!=='buddy'||age>=8200))continue;
  if(s.inside&&(t.via!=='buddy'||age>=8200))continue;
  live.add(t.id);
  let j=jobs.get(t.id);
  if(!j){j={};jobs.set(t.id,j)}
  carrier(j,t.stage===4?host:null);
  if(t.stage===4){
   const source=hand(host);dish(j,t,s,'dcqCarry',source,source.scale);continue
  }
  if(s.inside)indoor(j,t,s,host,age,dt,worldTime,engaged);
  else outdoor(j,t,s,host,lookup(t.guest),age,s.doors?.find(d=>d.id===t.shop)||s.doors?.[Math.floor(t.seat/1000)])
 }
 for(const [id,j] of jobs)if(!live.has(id)){clear(j);jobs.delete(id)}
}
return {frame,reset};
};
