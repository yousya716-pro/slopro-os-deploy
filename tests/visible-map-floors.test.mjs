import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import{JSDOM}from'jsdom';import{readFileSync}from'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const ids=['shinjuku_kabukicho','seibu_shinjuku','shinjuku_southeast','kaleido_shinjuku'];
function setup(){
 const dom=new JSDOM('<body></body>',{url:'https://offline.test/'}),box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,AbortController,setTimeout,clearTimeout,document:dom.window.document,fetch:async()=>{throw Error('OFFLINE_ONLY')},localStorage:{getItem:()=>null,setItem:()=>{}}});box.window=box;
 for(const f of ['all-targets-sheet-priority-20261004.js','source-visibility-20261203.js'])vm.runInContext(read(f),box);
 const code=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={render:(payload,machines,store,floor)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M(store,floor);}};window.__SLOPRO_FOUR_STORE_MAPS__=');
 try{vm.runInContext(code,box)}catch(e){if(!box.integration)throw e;}
 const models=[{machine_index:22,model_id:'fixed34:22',machine_name:'合成の原文あり',target_status:'TARGET_PARTIAL',installed_count:1,profiles:{eq:[],non_eq:[]},source_details:{rows:[{cells:['合成条件']}] }},{machine_index:118,model_id:'published:マイジャグラーv',machine_name:'マイジャグラーV',target_status:'TARGET_STATUS_UNKNOWN',installed_count:10,profiles:{eq:[],non_eq:[]}},{machine_index:149,model_id:'published:パチスロひぐらしのなく頃に祭2',machine_name:'原文未取得の合成機種',target_status:'TARGET_STATUS_UNKNOWN',installed_count:1,profiles:{eq:[],non_eq:[]}}];
 const floor=(floor_id,machine_index,machine_count)=>({floor_id,machine_count,asset:null,seats:[],verified_models:[{machine_index}],runtime_unregistered_models:[]});
 const payload={stores:ids.map(store_id=>({store_id,store_name:'合成店舗',total_46:12,snapshot_date:'2026-12-06',installed_models:models.map(m=>({...m})),floors:[floor('2F',22,1),floor('1F',118,10),floor('原文なし階',149,1),floor('設置0台',22,0)]}))};
 return{box,dom,models,payload};
}
const tabs=dom=>Array.from(dom.window.document.querySelectorAll('[data-fm-floor]'),e=>e.dataset.fmFloor);
const toggle=(dom,checked)=>{const input=dom.window.document.querySelector('[data-patrol-all]');assert.ok(input);input.checked=checked;input.onchange({target:input});};
test('all four stores omit zero-capacity and filtered-empty floors, restore ceiling floors with show-all and select a remaining floor',()=>{
 const{box,dom,models,payload}=setup(),before=JSON.stringify([payload,models]);
 for(const store of ids){
  box.__SLOPRO_PATROL_VIEW_ALL__=false;box.integration.render(payload,models,store,'1F');assert.deepEqual(tabs(dom),['2F']);assert.equal(box.__SLOPRO_FOUR_STORE_MAPS__.selection().floor,'2F');
  toggle(dom,true);assert.deepEqual(tabs(dom),['2F','1F']);assert.ok(!tabs(dom).includes('設置0台'));assert.ok(!tabs(dom).includes('原文なし階'));
  dom.window.document.querySelector('[data-fm-floor="1F"]').onclick();assert.equal(box.__SLOPRO_FOUR_STORE_MAPS__.selection().floor,'1F');assert.ok(dom.window.document.querySelector('[data-fm-model="118"]'));
  toggle(dom,false);assert.deepEqual(tabs(dom),['2F']);assert.equal(box.__SLOPRO_FOUR_STORE_MAPS__.selection().floor,'2F');
  const input=dom.window.document.querySelector('#fm-search');input.value='一致しない検索';input.oninput();assert.deepEqual(tabs(dom),['2F']);
 }
 assert.equal(JSON.stringify([payload,models]),before);dom.window.close();
});
test('when every floor is hidden, store navigation, exclusion footer and show-all remain reachable and restore the floor',()=>{
 const{box,dom,models,payload}=setup();for(const store of payload.stores){store.floors=store.floors.filter(f=>f.floor_id!=='2F');store.installed_models=store.installed_models.filter(m=>m.machine_index!==22);}
 for(const id of ids){
  box.__SLOPRO_PATROL_VIEW_ALL__=false;box.integration.render(payload,models,id,'1F');
  assert.deepEqual(tabs(dom),[]);assert.equal(dom.window.document.querySelector('.fm-map-viewport'),null);assert.equal(box.__SLOPRO_FOUR_STORE_MAPS__.selection().floor,null);
  const text=dom.window.document.body.textContent;assert.ok(text.includes('現在の表示条件に合う機種があるフロアはありません'));assert.ok(text.includes('原文なし1機種（1台）を非表示'));assert.ok(text.includes('天井非搭載1機種（10台）を非表示'));assert.equal(dom.window.document.querySelectorAll('[data-fm-store]').length,4);
  toggle(dom,true);assert.deepEqual(tabs(dom),['1F']);assert.ok(dom.window.document.querySelector('[data-fm-model="118"]'));toggle(dom,false);assert.deepEqual(tabs(dom),[]);
 }
 dom.window.close();
});
test('unknown counts are not treated as confirmed zero and an unmatched model never reappears under Source exclusion',()=>{
 const{box,dom,models,payload}=setup();payload.stores[0].floors[0].machine_count=null;payload.stores[0].floors.push({floor_id:'未接続だけ',machine_count:1,asset:null,seats:[],verified_models:[],runtime_unregistered_models:[{public_name:'未接続の合成機種',numbers:['999']} ]});
 box.__SLOPRO_PATROL_VIEW_ALL__=true;box.integration.render(payload,models,ids[0],'2F');assert.deepEqual(tabs(dom),['2F','1F']);dom.window.close();
});
