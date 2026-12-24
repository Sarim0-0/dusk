// Run the bundled Worker against a disposable database and captured mail.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import worker from './dist/server/index.js';

const db=new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys=ON');
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
const src=readFileSync('preview.mjs','utf8');
const DB=new Function('db',src.slice(src.indexOf('function atomic('),src.indexOf("db.exec('CREATE TABLE IF NOT EXISTS _preview_migrations"))+
 src.slice(src.indexOf('const stats ='),src.indexOf('const server ='))+';return DB')(db);
const origin='https://game.example';
const env={DB,SAVE_KEY:randomBytes(32).toString('base64'),PUBLIC_ORIGIN:origin};
const mailbox=[];
globalThis.fetch=async (url,options)=>{
 const message=JSON.parse(options.body);
 const brevo=url==='https://api.brevo.com/v3/smtp/email';
 assert(brevo||url==='https://api.resend.com/emails');
 assert.equal(brevo?options.headers['api-key']:options.headers.Authorization,brevo?'test':'Bearer test');
 const text=message.text||message.textContent;
 assert(text.includes(origin+'/#'));
 mailbox.push(text.match(/#(?:verify|reset)=([0-9a-f]{64})/)[1]);
 return new Response('{}',{status:201})
};
function client(){
 let cookie='',player=0;
 return async (path,data,expected=200,override=player)=>{
  const res=await worker.fetch(new Request(origin+'/auth/'+path,{
   method:data?'POST':'GET',headers:{origin,cookie,'X-Dusk-Player':String(override),'Content-Type':'application/json'},
   body:data?JSON.stringify(data):undefined
  }),env);
  const result=await res.json();
  assert.equal(res.status,expected,path+' '+JSON.stringify(result.error));
  if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
  if(result.saveKey)player=result.id;
  return result
 }
}
const left=client(),right=client(),guest=client();
const credentials={email:'test@example.invalid',password:'twelve plus characters'};
assert.equal((await left('session')).mailEnabled,false);
await left('save',null,403);
await left('forgot',credentials,400);
Object.assign(env,{MAIL_FROM:'hello@example.invalid',RESEND_API_KEY:'test'});
const signed=await left('signup',{...credentials,username:'Dahlia'});
assert.equal(signed.verificationSent,true);
assert.equal(signed.verified,false);
assert.equal(mailbox.length,1);
await right('session');await guest('session');
const other=await right('login',credentials);
assert.equal(other.id,signed.id);
await right('save',null,409,signed.id+1);
const snapshot={version:1,game:{prefs:{scene:'lake'},pet:{name:'Meadow'},home:{rooms:[]},
 walkCloset:{outfits:['coffee']},boutique:{draft:'cinnamon'}},plans:{sample:'private'}};
assert.equal((await left('save')).snapshot,null);
await left('save',{revision:0,snapshot:{...snapshot,game:{...snapshot.game,entries:[]}}},400);
await left('save',{revision:0,snapshot});
assert.deepEqual((await right('save')).snapshot,snapshot);
assert.equal((await right('save?meta=1')).snapshot,undefined);
assert.equal((await right('save',{revision:0,snapshot},409)).conflict,true);
assert(!db.prepare('SELECT payload FROM cloud_chunks').get().payload.includes('Meadow'));
const large={...snapshot,journal:{writing:randomBytes(650000).toString('base64')}};
await right('save',{revision:1,snapshot:large});
assert(db.prepare('SELECT COUNT(*) AS n FROM cloud_chunks').get().n>1);
assert.deepEqual((await left('save')).snapshot,large);
await left('save',{revision:2,snapshot});
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM cloud_chunks').get().n,1);
await guest('forgot',credentials);
assert.equal(mailbox.length,1);
await left('resend',{});
await guest('verify',{token:mailbox[0]},400);
assert((await guest('verify',{token:mailbox[1]})).needsPassword);
await guest('verify',{token:mailbox[1],password:credentials.password});
assert((await left('session')).verified);
await left('verify',{token:mailbox[1]},400);
env.BREVO_API_KEY='test';
assert.deepEqual(await guest('forgot',{email:'unknown@example.invalid'}),await guest('forgot',credentials));
assert.equal(mailbox.length,3);
db.exec("UPDATE account_tokens SET expires=1 WHERE purpose='reset'");
await guest('reset',{...credentials,token:mailbox[2]},400);
await guest('forgot',credentials);
const updated={...credentials,password:'an entirely new password'};
await guest('reset',{...updated,token:mailbox[3]});
await guest('reset',{...credentials,token:mailbox[3]},400);
await left('save',null,409);await right('save',null,409);
await guest('login',credentials,401);
assert.equal((await guest('login',updated)).id,signed.id);
assert.deepEqual((await guest('save')).snapshot,snapshot);
await guest('recovery',credentials,401);
const old=await guest('recovery',updated);
const fresh=await guest('recovery',updated);
assert.equal(new Set(fresh.codes).size,6);
await guest('reset',{...credentials,code:old.codes[1]},400);
await guest('reset',{...credentials,email:'unknown@example.invalid',code:fresh.codes[0]},400);
assert((await guest('reset',{...credentials,code:fresh.codes[0]})).signedOut);
await left('session');
await left('reset',{...credentials,code:fresh.codes[1]},400);
assert.equal((await left('login',credentials)).saveKey,signed.saveKey);
assert.deepEqual((await left('save')).snapshot,snapshot);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM account_tokens').get().n,0);
console.log('Cloud saves, large encrypted snapshots, conflicts, email links, expiration, codes, revocation and recovery passed.');
