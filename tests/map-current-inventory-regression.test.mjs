import test from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import{readFileSync}from'node:fs';import{JSDOM}from'jsdom';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
function setup(){const dom=new JSDOM('<body></body>'),ctx=vm.createContext({structuredClone,Map,Set,Object,Array,String,Number,Date,Intl,Error,URL,AbortController,setTimeout,clearTimeout,document:dom.window.document});ctx.window=ctx;for(const f of ['all-targets-sheet-priority-20261004.js','daily-store-installations-20261208.js'])vm.runInContext(read(f),ctx);return {ctx,dom};}
const nyanko={machine_index:999991,model_id:'synthetic:nyanko',machine_name:'にゃんこ大戦争',target_status:'TARGET_PARTIAL',source_details:{rows:[{cells:['合成の取得済み本文']}]},profiles:{eq:[],non_eq:[]}};
const payload=()=>({stores:[{store_id:'kaleido_shinjuku',store_name:'合成店舗',total_46:9,installed_models:[{...nyanko,installed_count:9}],floors:[{floor_id:'1F',asset:null,machine_count:9,seats:[],verified_models:[nyanko],runtime_model_counts:[{machine_index:nyanko.machine_index,installed_count:9}]}]}]});
test('latest Kaleido inventory removes a stale Nyanko9 tile even when its Source is available',()=>{
 const {ctx,dom}=setup(),feed=JSON.parse(read('tests/fixtures/kaleido-inventory-20261208.json'));
 assert.equal(feed.stores[0].models.some(m=>m.provider_name.includes('にゃんこ')),false);
 const out=ctx.__SLOPRO_DAILY_INSTALLATIONS__.apply(payload(),[nyanko],feed),s=out.stores[0];
 assert.equal(s.total_46,240);assert.equal(s.installed_models.some(m=>m.machine_index===nyanko.machine_index),false);
 assert.equal(s.floors.some(f=>f.verified_models.some(m=>m.machine_index===nyanko.machine_index)),false);
 assert.ok(ctx.__SLOPRO_ALL_TARGETS__.statusLabel(nyanko).includes('公式経路未確認'));dom.window.close();
});
test('when official inventory does include Nyanko the real tile uses the exact index status and9 seats',()=>{
 const {ctx,dom}=setup(),feed=JSON.parse(read('tests/fixtures/kaleido-inventory-20261208.json')),s=feed.stores[0];
 s.models=[{provider_machine_id:'123',provider_name:'にゃんこ大戦争',installed_count:9}];s.model_row_count=1;s.installed_total=9;
 const out=ctx.__SLOPRO_DAILY_INSTALLATIONS__.apply(payload(),[nyanko],feed);
 vm.runInContext(read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.probe=(payload,machines)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("kaleido_shinjuku","1F");};window.__SLOPRO_FOUR_STORE_MAPS__='),ctx);
 ctx.probe(out,[nyanko]);const tile=dom.window.document.querySelector('[data-fm-model="999991"]');assert.ok(tile);assert.equal(tile.querySelector('span').textContent,ctx.__SLOPRO_ALL_TARGETS__.statusLabel(nyanko)+' · 9台');assert.ok(tile.textContent.includes('原文あり'));assert.ok(tile.textContent.includes('公式経路未確認'));dom.window.close();
});
test('live public number feeds remain validated independently of the historical owner97-seat fixtures',()=>{
 const {ctx,dom}=setup();vm.runInContext(read('installation-model-bindings-20261203.js'),ctx);vm.runInContext(read('vegas-pworld-placement-20261206.js'),ctx);
 vm.runInContext(read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.validators={other:G,vegas:J};window.__SLOPRO_FOUR_STORE_MAPS__='),ctx);
 const other=JSON.parse(read('other-store-number-floors-current.json')),vegas=JSON.parse(read('vegas-number-floor-current.json'));ctx.validators.other(other);ctx.validators.vegas(vegas);
 for(const store of [...other.stores,vegas]){const rows=store.models.flatMap(m=>m.numbers);assert.equal(new Set(rows.map(n=>n.number)).size,store.number_count);assert.equal(rows.length,store.number_count);}dom.window.close();
});
