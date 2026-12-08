import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {JSDOM} from 'jsdom';import{readFileSync}from'node:fs';import{execFileSync}from'node:child_process';import{createHash}from'node:crypto';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const data=JSON.parse(read('kaleido-pworld-placement-20261206.json'));
function setup(){
 const dom=new JSDOM('<body></body>',{url:'https://offline.test/'});
 const box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,AbortController,setTimeout,clearTimeout,document:dom.window.document,fetch:async()=>{throw Error('OFFLINE_TEST')},localStorage:{getItem:()=>null,setItem:()=>{}}});box.window=box;
 for(const f of ['all-targets-sheet-priority-20261004.js','source-visibility-20261203.js','installation-model-bindings-20261203.js','vegas-pworld-placement-20261206.js','kaleido-pworld-data-20261206.js','kaleido-pworld-placement-20261206.js'])vm.runInContext(read(f),box);
 const code=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={validateMaps:Me,render:(payload,machines,floor)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("kaleido_shinjuku",floor);}};window.__SLOPRO_FOUR_STORE_MAPS__=');
 try{vm.runInContext(code,box)}catch(e){if(!box.integration)throw e;}
 const models=data.models.map(m=>({machine_index:m.machine_index,model_id:m.model_id,machine_name:m.provider_name,target_status:'TARGET_PARTIAL',profiles:{eq:[],non_eq:[]},source_details:{rows:[{cells:['合成の原文条件']}]}}));
 const k={store_id:'kaleido_shinjuku',store_name:'カレイド合成',total_46:240,snapshot_date:'2026-09-29',current_on_site_verified:false,installed_models:[],floors:['1F','2F'].map(floor_id=>({floor_id,asset:'fourmaps-kaleido-'+floor_id[0]+'-20261002.jpg',seats:[],verified_models:[],lending_profile:'46'}))};
 const others=[['shinjuku_kabukicho',749],['seibu_shinjuku',269],['shinjuku_southeast',446]].map(([store_id,total_46])=>({store_id,total_46,current_on_site_verified:false,floors:[{floor_id:'1F',lending_profile:'46',asset:'fourmaps-vegas-1-20261003.jpg',bounds:[0,0,100,100],seats:store_id==='shinjuku_southeast'?[]:Array.from({length:total_46},(_,n)=>({machine_number:String(n+1),machine_index:11,model_id:'fixed34:11',x:1,y:1,width:1,height:1}))}],installed_models:[]}));
 const payload={schema:'SLOPRO_FOUR_STORE_MAPS_V1',scope:'46_ONLY',stores:[...others,k],total_46:1704,field_required:686,exact_numbered:1018,go_ready:false,field_validated:false,pilot_started:false};
 return{box,dom,models,payload};
}
test('owner table and island extraction reproduce 77 rows / 242 slots, preserving 6+3 Tokyo rows and discrepancy provenance',()=>{
 const before=read('kaleido-pworld-placement-20261206.json'),js=read('kaleido-pworld-data-20261206.js');
 execFileSync('python3',['scripts/prepare-kaleido-pworld-20261206.py'],{cwd:new URL('../',import.meta.url)});
 assert.equal(read('kaleido-pworld-placement-20261206.json'),before);assert.equal(read('kaleido-pworld-data-20261206.js'),js);
 assert.equal(data.models.length,76);assert.equal(data.models.reduce((n,m)=>n+m.installed_count,0),242);
 assert.deepEqual(data.models.find(m=>m.machine_index===1).table_rows,[11,28]);assert.equal(data.models.find(m=>m.machine_index===1).installed_count,9);
 assert.equal(data.models.find(m=>m.machine_index===11).installed_count,7);assert.equal(data.models.find(m=>m.public_key.includes('サンブレイク')).installed_count,7);
 assert.equal(data.basic_information_count,240);assert.equal(data.floor_map_updated_on,null);assert.equal(data.number_floor_verified,false);
 for(const[name,sha]of Object.entries(data.evidence_sha256))assert.equal(createHash('sha256').update(read('data/installation-evidence/'+name)).digest('hex'),sha);
});
test('actual map renderer shows 1F ten models /19 slots and 2F66 /223 without invented numbered seats',()=>{
 const{box,dom,models,payload}=setup();const before=JSON.stringify(payload);box.__SLOPRO_PATROL_VIEW_ALL__=true;
 box.integration.validateMaps(payload,models);
 const out=box.__SLOPRO_KALEIDO_PWORLD__.apply(payload,models);box.integration.validateMaps(out,models);
 assert.equal(out.total_46,1706);assert.equal(out.field_required,688);assert.equal(out.exact_numbered,1018);
 assert.equal(JSON.stringify(out.stores.slice(0,3)),JSON.stringify(payload.stores.slice(0,3)));assert.equal(JSON.stringify(payload),before);
 const store=out.stores[3];assert.equal(store.total_46,242);
 for(const[floor,count,modelCount]of [['1F',19,10],['2F',223,66]]){
  const f=store.floors.find(f=>f.floor_id===floor);assert.equal(f.machine_count,count);assert.equal(f.verified_models.length,modelCount);assert.equal(f.runtime_unregistered_models.length,0);assert.equal(f.seats.length,0);assert.equal(f.runtime_numbers,undefined);
  box.integration.render(out,models,floor);const text=dom.window.document.body.textContent;
  for(const phrase of ['2026-12-06確認（本人提供）','2026-12-04更新','配置図更新日不明','P-WORLD配置図（2026-12-06確認）','基本情報240台と2台の不一致','台番号対応は未確認'])assert.ok(text.includes(phrase),phrase);
  assert.ok(!text.includes('本人指定の階分類'));assert.ok(!text.includes('番号の階は未確認'));
  assert.equal(dom.window.document.querySelectorAll('[data-fm-model]').length,modelCount);for(const m of data.models.filter(m=>m.floor_id===floor))assert.ok(dom.window.document.querySelector('[data-fm-model="'+m.machine_index+'"]').textContent.includes(m.installed_count+'台'));
 }
 const first=store.floors[0].verified_models.map(m=>m.machine_index);for(const id of [6,31,37])assert.ok(!first.includes(id));
 assert.deepEqual(Array.from(first).sort((a,b)=>a-b),[107,111,112,113,119,120,121,122,128,131]);
 const vi=models.find(m=>m.machine_index===154);vi.target_status='TARGET_STATUS_UNKNOWN';delete vi.source_details;box.integration.render(out,models,'2F');assert.ok(dom.window.document.querySelector('[data-fm-model="154"]'));
 const noSource=models.find(m=>m.machine_index===115);noSource.target_status='TARGET_STATUS_UNKNOWN';delete noSource.source_details;box.integration.render(out,models,'2F');assert.equal(dom.window.document.querySelector('[data-fm-model="115"]'),null);assert.ok(dom.window.document.querySelector('.patrol-controls').textContent.includes('原文なし1機種（3台）を非表示'));
 dom.window.close();
});
test('wrong floors, counts, fabricated numbers and changed live identity fail closed',()=>{
 const{box,dom,models,payload}=setup(),api=box.__SLOPRO_KALEIDO_PWORLD__;
 for(const mutate of [d=>d.models.find(m=>m.machine_index===6).floor_id='1F',d=>d.models[0].installed_count++,d=>d.models[0].numbers=['999'],d=>d.number_floor_verified=true,d=>d.floor_map_updated_on='2026-12-04',d=>d.models[0].table_rows=[78]]){
  const value=structuredClone(data);mutate(value);assert.throws(()=>api.validate(value),/UNVERIFIED/);
 }
 const missing=models.filter(m=>m.machine_index!==11),out=api.apply(payload,missing);assert.equal(out.stores[3].floors[1].runtime_unregistered_models.length,1);assert.equal(out.stores[3].floors[1].runtime_unregistered_models[0].installed_count,7);
 const wrong=models.map(m=>m.machine_index===11?{...m,model_id:'different-product'}:m);assert.equal(api.apply(payload,wrong).stores[3].floors[1].runtime_unregistered_models.length,1);
 const forged=structuredClone(payload);forged.total_46=1706;forged.field_required=688;assert.throws(()=>box.integration.validateMaps(forged,models),/invalid maps payload/);
 dom.window.close();
});
test('owner floor scripts precede renderer and are cached with matching version',()=>{
 const html=read('index.html'),sw=read('sw.js');for(const f of ['kaleido-pworld-data-20261206.js?v=119','kaleido-pworld-placement-20261206.js?v=119']){assert.ok(html.indexOf(f)>0&&html.indexOf(f)<html.indexOf('four-store-maps-number-floor-20261004.js?v=126'));assert.ok(sw.includes(f));}
 assert.ok(sw.includes('slopro-public-shell-v126-store-map-status-cache-rate'));
});
