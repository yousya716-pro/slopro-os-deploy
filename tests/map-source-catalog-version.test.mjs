import test from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import{readFileSync}from'node:fs';import{JSDOM}from'jsdom';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('map initialization uses the same catalogue request as the strategy list, independently of the placement response',async()=>{
 const dom=new JSDOM('<div id="app"></div>'),box=vm.createContext({Promise,Error,Object,document:dom.window.document});box.window=box;box.U={id:"owner"};box.H="home";box.Z=html=>dom.window.document.querySelector("#app").innerHTML=html;const calls=[],mounted=[];
 const old={machine_index:5,model_id:'fixed34:5',machine_name:'合成機種',target_status:'TARGET_COMPLETE'},fresh={...old,target_status:'TARGET_PARTIAL',source_details:{rows:[{cells:['合成の取得済み本文']}]}};
 box.rs=async(endpoint,body)=>{calls.push(body);return body.include_store_maps?{machines:[old],store_maps:{synthetic:true},legacy_rules:{1:[]}}:{machines:[fresh],legacy_rules:{1:[]}};};box.In=p=>p;box.Qn=()=>{};box.Rt=()=>{};box.R=v=>v;box.fieldLoadMessage=()=>'';
 box.__SLOPRO_ALL_TARGETS__={accept:p=>p.machines};box.__SLOPRO_INSTALLATION_BINDINGS__={catalogReady:()=>true};box.__SLOPRO_FOUR_STORE_MAPS__={mount:async(...args)=>mounted.push(args)};
 const app=read('app-sheet-priority-20261004.js');vm.runInContext(app.slice(app.indexOf('async function Fo('),app.indexOf('async function Ho(')),box);await box.Fo('synthetic');
 assert.equal(calls.length,2);assert.ok(calls.some(b=>b.catalog_version===5&&!b.include_store_maps));assert.equal(mounted[0][1][0],fresh);assert.equal(mounted[0][0].synthetic,true);dom.window.close();
});
test('a detail refresh updates map labels from the fresh model without changing installation quantities',()=>{
 const dom=new JSDOM('<body></body>'),box=vm.createContext({Map,Set,Date,Intl,URL,structuredClone,setTimeout,clearTimeout,AbortController,document:dom.window.document});box.window=box;vm.runInContext(read('all-targets-sheet-priority-20261004.js'),box);
 vm.runInContext(read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.probe={start:(payload,machines)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("kaleido_shinjuku","1F");},render:()=>M("kaleido_shinjuku","1F")};window.__SLOPRO_FOUR_STORE_MAPS__='),box);
 const old={machine_index:5,model_id:'fixed34:5',machine_name:'合成機種',target_status:'TARGET_COMPLETE',profiles:{eq:[],non_eq:[]}},payload={stores:[{store_id:'kaleido_shinjuku',store_name:'合成店舗',installed_models:[{...old,installed_count:9}],total_46:9,floors:[{floor_id:'1F',asset:null,machine_count:9,seats:[],verified_models:[old],runtime_model_counts:[{machine_index:5,installed_count:9}]}]}]};box.probe.start(payload,[old]);
 const fresh={...old,target_status:'TARGET_PARTIAL',source_details:{rows:[{cells:['合成本文']}]}};box.__SLOPRO_FOUR_STORE_MAPS__.syncMachines([fresh]);box.probe.render();const text=dom.window.document.querySelector('[data-fm-model="5"] span').textContent;assert.ok(text.includes('公式経路未確認'));assert.ok(text.includes('9台'));assert.ok(text.startsWith(box.__SLOPRO_ALL_TARGETS__.statusLabel(fresh)));
 assert.throws(()=>box.__SLOPRO_FOUR_STORE_MAPS__.syncMachines([{...fresh,model_id:'foreign'}]),/IDENTITY/);dom.window.close();
});
test('shell version is visible on the actual shared header and agrees with HTML metadata and cache generation',()=>{
 const app=read('app-sheet-priority-20261004.js'),dom=new JSDOM('<main id="app"></main>'),box=vm.createContext({document:dom.window.document,Gn:dom.window.document.querySelector('#app'),U:null,Zo:()=>{}});
 vm.runInContext(app.slice(app.indexOf('function Z('),app.indexOf('function ts(')),box);box.Z('<p>合成画面</p>');assert.equal(dom.window.document.querySelector('.shell-version').textContent,'v143');assert.ok(read('shell-template.html').includes('name="slopro-shell-version" content="143"'));assert.ok(read('shell-assets.json').includes('slopro-public-shell-v143-'));dom.window.close();
});
