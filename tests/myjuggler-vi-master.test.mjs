// Historical owner-identification cases use fixed evidence, independent of daily current feeds.
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const box=vm.createContext({Intl,Date,Map,Set,structuredClone});box.window=box;
vm.runInContext(read('installation-model-bindings-20261203.js'),box);vm.runInContext(read('all-targets-sheet-priority-20261004.js'),box);
const binding=box.__SLOPRO_INSTALLATION_BINDINGS__,vi=binding.approved.find(b=>b.machine_index===154);
const model=b=>({machine_index:b.machine_index,model_id:b.model_id,machine_name:b.canonical_name,target_status:'TARGET_STATUS_UNKNOWN',go_ready:false,field_validated:false,research_only:true,profiles:{eq:[],non_eq:[]}});
const feeds=()=>[...JSON.parse(read('tests/fixtures/reviewed-20261206-other-store-number-floors-current.json')).stores,JSON.parse(read('tests/fixtures/reviewed-20261206-vegas-number-floor-current.json'))];
const roster=()=>[...new Map([...feeds().flatMap(s=>s.models.filter(m=>m.machine_index!==null).map(m=>({machine_index:m.machine_index,model_id:m.model_id,machine_name:m.public_name}))),...binding.approved.map(model),...binding.scopedApprovals.map(b=>model({...b,canonical_name:b.canonical_name}))].map(m=>[m.machine_index,m])).values()];
test('VI connects exactly 97 numbered seats across four stores without changing V or installation evidence',()=>{
 assert.equal(vi.model_id,'published:マイジャグラーvi');
 const expected={shinjuku_kabukicho:61,seibu_shinjuku:14,kaleido_shinjuku:12,shinjuku_southeast:10};
 const pending={shinjuku_kabukicho:0,seibu_shinjuku:0,kaleido_shinjuku:0,shinjuku_southeast:0};
 for(const store of feeds()){
  const input=JSON.stringify(store),m=store.models.find(m=>m.public_name.normalize('NFKC')==='マイジャグラーVI');assert.equal(m.numbers.length,expected[store.store_id]);
  const feed=store.schema==='SLOPRO_VEGAS_NUMBER_FLOOR_CURRENT_V1'?store:{schema:'SLOPRO_OTHER_STORE_NUMBER_FLOORS_V1',stores:[store]};
  const r=binding.resolveFeed(feed,roster()),out=r.stores?.[0]??r;
  const connected=out.models.find(m=>m.model_id===vi.model_id);assert.equal(connected.machine_index,154);assert.deepEqual(connected.numbers,m.numbers);assert.equal(JSON.stringify(store),input);
  const v=store.models.find(m=>m.model_id==='published:マイジャグラーv');if(v)assert.deepEqual(out.models.find(m=>m.model_id===v.model_id),v);
  const n=out.models.filter(m=>!roster().some(r=>r.machine_index===m.machine_index&&r.model_id===m.model_id)).reduce((n,m)=>n+m.numbers.length,0);assert.equal(n,pending[store.store_id]);
  const unresolved=structuredClone(feed);const viRow=(unresolved.stores?.[0]??unresolved).models.find(m=>m.public_name.normalize('NFKC')==='マイジャグラーVI');viRow.machine_index=null;viRow.model_id=null;const without=roster().filter(m=>m.machine_index!==154),unbound=binding.resolveFeed(unresolved,without),row=(unbound.stores?.[0]??unbound).models.find(m=>m.public_name.normalize('NFKC')==='マイジャグラーVI');assert.equal(row.machine_index,null);
 }
});
test('VI and V stay distinct and both are absent from default strategy and patrol candidates',()=>{
 const v=model({machine_index:118,model_id:'published:マイジャグラーv',canonical_name:'マイジャグラーV'}),six=model(vi),target=model({machine_index:22,model_id:'fixed34:22',canonical_name:'対象'});
 assert.deepEqual(Array.from(box.__SLOPRO_ALL_TARGETS__.patrol([v,six,target]),m=>m.machine_index),[22]);
 const html=box.__SLOPRO_ALL_TARGETS__.index([v,six,target]);assert.doesNotMatch(html,/data-field-machine="154"/);assert.match(html,/天井非搭載2機種を除外/);
 box.__SLOPRO_PATROL_VIEW_ALL__=true;assert.deepEqual(Array.from(box.__SLOPRO_ALL_TARGETS__.patrol([v,six,target]),m=>m.machine_index),[118,154,22]);box.__SLOPRO_PATROL_VIEW_ALL__=false;
 for(const file of ['all-targets-sheet-priority-20261004.js','four-store-maps-number-floor-20261004.js'])assert.match(read(file),/model_id:"published:マイジャグラーvi",evidence_basis:"OWNER_DECLARED"/);
});
