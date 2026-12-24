// Store one versioned, authenticated snapshot. The key belongs to this browser
// profile. It prevents plaintext storage, but it is not an app passcode.
window.duskVault = (() => {
  let db, key, revision = 0, pending = Promise.resolve();
  const fail = message => new Error(message);
  function request(r) {
    return new Promise((resolve,reject)=>{
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>reject(r.error);
    });
  }
  function transaction(task) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("journal","readwrite");
      let problem;
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(problem || tx.error || fail("The update was interrupted."));
      task(tx.objectStore("journal"),msg=>{problem=fail(msg);tx.abort()});
    });
  }
  async function open(){
    if (!window.crypto?.subtle || !window.indexedDB) throw fail("This browser cannot open the private journal.");
    const start=indexedDB.open("DuskEveningV1",1);
    start.onupgradeneeded=()=>start.result.createObjectStore("journal");
    db=await request(start);
    const candidate=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    await transaction((store,abort)=>{
      const get=store.get("key");
      get.onsuccess=()=>{
        if(get.result){key=get.result;return}
        const check=store.count("data");
        check.onsuccess=()=>{
          if(check.result) return abort("Journal key unavailable.");
          key=candidate;store.put(key,"key");
        };
      };
    });
    const record=await request(db.transaction("journal").objectStore("journal").get("data"));
    if(!record)return null;
    const bytes=await crypto.subtle.decrypt({name:"AES-GCM",iv:record.iv},key,record.payload);
    revision=record.revision;
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function save(data){
    const bytes=new TextEncoder().encode(JSON.stringify(data));
    const job=pending.then(async()=>{
      if(!key)throw fail("Device storage is unavailable.");
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const payload=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,bytes);
      await transaction((store,abort)=>{
        const get=store.get("data");
        get.onsuccess=()=>{
          if((get.result?.revision||0)!==revision) return abort("Another tab changed Dusk. Copy any new writing, then reload.");
          store.put({revision:revision+1,iv,payload},"data");
        };
      });
      revision++;
    });
    pending=job.catch(()=>{});
    return job;
  }
  return {open,save};
})();
