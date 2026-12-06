import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const noSource=new Set([45,69,115,123,130,146,149,150,151,153]);
const renderCode=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={applyVegas:be,render:(payload,machines,floor)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("shinjuku_southeast",floor);}};window.__SLOPRO_FOUR_STORE_MAPS__=');
function setup(){
 const dom=new JSDOM('<body></body>',{url:'https://offline.test/'});
 const box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,AbortController,setTimeout,clearTimeout,document:dom.window.document,fetch:async()=>{throw Error('OFFLINE_TEST');},localStorage:{getItem:()=>null,setItem:()=>{}}});box.window=box;
 for(const file of ['all-targets-sheet-priority-20261004.js','source-visibility-20261203.js','installation-model-bindings-20261203.js','vegas-pworld-placement-20261206.js'])vm.runInContext(read(file),box);
 box.__SLOPRO_PATROL_VIEW_ALL__=true;
 try{vm.runInContext(renderCode,box);}catch(e){if(!box.integration)throw e;}
 const feed=JSON.parse(read('vegas-number-floor-current.json'));
 const models=feed.models.filter(m=>m.machine_index!==null).map(m=>({machine_index:m.machine_index,model_id:m.model_id,machine_name:m.public_name}));
 for(const m of box.__SLOPRO_INSTALLATION_BINDINGS__.approved)if(!models.some(n=>n.machine_index===m.machine_index))models.push({...m,machine_name:m.canonical_name});
 for(const m of models){m.profiles={eq:[],non_eq:[]};m.target_status='TARGET_STATUS_UNKNOWN';if(!noSource.has(m.machine_index)&&!box.__SLOPRO_ALL_TARGETS__.isNoCeiling(m)){m.target_status='TARGET_PARTIAL';m.source_details={rows:[{cells:['合成の原文確認済み条件']}]};}}
 const base={stores:[{store_id:'shinjuku_southeast',store_name:'合成店舗',snapshot_date:'2026-09-29',total_46:446,installed_models:[],floors:['1F','B1F','B2F','B3F'].map(floor_id=>({floor_id,seats:[],verified_models:[],asset:null}))}]};
 const payload=box.integration.applyVegas(base,models,feed);
 return {box,dom,models,payload,feed};
}
test('actual renderer explains all ten hidden models / twelve seats without discarding placement',()=>{
 const {box,dom,models,payload,feed}=setup();
 const before=JSON.stringify([models,payload,feed]);
 for(const [floor,visible,total,hidden,seats]of [['B1F',31,37,6,7],['B2F',37,38,1,2],['B3F',38,41,3,3]]){
  box.integration.render(payload,models,floor);
  const text=dom.window.document.querySelector('.patrol-controls').textContent;
  assert.ok(text.includes('表示 '+visible+'／全'+total+'機種'),text);
  assert.ok(text.includes('原文なし'+hidden+'機種（'+seats+'台）を非表示'),text);
  assert.ok(!text.includes('天井非搭載0機種'));
  assert.equal(dom.window.document.querySelectorAll('[data-fm-model]').length,visible);
  const saved=dom.window.document.querySelector('.fm-store-meta').textContent;
  assert.ok(saved.includes('保存配置 2026-12-06確認（本人提供）'),saved);
  assert.ok(saved.includes('配置図更新日不明'));assert.ok(!saved.includes('2026-09-29'));
 }
 assert.equal(JSON.stringify([models,payload,feed]),before);
 const b1=payload.stores[0].floors.find(f=>f.floor_id==='B1F');assert.equal(b1.runtime_numbers.length,132);
 box.integration.render(payload,models,'B1F');assert.ok(dom.window.document.querySelector('[data-fm-model="154"]'));assert.ok(dom.window.document.querySelector('[data-fm-model="118"]'));
 const target=models.find(m=>m.machine_index===115);target.target_status='TARGET_PARTIAL';target.source_details={rows:[{cells:['取得後の合成条件']}]};
 box.integration.render(payload,models,'B1F');assert.ok(dom.window.document.querySelector('[data-fm-model="115"]'));
 assert.ok(dom.window.document.querySelector('.patrol-controls').textContent.includes('原文なし5機種（5台）を非表示'));
 dom.window.close();
});
test('normal view explains ceiling exclusions separately; legacy snapshot dates remain valid',()=>{
 const {box,dom,models,payload}=setup();box.__SLOPRO_PATROL_VIEW_ALL__=false;
 box.integration.render(payload,models,'B1F');
 const text=dom.window.document.querySelector('.patrol-controls').textContent;assert.match(text,/原文なし6機種（7台）/);assert.match(text,/天井非搭載\d+機種（\d+台）を非表示/);
 const store=payload.stores[0];store.runtime_number_inventory={report_date:'2026-11-29'};
 for(const f of store.floors)f.runtime_number_inventory=store.runtime_number_inventory;
 box.integration.render(payload,models,'B1F');assert.ok(dom.window.document.querySelector('.fm-store-meta').textContent.includes('保存配置 2026-11-29'));
 delete store.runtime_number_inventory;for(const f of store.floors)delete f.runtime_number_inventory;
 box.integration.render(payload,models,'B1F');assert.ok(dom.window.document.querySelector('.fm-store-meta').textContent.includes('保存配置 2026-09-29'));
 dom.window.close();
});
