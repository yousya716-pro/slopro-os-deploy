// Historical owner-identification cases use fixed evidence, independent of daily current feeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,window:undefined});
vm.runInContext(read('installation-model-bindings-20261203.js'),box);
vm.runInContext(read('vegas-pworld-placement-20261206.js'),box);
const rules=box.__SLOPRO_INSTALLATION_BINDINGS__;
const approved=rules.approved;
const roster=approved.map(b=>({machine_index:b.machine_index,model_id:b.model_id,machine_name:b.canonical_name}));
const row=name=>({public_name:name,machine_index:null,model_id:null,floor_ids:['2F'],numbers:[{number:'1',floor_id:null}]});
const feed=m=>({schema:'SLOPRO_OTHER_STORE_NUMBER_FLOORS_V1',stores:[{models:[m]}]});
const resolve=(m,models=roster)=>rules.resolveFeed(feed(m),models).stores[0].models[0];
test('only the 19 individually approved products and 29 exact public labels are bound',()=>{
 assert.equal(approved.length,19);assert.equal(approved.reduce((n,b)=>n+b.public_names.length,0),29);
 for(const b of approved)for(const name of b.public_names){
  const before=row(name),after=resolve(before);
  assert.equal(after.machine_index,b.machine_index);assert.equal(after.model_id,b.model_id);
  assert.equal(before.machine_index,null);assert.deepEqual(after.numbers,before.numbers);assert.deepEqual(after.floor_ids,['2F']);
 }
 assert.equal(resolve(row('Lカバネリ')).machine_index,11);
});
test('excluded generations and incomplete names remain unmatched',()=>{
 for(const name of ['北斗の拳 天昇','絆2天膳','L聖闘士星矢','L頭文字D','ゴジラ対エヴァンゲリオン','カバネリ','LゴジラVSエヴァンゲリオン3','L獣王2'])
  assert.equal(resolve(row(name)).machine_index,null,name);
});
test('missing, duplicated, or changed live model identities cannot connect',()=>{
 const b=approved.find(b=>b.machine_index>153),m=row(b.public_names[0]);
 for(const models of [[],[{...roster.find(r=>r.machine_index===b.machine_index),model_id:'wrong'}],roster.concat(roster.find(r=>r.machine_index===b.machine_index))])
  assert.equal(resolve(m,models).machine_index,null);
 const old={...m,machine_index:26,model_id:'fixed34:26'};assert.deepEqual(resolve(old),old);
 assert.equal(rules.isApprovedIdentity({...m,machine_index:b.machine_index,model_id:'wrong'}),false);
 assert.equal(rules.isApprovedIdentity({...m,public_name:'unknown',machine_index:b.machine_index,model_id:b.model_id}),false);
});
test('integration loads before the floor renderer and both URLs are cached with the new shell',()=>{
 const html=read('index.html'),sw=read('sw.js');
 assert.ok(html.indexOf('installation-model-bindings-20261203.js?v=118')<html.indexOf('four-store-maps-number-floor-20261004.js?v=133'));
 for(const file of ['installation-model-bindings-20261203.js?v=118','four-store-maps-number-floor-20261004.js?v=133'])assert.ok(sw.includes(file));
 assert.ok(sw.includes('slopro-public-shell-v133-new-machine-sheet-guidance'));
});
const source=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={validateOther:G,validateVegas:J,applyOther:Re,applyVegas:be,renderFloor:(payload,machines,store,floor)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M(store,floor);}};window.__SLOPRO_FOUR_STORE_MAPS__=');
try{vm.runInContext(source,box);}catch(error){if(!box.integration)throw error;}
test('actual frontend validators allow only approved large IDs and rendering joins preserve floor and number evidence',()=>{
 const other=JSON.parse(read('tests/fixtures/reviewed-20261206-other-store-number-floors-current.json')),vegas=JSON.parse(read('tests/fixtures/reviewed-20261206-vegas-number-floor-current.json'));
 box.integration.validateOther(other);box.integration.validateVegas(vegas);
 const existing=other.stores.concat([vegas]).flatMap(s=>s.models).filter(m=>m.machine_index!==null);
 const models=[...new Map(existing.map(m=>[m.machine_index,{machine_index:m.machine_index,model_id:m.model_id,machine_name:m.public_name}])).values(),...roster.filter(r=>!existing.some(m=>m.machine_index===r.machine_index))];
 const floorIds={shinjuku_kabukicho:['タワーB1F','タワー2F','タワー3F','タワー4F','新館2F'],seibu_shinjuku:['3F','4F'],kaleido_shinjuku:['1F','2F'],shinjuku_southeast:['1F','B1F','B2F','B3F']};
 const base={stores:other.stores.concat([vegas]).map(s=>({store_id:s.store_id,installed_models:[],floors:floorIds[s.store_id].map(f=>({floor_id:f,verified_models:[],seats:[]}))}))};
 const rendered=box.integration.applyVegas(box.integration.applyOther(base,models,other),models,vegas);
 const dom=new JSDOM('<!doctype html><body></body>',{url:'https://offline.test/'});
 box.document=dom.window.document;box.fetch=async()=>{throw Error('OFFLINE_TEST');};
 box.localStorage={getItem:()=>null,setItem:()=>{}};
 box.integration.renderFloor(rendered,models,'shinjuku_southeast','B1F');
 assert.ok(dom.window.document.body.textContent.includes('2026-12-06確認（本人提供）'));
 assert.ok(dom.window.document.body.textContent.includes('配置図更新日不明'));
 const vegasOutput=rendered.stores.find(s=>s.store_id==='shinjuku_southeast');
 assert.deepEqual(Array.from(vegasOutput.floors,f=>f.machine_count),[24,132,182,108]);
 box.integration.renderFloor(rendered,models,'shinjuku_kabukicho','タワーB1F');
 const b1=other.stores[0].models.filter(m=>m.numbers.some(n=>n.floor_id==='タワーB1F'));
 const stillHeld=b1.filter(m=>m.machine_index===null&&!approved.some(b=>b.public_names.includes(m.public_name)));
 assert.equal(dom.window.document.querySelectorAll('#fm-results button:disabled').length,stillHeld.length);
 for(const index of [11,256180302,87273014,90237143]){
  const binding=approved.find(b=>b.machine_index===index);
  if(b1.some(m=>binding.public_names.includes(m.public_name)))assert.ok(dom.window.document.querySelector('[data-fm-model="'+index+'"]'));
 }
 assert.ok(dom.window.document.body.textContent.includes('158台'));
 dom.window.close();
 for(const store of other.stores.concat([vegas])){
  const output=rendered.stores.find(s=>s.store_id===store.store_id);
  for(const model of store.models){
   const expected=resolve(model,models),binding=approved.find(b=>b.public_names.includes(model.public_name))??rules.scopedApprovals.find(b=>b.store_id===store.store_id&&b.public_name===model.public_name&&models.some(m=>m.machine_index===b.machine_index&&m.model_id===b.model_id));
   if(binding)assert.ok(output.installed_models.some(m=>m.machine_index===binding.machine_index&&m.model_id===binding.model_id));
   if(!binding&&model.machine_index===null)assert.ok(output.floors.some(f=>f.runtime_unregistered_models.some(m=>m.public_name===model.public_name)));
   assert.deepEqual(expected.numbers,model.numbers);
  }
 }
 const kaleido=rendered.stores.find(s=>s.store_id==='kaleido_shinjuku');
 assert.equal(kaleido.runtime_number_inventory.number_floor_verified,false);
 assert.ok(kaleido.floors.every(f=>f.machine_count===null&&!f.runtime_numbers));
 const large=structuredClone(other),item=large.stores[0].models.find(m=>m.public_name==='L獣王');
 if(item){
  Object.assign(item,resolve(item));box.integration.validateOther(large);
  item.model_id='unapproved';assert.throws(()=>box.integration.validateOther(large),/invalid catalog binding/);
 }
 assert.equal(JSON.stringify(base).includes('runtime_number_inventory'),false);
});
