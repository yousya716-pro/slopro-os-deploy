import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{JSDOM}from'jsdom';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
function setup(){
 const dom=new JSDOM('<main id="app"></main>',{runScripts:'outside-only',url:'https://offline.test/'}),w=dom.window,observers=[];const Observer=w.MutationObserver;w.MutationObserver=class extends Observer{constructor(fn){super(fn);observers.push(this)}};w.structuredClone=structuredClone;w.fetch=async()=>({ok:false});w.CSS={escape:s=>s};
 for(const f of['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js','owner-live-guidance-20261207.js','number-order-20261213.js'])w.eval(read(f));
 w.eval(read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.seedMap=(payload,machines,options)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),...options};M(options.initialStore??payload.stores[0].store_id);};window.__SLOPRO_FOUR_STORE_MAPS__='));
 // The API envelope validator is covered separately; feed already accepted model rows here.
 w.__SLOPRO_ALL_TARGETS__.accept=p=>p.machines;
 let mounts=0;w.__SLOPRO_FOUR_STORE_MAPS__.mount=async(...args)=>{mounts++;w.seedMap(...args)};
 for(const f of['source-reference-single-20261011.js','source-table-readability-20261206.js'])w.eval(read(f));
 const models=[2,11].map((id,i)=>({machine_index:id,model_id:'fixed34:'+id,machine_name:i?'カバネリ海門':'戦コレ6',target_status:'TARGET_COMPLETE',profiles:{eq:[],non_eq:[]},source_details:{rows:[{row:1,cells:['朝イチ'],section:'morning'},{row:2,cells:[i?'80G〜':'140G〜'],section:'morning'}]},owner_live_guidance:{schema:'FOX_OWNER_LIVE_GUIDANCE_V1',machine_index:id,model_id:'fixed34:'+id,basis:'OWNER_PROVIDED_FOX_LIVE',approval_id:'synthetic',sample_label:'合成確認',confirmed_on_jst:'2026-12-12',automatically_evaluable:false,sections:[{title:'通常',rows:[{condition:'天井',start:'410G〜',note:''}]},{title:'朝イチ',rows:[{condition:'0スルー',start:i?'80G〜':'140G〜',note:'前提条件を確認'}]}],conditions:['朝イチのリセット確認が必要'],notes:['判断を変える共通条件']}}));
 const ids=['shinjuku_kabukicho','seibu_shinjuku','shinjuku_southeast','kaleido_shinjuku'];const payload={stores:ids.map(store_id=>({store_id,store_name:store_id,total_46:4,installed_models:models.map(m=>({...m,installed_count:2})),floors:['1F','2F'].map(floor_id=>({floor_id,asset:null,machine_count:2,seats:[],verified_models:models.map(m=>({machine_index:m.machine_index})),runtime_model_counts:models.map(m=>({machine_index:m.machine_index,installed_count:1}))}))}))};
 w.cr=models;w.R=v=>String(v);w.H='';w.xn=()=>1;w.Z=html=>{w.document.querySelector('#app').innerHTML=html};w.Vo=()=>'<aside id="fr-rail"><button data-field-rail="2">戦コレ6</button><button data-field-rail="11">カバネリ</button></aside>';w.Yo=()=>{w.document.querySelectorAll('[data-field-rail]').forEach(b=>b.onclick=()=>w.Qn(Number(b.dataset.fieldRail)))};w.Jr=()=>w.Z('一覧');
 const app=read('app-sheet-priority-20261004.js');w.eval(app.slice(app.indexOf('function renderFieldMachine('),app.indexOf('function Jo(')));
 w.Qn=id=>{w.cr=w.__SLOPRO_ALL_TARGETS__.accept({machines:models});w.renderFieldMachine(id)};
 const options={layout:w.Z,showSource:w.Qn,home:()=>w.Z(w.__SLOPRO_FOUR_STORE_MAPS__.home()),initialStore:ids[0]};
 return{w,dom,models,payload,options,get mounts(){return mounts},close:()=>{observers.forEach(o=>o.disconnect());dom.window.close()}};
}
test('map morning action uses the current projected placement after catalogue-only refreshes; all four stores switch and return',async()=>{
 const env=setup(),{w,models,payload,options}=env;try{const before=JSON.stringify(payload);for(const s of payload.stores){await w.__SLOPRO_FOUR_STORE_MAPS__.mount(payload,models,{...options,initialStore:s.store_id});w.__SLOPRO_ALL_TARGETS__.accept({machines:models});await wait();w.document.querySelector('[data-morning-open]').click();await wait();assert.ok(w.document.querySelector('.morning-screen'));assert.match(w.document.querySelector('.morning-main').textContent,/140G〜/);assert.match(w.document.querySelector('.morning-main').textContent,/80G〜/);assert.doesNotMatch(w.document.querySelector('.morning-main').textContent,/410G〜/);assert.match(w.document.querySelector('.morning-main').textContent,/判断を変える共通条件/);assert.equal(w.document.querySelector('.morning-shared-notes').open,true);w.document.querySelector('[data-morning-map]').click();await wait();assert.ok(w.document.querySelector('.fm-screen'));}assert.equal(JSON.stringify(payload),before);assert.equal(env.mounts,4,'returning to maps must not reapply legacy placement');}finally{env.close()}
});
test('first home morning action survives asynchronous map mount and opens morning rather than leaving the regular map',async()=>{
 const env=setup(),{w,models,payload,options}=env;try{w.__SLOPRO_ALL_TARGETS__.accept({machines:models});w.Z('<button data-fm-home-store>店舗</button>'+w.__SLOPRO_FOUR_STORE_MAPS__.home());w.document.querySelector('[data-fm-home-store]').onclick=()=>w.__SLOPRO_FOUR_STORE_MAPS__.mount(payload,models,options);w.document.querySelector('[data-morning-open]').click();await wait();await wait();assert.ok(w.document.querySelector('.morning-screen'));assert.equal(env.mounts,1);assert.equal(w.document.querySelector('#fm-retry'),null);}finally{env.close()}
});
test('morning details and rail changes show morning only, preserve conditions and return to the same floor',async()=>{
 const env=setup(),{w,models,payload,options}=env;try{await w.__SLOPRO_FOUR_STORE_MAPS__.mount(payload,models,options);w.document.querySelector('[data-fm-floor="2F"]').click();await w.__SLOPRO_MORNING_FLOOR__.open();w.document.querySelector('[data-morning-detail="2"]').click();await wait();assert.match(w.document.querySelector('.field-ref-wrap').textContent,/140G〜/);assert.equal(w.document.querySelector('#field-index').textContent,'← 朝イチ');assert.doesNotMatch(w.document.querySelector('.field-ref-wrap').textContent,/410G〜/);w.document.querySelector('[data-field-rail="11"]').click();assert.match(w.document.querySelector('.field-ref-wrap').textContent,/80G〜/);w.document.querySelector('#field-index').click();assert.ok(w.document.querySelector('.morning-screen'));assert.match(w.document.querySelector('.morning-location').textContent,/2F/);}finally{env.close()}
});
test('detail rail is always rebound even when map context is unavailable',()=>{
 const env=setup(),{w}=env;try{w.__SLOPRO_FOUR_STORE_MAPS__.context=()=>'';let calls=0;w.Qn=()=>{calls++};w.renderFieldMachine(2);w.document.querySelector('[data-field-rail="11"]').click();assert.equal(calls,1);}finally{env.close()}
});

test('morning and opening-zero lists use local floor minimum numbers and show accurate non-contiguous ranges',async()=>{
 const env=setup(),{w,models,payload,options}=env;try{
 for(const store of payload.stores)for(const floor of store.floors)floor.runtime_numbers=[{machine_index:2,machine_number:'100'},{machine_index:2,machine_number:'11'},{machine_index:11,machine_number:'9'}];
 await w.__SLOPRO_FOUR_STORE_MAPS__.mount(payload,models,options);await w.__SLOPRO_MORNING_FLOOR__.open();
 assert.deepEqual([...w.document.querySelectorAll('[data-morning-machine]')].map(n=>Number(n.dataset.morningMachine)),[11,2]);
 assert.equal(w.document.querySelector('[data-morning-machine="2"] .machine-number-range').textContent,'台 11・100');
 assert.match(w.document.querySelector('.morning-main').textContent,/140G〜/);assert.match(w.document.querySelector('.morning-main').textContent,/80G〜/);
 }finally{env.close()}
});
