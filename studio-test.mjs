// Check the same artwork and player message schema used in the studio and live market.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const scope={window:{}};
for(const module of ['face-art','hair-art','clothes-art','style-data','walkers','mirror-art']){
 vm.runInNewContext(read('client/'+module+'.js'),scope,{filename:module+'.js'})
}
const {DuskStyle:S,DuskWalker:render}=scope.window;
const worker=read('worker/index.js');
const publicLooks=Function(worker.slice(0,worker.indexOf('// Live orders'))+';return publicLooks')();
const fromServer=outfit=>JSON.parse(publicLooks({outfit,pet:{animal:'fox'}})[0]);
const legacy={skin:'#f3b98c',hair:'#5e3338',coat:'#2d9092',accent:'#f5b545',cut:1,hat:1};
assert.deepEqual(fromServer(legacy),legacy);
const sample=overrides=>S.clean({...S.defaultLook,...overrides});
const plain=v=>JSON.parse(JSON.stringify(v));
let count=0;
function check(o){
 const shared=fromServer({...o,private:'Test',label:'private',closet:['saved']});
 assert.deepEqual(shared,plain(o));
 const svg=render(shared);
 assert.ok(!/undefined|NaN|Infinity|\[object/.test(svg));
 for(const key of ['Rig','ArmL','ArmR','KneeL','KneeR','LegL','LegR','Eyes','Front','Back','Head']){
   assert.ok(svg.includes('class="dw'+key+'"'),key);
 }
 const defs=Array.from(svg.matchAll(/\bid="([^"]+)"/g),m=>m[1]);assert.equal(new Set(defs).size,defs.length);
 for(const m of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(defs.includes(m[1]),m[1]);
 return svg.replaceAll(/duskWalker\d+/g,'Avatar')
}
for(const [key,list] of Object.entries(S.styles)){
 // A cut's natural fringe matches a selectable fringe on some cuts.
 const shapes=new Set(list.map((_,i)=>[1,12].map(cut=>check(sample({cut,bottom:2,shoes:3,[key]:i}))).join('')));
 assert.equal(shapes.size,list.length,key);
 assert.throws(()=>fromServer({...sample(),[key]:list.length}),key);
 count+=list.length;
}
for(const [key,[lo,hi]] of Object.entries(S.scales)){
 assert.notEqual(check(sample({[key]:lo})),check(sample({[key]:hi})),key);
 for(const value of [lo-1,hi+1,lo+.5])assert.throws(()=>fromServer({...sample(),[key]:value}));
}
for(const key of Object.keys(S.colors)){
 const bad={...sample(),[key]:'invalid'};
 assert.equal(S.validate(bad),false);assert.throws(()=>fromServer(bad));
 assert.ok(!render(bad).includes('invalid'))
}
for(const [,set] of S.outfits){
 const model=sample({skin:'#643833',hair:'#954832',build:6,cut:11});
 const worn=S.dressOnly(model,set);
 for(const key of S.identity)assert.equal(worn[key],model[key]);
 check(worn);
}
assert.ok(S.validate(plain(sample())));
for(let n=0;n<130;n++){
 const o=sample();
 for(const [key,list] of Object.entries(S.styles))o[key]=(n*7+Math.floor(n/3))%list.length;
 for(const [key,range] of Object.entries(S.scales))o[key]=range[n%2];
 check(o)
}
console.log('Studio passed',count,'choices,',S.outfits.length,'outfits, palette validation, animated joints, legacy and live appearance round trips.');
