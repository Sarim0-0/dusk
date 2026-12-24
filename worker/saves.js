import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {Buffer} from 'node:buffer';

const limit=8*1024*1024;
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const meta=m=>({revision:m?.revision||0,updated:m?.updated||0});
const conflict=m=>Response.json({...meta(m),conflict:true},{status:409});
const aad=(player,rev)=>Buffer.from('dusk-v1/'+player+'/'+rev);
function seal(bytes,key,player,rev){
 const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,iv);
 cipher.setAAD(aad(player,rev));
 return Buffer.concat([iv,cipher.update(gzipSync(bytes,{level:3})),cipher.final(),cipher.getAuthTag()]).toString('base64');
}
function unseal(encoded,key,player,rev){
 const raw=Buffer.from(encoded,'base64'),dec=createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));
 dec.setAAD(aad(player,rev));dec.setAuthTag(raw.subarray(-16));
 const bytes=Buffer.concat([dec.update(raw.subarray(12,-16)),dec.final()]);
 return JSON.parse(gunzipSync(bytes,{maxOutputLength:limit}).toString('utf8'));
}
function validate(s){
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 if(!object(s)||s.version!==1||!object(s.game)||!object(s.plans)||!object(s.game.prefs)||!object(s.game.pet)||
    Object.keys(s.plans).length>32||s.journal&&!object(s.journal))fail(400,'Invalid save.');
 if(['entries','letters','draft','nights'].some(k=>Object.hasOwn(s.game,k)))fail(400,'Keep journal records separate.');
}
export async function saves(req,env,row,read){
 if(!row.registered)fail(403,'Create an account to sync progress.');
 const key=Buffer.from(env.SAVE_KEY||'','base64');
 if(key.length!==32)fail(503,'Cloud storage unavailable.');
 const db=env.DB,id=row.id;
 const q=(sql,...a)=>db.prepare(sql).bind(...a);
 const head=()=>q('SELECT revision,updated FROM cloud_saves WHERE player=?',id);
 if(req.method==='GET'){
  if(new URL(req.url).searchParams.get('meta')==='1')return Response.json(meta(await head().first()));
  const [h,c]=await db.batch([head(),q('SELECT payload FROM cloud_chunks WHERE player=? ORDER BY idx',id)]);
  const m=h.results[0];
  const snapshot=m?unseal(c.results.map(x=>x.payload).join(''),key,id,m.revision):null;
  return Response.json({...meta(m),snapshot});
 }
 const {revision,snapshot}=await read(req,limit+4096);
 if(!Number.isSafeInteger(revision)||revision<0)fail(400,'Invalid save revision.');
 validate(snapshot);
 const bytes=Buffer.from(JSON.stringify(snapshot));
 if(bytes.length>limit)fail(413,'This save exceeds 8 MiB.');
 const old=await head().first();
 if(meta(old).revision!==revision)return conflict(old);
 const now=Date.now(),next=revision+1,tag=randomBytes(16).toString('hex');
 const encrypted=seal(bytes,key,id,next);
 // A stale transaction cannot touch another writer's chunks, even on first save.
 const ops=[q(`INSERT INTO cloud_saves(player,revision,updated,tag)
   SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM dusk_sessions WHERE id=? AND player=? AND expires>?)
   AND (?=0 OR EXISTS(SELECT 1 FROM cloud_saves WHERE player=? AND revision=?))
   ON CONFLICT(player) DO UPDATE SET revision=excluded.revision,updated=excluded.updated,tag=excluded.tag
   WHERE cloud_saves.revision=? RETURNING revision,updated`,id,next,now,tag,row.sid,id,now,revision,id,revision,revision),
   q('DELETE FROM cloud_chunks WHERE player=? AND EXISTS(SELECT 1 FROM cloud_saves WHERE player=? AND tag=?)',id,id,tag)];
 const size=512*1024;
 for(let i=0;i<encrypted.length;i+=size)
  ops.push(q('INSERT INTO cloud_chunks(player,idx,payload) SELECT player,?,? FROM cloud_saves WHERE player=? AND tag=?',i/size,encrypted.slice(i,i+size),id,tag));
 const [write]=await db.batch(ops);
 return write.results[0]?Response.json(meta(write.results[0])):conflict(await head().first());
}
