// Run with node regular-book-test.mjs. Use the production illustrations without a browser or server.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

let click,tick,html,title,closed,focused,home;
const fields={'.rbQuestions':{},'.rbResponse':{},'.rbStatus':{}};
const panel={querySelector:key=>fields[key],querySelectorAll:()=>[]};
const browser=createContext({
 window:{},setInterval:fn=>{tick=fn},clearInterval:()=>{},
 document:{addEventListener:(name,fn)=>{if(name==='click')click=fn},querySelector:s=>s.endsWith('.rb')?panel:null}
});
for(const name of ['icons','walkers','neighbors','goods','critter','regular-book']){
 const filename='client/'+name+'.js';
 runInContext(readFileSync(new URL(filename,import.meta.url),'utf8'),browser,{filename});
}
const {DuskRegularBook,DuskNeighbors:cast,duskIcons}=browser.window;
const state={visits:[0,1,2,3,4,5,6,7,8,9],book:[],stars:87,locals:{open:true,pace:'steady',invite:null}};
const live={status:'Ordering',hasOrder:true,canTalk:true,sameScene:true};
const book=DuskRegularBook({
 esc:t=>String(t).replaceAll('<','&lt;'),icon:id=>{assert.ok(duskIcons[id],id);return ''},
 show:(kind,name,content)=>{assert.equal(kind,'neighbors');html=content;title=name;closed=false},
 data:()=>state,inspect:i=>i===2?live:null,
 invite:i=>{state.locals.invite=i;state.locals.open=true},
 toggle:()=>{state.locals.open=!state.locals.open},pace:v=>{state.locals.pace=v},
 talk:(i,q)=>cast[i].chat[q].reply,close:()=>{closed=true},
 focus:i=>{assert(closed);focused=i},come:()=>{assert(closed);home=true}
});
function press(rb,i,extra={}){
 assert.ok(html.includes('data-rb="'+rb+'"'),rb);
 click({target:{closest:()=>({dataset:{rb,i,...extra},closest:()=>panel})}});
}

book.open();
assert.equal((html.match(/data-rb="person"/g)||[]).length,10);
assert.equal((html.match(/class="dwSprite"/g)||[]).length,10);
assert.match(html,/87 stars/);
for(const [i,p] of cast.entries()){
 book.person(i);
 assert.equal(title,p.name);
 assert.ok(html.includes(p.job)&&html.includes(p.trait));
 assert.equal(html.includes('class="rbPet"'),!!p.pet);
 assert.equal((html.match(/class="rbFilled"/g)||[]).length,Math.min(5,state.visits[i]));
 assert.ok(html.includes('Fictional local · '+(i>=5?'Old friend':i>=3?'Regular':i?'Familiar':'New face')));
 assert.doesNotMatch(html,/NaN|undefined/);
 assert.equal(p.chat.length,3);
 for(const q of p.chat)assert.ok(html.includes(q.ask));
}
press('open');
press('toggle');assert(!state.locals.open);
press('pace',undefined,{pace:'slow'});assert.equal(state.locals.pace,'slow');
press('person','0');press('invite','0');
assert(state.locals.open&&state.locals.invite===0&&html.includes('Invited'));
book.person(2);
press('talk','2',{ask:'0'});
assert.ok(fields['.rbResponse'].innerHTML.includes(cast[2].chat[0].reply));
live.status='Leaving';live.canTalk=false;live.hasOrder=false;tick();
assert(fields['.rbQuestions'].hidden);
assert.match(fields['.rbStatus'].innerHTML,/Leaving/);
press('focus','2');assert.equal(focused,2);
book.open();press('come');assert(home);

for(const kind of ['cafe','florist','bakery']){
 state.book=[{p:0,title:'Test '+kind,picks:[1,2,3],kind,color:'#ffccaa',stars:2,note:'<script>bad'}];
 book.person(0);
 assert.match(html,/class="rbArt"[^>]*><svg/);
 assert.ok(html.includes('Test '+kind)&&html.includes('&lt;script>bad'));
 assert.doesNotMatch(html,/NaN|undefined|<script>/);
}
console.log('Regulars book passed: 10 profiles, milestones, portraits, traffic, invites, chat, live status, navigation and all three order illustrations.');
