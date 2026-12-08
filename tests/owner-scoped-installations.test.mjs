// Historical owner-identification cases use fixed evidence, independent of daily current feeds.
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import{readFileSync}from'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),ctx=vm.createContext({Intl,Date,Map,Set,structuredClone});vm.runInContext(read('installation-model-bindings-20261203.js'),ctx);
const rules=ctx.__SLOPRO_INSTALLATION_BINDINGS__,other=JSON.parse(read('tests/fixtures/reviewed-20261206-other-store-number-floors-current.json')),vegas=JSON.parse(read('tests/fixtures/reviewed-20261206-vegas-number-floor-current.json'));
const stores=[...other.stores,vegas],roster=[...new Map([...stores.flatMap(s=>s.models.filter(m=>m.machine_index!==null)),...rules.approved,...rules.scopedApprovals].map(m=>[m.machine_index,m])).values()];
const feed=s=>s.store_id==='shinjuku_southeast'?s:{schema:'SLOPRO_OTHER_STORE_NUMBER_FLOORS_V1',stores:[s]},resolve=(s,models=roster)=>{const r=rules.resolveFeed(feed(s),models);return r.stores?.[0]??r;};
test('the six owner-identified rows bind all remaining25 seats without changing original labels or numbers',()=>{
 assert.equal(rules.scopedApprovals.length,6);assert.equal(rules.scopedApprovals.reduce((n,b)=>n+b.numbers.length,0),25);
 const expected={'絆2天膳':50,'ゴジラ対エヴァンゲリオン':87273014,'L頭文字D':123,'北斗の拳 天昇':25,'L聖闘士星矢':77};
 for(const b of rules.scopedApprovals){assert.equal(b.machine_index,expected[b.public_name]);const store=stores.find(s=>s.store_id===b.store_id),before=JSON.stringify(store),out=resolve(store),row=out.models.find(m=>m.public_name===b.public_name);
 assert.equal(row.machine_index,b.machine_index);assert.equal(row.model_id,b.model_id);assert.deepEqual(Array.from(row.numbers,n=>n.number).sort(),Array.from(b.numbers));assert.equal(JSON.stringify(store),before);
 if(b.public_name==='L聖闘士星矢')assert.notEqual(row.machine_index,90237143);
 }
 for(const s of stores){const out=resolve(s);assert.equal(out.models.filter(m=>!roster.some(r=>r.machine_index===m.machine_index&&r.model_id===m.model_id)).reduce((n,m)=>n+m.numbers.length,0),0);}
});
test('provider mislabelling and abbreviated names never become global aliases or switch different numbered rows',()=>{
 for(const b of rules.scopedApprovals){const store=structuredClone(stores.find(s=>s.store_id===b.store_id));const original=store.models.find(m=>m.public_name===b.public_name);original.machine_index=null;original.model_id=null;
 const elsewhere={...store,store_id:'different_store'};assert.equal(resolve(elsewhere).models.find(m=>m.public_name===b.public_name).machine_index,null);
 const changed=structuredClone(store);changed.models.find(m=>m.public_name===b.public_name).numbers[0].number='999999';assert.equal(resolve(changed).models.find(m=>m.public_name===b.public_name).machine_index,null);
 const missing=roster.filter(m=>m.machine_index!==b.machine_index);assert.equal(resolve(store,missing).models.find(m=>m.public_name===b.public_name).machine_index,null);
 const assigned=structuredClone(store);Object.assign(assigned.models.find(m=>m.public_name===b.public_name),{machine_index:26,model_id:'fixed34:26'});assert.equal(resolve(assigned).models.find(m=>m.public_name===b.public_name).machine_index,26);
 assert.equal(original.machine_index,null);
 }
 const hok=rules.scopedApprovals.find(b=>b.public_name==='北斗の拳 天昇');assert.deepEqual(Array.from(hok.numbers),['2047','2048','2049','2050','2051','2052']);assert.equal(hok.store_id,'kaleido_shinjuku');
});
