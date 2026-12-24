/* Reuse original Room art. A displayed recipe keeps its design and leaves the note out. */
window.makeShopDisplay=function({art,esc,btn,scene,stylePanel,getShop,getRecipes,flash,safeGift}){
const pieces=window.duskPieces,$=s=>document.querySelector(s);
const groups=['Recipes','Plants','Lights','Decor','Objects','Furniture','Pets'];
const eligible=Object.keys(pieces).filter(k=>groups.includes(pieces[k].category));
let serial=0,selected=-1,group='Plants',drag=null;
const arr=()=>getShop().display||=[];
const visual=o=>o.recipe?{w:150,h:130,name:o.recipe.title}:pieces[o.k];
const position=o=>`translate(${o.x} ${o.y}) rotate(${o.r}) scale(${(o.flip?-1:1)*o.size/100} ${o.size/100})`;
function graphic(o){
 if(o.recipe)return art(o.recipe).replace('<svg ','<svg width="150" height="130" ');
 return pieces[o.k].draw(o.a,o.b,'shopObject'+(++serial),true);
}
function layer(shop,editing=false){
 return (shop.display||[]).map((o,i)=>{
  const {w,h,name}=visual(o);
  return `<g data-dis="${i}" transform="${position(o)}"><title>${esc(name)}</title>
   <g transform="translate(${-w/2} ${-h/2})">${graphic(o)}
   <rect x="-1" y="-1" width="${w+2}" height="${h+2}" rx="6" fill="transparent" ${editing&&i===selected?'stroke="#ffecb3" stroke-dasharray="6 4" stroke-width="2" vector-effect="non-scaling-stroke"':''}/></g></g>`;
 }).join('');
}
function start(i=-1){drag=null;selected=i}
function add(rec){
 const a=arr();if(a.length>=40){flash('Select a piece to replace. Each display holds 40 pieces.');return}
 const recipe=typeof rec==='object';
 const [c,b]=recipe?[rec.color,'#fff0bb']:pieces[rec].colors;
 const o={x:recipe?570:475+(a.length%5)*34,y:recipe?434:535,r:0,flip:false,size:recipe?75:85,a:c,b};
 if(recipe){o.recipe=safeGift(rec);o.recipe.note=''}else o.k=rec;
 selected=a.push(o)-1;stylePanel();scene();
}
function thumb(k){
 const p=pieces[k];
 return `<button data-m="addProp" data-mv="${k}"><svg viewBox="-8 -8 ${p.w+16} ${p.h+16}" fill="none" stroke-linejoin="round" stroke-linecap="round">${p.draw(...p.colors,'scat'+(++serial),true)}</svg><span>${esc(p.name)}</span></button>`;
}
function panel(){
 const a=arr(),o=a[selected];
 const range=(key,name,min,max)=>`<label>${name}<input type="range" min="${min}" max="${max}" data-position="${key}" value="${o[key]}"></label>`;
 return `<div class="shopDisplay">
 ${a.length?`<label class="mShelfLine">Display <select id="pickProp"><option value="-1">Add pieces</option>${a.map((item,i)=>`<option value="${i}" ${i===selected?'selected':''}>${i+1}. ${esc(visual(item).name)}</option>`).join('')}</select></label>`:''}
 ${o?`<p class="sub">Drag the piece in the preview or use the sliders.</p><div class="pinControls">${range('x','Across',0,960)}${range('y','Down',0,710)}${range('size','Size',25,225)}${range('r','Turn',-180,180)}</div>
 <div class="mActions">${['a','b'].slice(0,o.recipe?1:2).map(k=>`<input type="color" aria-label="${k==='a'?'Main':'Accent'} color" data-position="${k}" value="${o[k]}">`).join('')}${btn('prop','Flip','','flip','mSoft')+btn('prop','To front','','front','mSoft')+btn('prop','Remove','','remove','mSoft')}</div>
 ${btn('prop','Add another','Plus','new','outline')}`:
 `<p class="sub">Choose a piece, then drag it into place. You can put your own recipes on display.</p>
 <div class="mChoices">${groups.map(k=>btn('propGroup',k,'',k,'',group===k)).join('')}</div>
 <div class="propCatalog">${group==='Recipes'?getRecipes().map((g,i)=>`<button data-m="pinRecipe" data-mv="${i}">${art(g)}<span>${esc(g.title)}</span></button>`).join('')||'<p class="sub">Save a recipe after making a gift or serving an order.</p>':
 eligible.filter(k=>pieces[k].category===group).map(thumb).join('')}</div>`}
 </div>`;
}
function act(k,v){
 if(k==='propGroup'){group=v;stylePanel();return}
 if(k==='addProp'&&eligible.includes(v)){add(v);return}
 if(k==='pinRecipe'){add(getRecipes()[Number(v)]);return}
 const a=arr(),o=a[selected];if(!o)return;
 if(v==='new')selected=-1;
 if(v==='flip')o.flip=!o.flip;
 if(v==='front'){a.push(...a.splice(selected,1));selected=a.length-1}
 if(v==='remove'){a.splice(selected,1);selected=-1}
 stylePanel();scene();
}
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='pickProp'){start(Number(t.value));stylePanel();scene();return}
 const k=t.dataset.position;if(!k)return;
 const o=arr()[selected];if(!o)return;
 o[k]=t.type==='range'?Number(t.value):t.value;
 if(k==='a'&&o.recipe)o.recipe.color=o.a;
 scene();
});
const pt=(e,svg)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
document.addEventListener('pointerdown',e=>{
 const g=e.target.closest('#previewShop [data-dis]');if(!g||e.button!==0||!$('.shopDisplay'))return;
 e.preventDefault();const host=$('#previewShop');selected=+g.dataset.dis;
 const o=arr()[selected],p=pt(e,host.firstElementChild);
 host.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,dx:o.x-p.x,dy:o.y-p.y};
 stylePanel();scene();
});
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const svg=$('#previewShop>svg'),o=arr()[selected];if(!svg||!o)return;
 const p=pt(e,svg);o.x=Math.max(0,Math.min(960,Math.round(p.x+drag.dx)));o.y=Math.max(0,Math.min(710,Math.round(p.y+drag.dy)));
 svg.querySelector(`[data-dis="${selected}"]`).setAttribute('transform',position(o));
 for(const k of ['x','y'])$(`[data-position="${k}"]`).value=o[k];
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null});
return {panel,start,layer,add,act,eligible};
};
