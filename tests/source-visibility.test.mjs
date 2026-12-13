import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {JSDOM} from 'jsdom';import{readFileSync}from'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
function setup(keep=true){
 const box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,AbortController,setTimeout,clearTimeout});box.window=box;
 vm.runInContext(read('all-targets-sheet-priority-20261004.js'),box);vm.runInContext(read('source-visibility-20261203.js'),box);
 const factory=box.__SLOPRO_SOURCE_VISIBILITY__.createPolicy;box.__SLOPRO_SOURCE_VISIBILITY__=factory({keepKnownNoCeilingOnMaps:keep});
 return box;
}
const model=(index,name,id='synthetic:'+index)=>({machine_index:index,model_id:id,machine_name:name,target_status:'TARGET_STATUS_UNKNOWN',go_ready:false,field_validated:false,research_only:true,profiles:{eq:[],non_eq:[]}});
const rows=()=>{const source=model(22,'原文あり');source.target_status='TARGET_PARTIAL';source.source_details={rows:[{row:1,cells:['合成条件','200G']} ]};return [source,model(149,'原文未取得'),model(118,'マイジャグラーV','published:マイジャグラーv'),model(154,'マイジャグラーVI','published:マイジャグラーvi')];};
test('Source-less models stay outside strategy lists even under show-all; a later verified read restores them automatically',()=>{
 const box=setup(),all=rows(),before=JSON.stringify(all);box.__SLOPRO_PATROL_VIEW_ALL__=true;
 assert.deepEqual(Array.from(box.__SLOPRO_ALL_TARGETS__.patrol(all),m=>m.machine_index),[22]);
 assert.doesNotMatch(box.__SLOPRO_ALL_TARGETS__.index(all),/data-field-machine="(?:149|118|154)"/);
 assert.equal(JSON.stringify(all),before);
 all[1].target_status='TARGET_PARTIAL';all[1].source_details={rows:[{row:1,cells:['新規取得した合成条件']}]};
 assert.deepEqual(Array.from(box.__SLOPRO_ALL_TARGETS__.patrol(all),m=>m.machine_index),[22,149]);
 all[1].source_details={rows:[{cells:['  ',null]}]};assert.equal(box.__SLOPRO_SOURCE_VISIBILITY__.hasStrategySource(all[1]),false);
 all[1].profiles.non_eq=[{label:'検証済みの既存部分条件',output:'合成'}];assert.equal(box.__SLOPRO_SOURCE_VISIBILITY__.hasStrategySource(all[1]),true);
});
const source=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={render:(payload,machines)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("kaleido_shinjuku","2F");}};window.__SLOPRO_FOUR_STORE_MAPS__=');
test('actual map renderer hides missing Source using the full roster and preserves or hides known no-ceiling machines by the explicit choice',async()=>{
 for(const keep of [true,false]){
  const box=setup(keep),models=rows(),dom=new JSDOM('<!doctype html><body></body>',{url:'https://offline.test/'});
  box.document=dom.window.document;box.fetch=async()=>{throw Error('OFFLINE_ONLY');};box.localStorage={getItem:()=>null,setItem:()=>{}};
  try{vm.runInContext(source,box);}catch(e){if(!box.integration)throw e;}
  const payload={stores:[{store_id:'kaleido_shinjuku',store_name:'合成店舗',total_46:4,installed_models:models.map(m=>({machine_index:m.machine_index,model_id:m.model_id,machine_name:m.machine_name})),floors:[{floor_id:'2F',asset:null,seats:[],machine_count:4,verified_models:models.map(m=>({machine_index:m.machine_index})),runtime_unregistered_models:[{public_name:'未登録の合成機種',numbers:['999']}]}]}]};
  const before=JSON.stringify([models,payload]);box.__SLOPRO_PATROL_VIEW_ALL__=true;box.integration.render(payload,models);
  const ids=Array.from(dom.window.document.querySelectorAll('[data-fm-model]'),e=>Number(e.dataset.fmModel));
  assert.deepEqual(ids,keep?[22,118,154]:[22]);assert.equal(dom.window.document.querySelectorAll('#fm-results button:disabled').length,0);
  assert.equal(JSON.stringify([models,payload]),before);
  models[1].target_status='TARGET_PARTIAL';models[1].source_details={rows:[{cells:['取得後の合成条件']}]};box.integration.render(payload,models);
  assert.ok(dom.window.document.querySelector('[data-fm-model="149"]'));await new Promise(resolve=>setImmediate(resolve));dom.window.close();
 }
});
test('policy requires an explicit no-ceiling choice and loads after the catalog, before map rendering',()=>{
 const box=vm.createContext({});vm.runInContext(read('source-visibility-20261203.js'),box);assert.throws(()=>box.__SLOPRO_SOURCE_VISIBILITY__.createPolicy({}),/UNAPPROVED/);
 const html=read('shell-template.html'),sw=read('shell-assets.json');assert.ok(html.indexOf('all-targets-sheet-priority')<html.indexOf('source-visibility-20261203'));assert.ok(html.indexOf('source-visibility-20261203')<html.indexOf('four-store-maps-number-floor'));assert.ok(sw.includes('source-visibility-20261203.js?v=112'));
});
