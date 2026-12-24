// Run with node vault-test.mjs. Tabs share a browser profile, never a session object.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const databases = new Map(), plans = new Map();
const request = result => {
  const req = {result};
  queueMicrotask(() => req.onsuccess());
  return req;
};
// Asynchronous IDB subset for the vault. Use real Web Crypto for snapshots.
const indexedDB = {
  open(name) {
    if (!databases.has(name)) databases.set(name, new Map());
    const rows = databases.get(name);
    const store = {
      get: key => request(rows.get(key)),
      count: key => request(Number(rows.has(key))),
      put: (value,key) => rows.set(key,value)
    };
    return request({
      transaction() {
        const tx = {objectStore: () => store, abort() { tx.aborted = true; }};
        setImmediate(() => tx.aborted ? tx.onabort?.() : tx.oncomplete?.());
        return tx;
      }
    });
  }
};
function tab(live=true) {
  const window = {crypto, indexedDB};
  const document = {documentElement:{hasAttribute: attr => live && attr === 'data-street'}};
  const localStorage = {getItem: name => plans.get(name) ?? null};
  const context = {window,document,localStorage,crypto,indexedDB,TextEncoder,TextDecoder,structuredClone};
  for (const file of ['vault','parlor-art','terrace-art','parlor','terrace']) {
    runInNewContext(readFileSync(new URL('./client/'+file+'.js',import.meta.url),'utf8'),context);
  }
  const parlor = window.DuskParlor({});
  const terrace = window.DuskTerrace({P:parlor});
  return {vault:window.duskVault,parlor,terrace};
}

const guest = {id:1, guest:true, saveKey:crypto.randomUUID()};
const account = {...guest, guest:false, username:'lantern'};
const other = {id:2, guest:false, saveKey:crypto.randomUUID()};
const state = {entries:[{text:'Personal journal'}],pet:{name:'Mocha'},market:{stars:42}};
const interior = 'dusk.parlor.1.cafe.draft', exterior = 'dusk.quay.front.1.cafe.draft';
const offline = tab(false);
assert.equal(await offline.vault.open(),null);
assert.equal(offline.vault.localKey(exterior),exterior);
await offline.vault.save({edition:'standalone'});
assert.ok(databases.has('DuskEveningV1'));

const original = tab();
assert.throws(() => original.vault.localKey(interior));
await assert.rejects(original.vault.open({guest:true}), /profile unavailable/);
assert.equal(await original.vault.open(guest), null);
plans.set(original.vault.localKey(interior),JSON.stringify(original.parlor.preset({},5)));
plans.set(original.vault.localKey(exterior),JSON.stringify({...original.terrace.preset({},2),title:'Moonlight'}));
const first = original.vault.save({market:{stars:1}});
const last = original.vault.save(state);
await original.vault.flush();
await Promise.all([first,last]);
await assert.rejects(original.vault.open(other), /Reload/);

const second = tab();
assert.equal(await second.vault.open(other),null);
assert.equal(second.parlor.read('cafe'), null);
assert.equal(second.terrace.draftFor('cafe'), null);
await second.vault.save({entries:[]});

const again = tab();
assert.deepEqual(JSON.parse(JSON.stringify(await again.vault.open(account))),state);
assert.equal(again.parlor.read('cafe').items.length,0);
assert.equal(again.terrace.draftFor('cafe').title,'Moonlight');
await again.vault.save({...state,market:{stars:43}});
await assert.rejects(original.vault.save(state),/Another tab/);
assert.equal((await tab().vault.open(account)).market.stars,43);
assert.equal((await tab(false).vault.open()).edition,'standalone');
console.log('Vault passed guest upgrade, profile isolation, private shop drafts, revision conflicts and offline saves.');
