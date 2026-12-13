import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import{readFileSync}from'node:fs';import{JSDOM}from'jsdom';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const payload=name=>({stores:[{store_name:name,installations:[]}]});
function loader(){const box=vm.createContext({Map,Promise,Date,JSON,Number,String,Object,setTimeout});vm.runInContext(read('store-map-loading-20261208.js'),box);return box.__SLOPRO_STORE_MAP_LOADING__;}
const storage=()=>{const values=new Map();return{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};};
test('first cold request retries timeouts and saves only to the authenticated user cache',async()=>{
 const s=storage(),load=loader().createLoader({sleep:async()=>{}}).load;let calls=0;
 const result=await load(async()=>{if(++calls<3)throw{kind:'timeout'};return payload('確認済み店舗');},s,{scope:'synthetic-user-a'});
 assert.equal(calls,3);assert.equal(result.source,'fresh');assert.ok(s.getItem('slopro-store-map-v2:synthetic-user-a'));assert.equal(s.getItem('slopro-store-map-v2:synthetic-user-b'),null);
});
test('cached installation paints before a slow request finishes, then refreshes once',async()=>{
 const s=storage();s.setItem('slopro-store-map-v2:a',JSON.stringify({scope:'a',payload:payload('前回確認済み'),savedAt:1}));
 let finish,notices=0,calls=0;const service=loader().createLoader({clock:()=>100000,notify:()=>notices++});
 const request=()=>{calls++;return new Promise(r=>finish=r);};
 const a=await service.load(request,s,{scope:'a'}),b=await service.load(request,s,{scope:'a'});
 assert.equal(a.source,'cache');assert.equal(b.source,'cache');assert.equal(calls,1);finish(payload('更新済み'));
 await new Promise(r=>setTimeout(r,0));const fresh=await service.load(request,s,{scope:'a'});
 assert.equal(fresh.source,'fresh');assert.equal(fresh.payload.stores[0].store_name,'更新済み');assert.ok(notices>0);
});
test('unauthorized responses are not retried and another user cache is never shown',async()=>{
 const s=storage();s.setItem('slopro-store-map-v2:a',JSON.stringify({scope:'a',payload:payload('別ユーザー'),savedAt:1}));let calls=0;
 const result=await loader().createLoader({sleep:async()=>{}}).load(async()=>{calls++;throw{kind:'http',status:401};},s,{scope:'b'});
 assert.equal(calls,1);assert.equal(result.source,'unavailable');assert.equal(result.payload,null);
});
test('all four map renderers use the exact strategy-index status label and update when Source arrives',()=>{
 const dom=new JSDOM('<body></body>'),box=vm.createContext({Map,Set,Date,Intl,URL,structuredClone,setTimeout,clearTimeout,AbortController,document:dom.window.document});box.window=box;
 vm.runInContext(read('all-targets-sheet-priority-20261004.js'),box);
 let code=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={render:(payload,machines,id)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M(id,"2F");}};window.__SLOPRO_FOUR_STORE_MAPS__=');
 vm.runInContext(code,box);const m={machine_index:5,model_id:'fixed34:5',machine_name:'合成機種',target_status:'TARGET_PARTIAL',profiles:{eq:[],non_eq:[]}};
 const ids=['shinjuku_kabukicho','seibu_shinjuku','shinjuku_southeast','kaleido_shinjuku'];const data={stores:ids.map(store_id=>({store_id,store_name:'合成店舗',installed_models:[m],total_46:1,floors:[{floor_id:'2F',asset:null,machine_count:1,seats:[],verified_models:[{machine_index:5}]}]}))};
 for(const id of ids){box.integration.render(data,[m],id);assert.equal(dom.window.document.querySelector('[data-fm-model] span').textContent.split(' · ')[0],box.__SLOPRO_ALL_TARGETS__.statusLabel(m));}
 m.source_details={rows:[{cells:['合成の取得済み本文']}]};
 for(const id of ids){box.integration.render(data,[m],id);assert.ok(dom.window.document.querySelector('[data-fm-model] span').textContent.startsWith('原文あり'));}
 dom.window.close();
});
test('46-only lending projection removes the uniquely identified 6.25 snapshot entry and preserves input',()=>{
 const box=vm.createContext({structuredClone,Map,Set,Object,String,Math,Number});vm.runInContext(read('map-lending-policy-20261208.js'),box);const p=box.__SLOPRO_MAP_RATE_POLICY__;
 const target={machine_index:104291438,machine_number:'4075'},other={machine_index:5,machine_number:'4076'};
 const data={total_46:2,stores:[{store_id:'seibu_shinjuku',total_46:2,installed_models:[{machine_index:104291438,installed_count:1},{machine_index:5,installed_count:1}],floors:[{floor_id:'4F',lending_profile:'46',machine_count:2,seats:[target,other],runtime_numbers:[target,other],verified_models:[target,other]}]}]};
 const before=JSON.stringify(data),out=p.apply(data);assert.equal(JSON.stringify(data),before);assert.equal(out.stores[0].total_46,1);assert.equal(out.stores[0].floors[0].runtime_numbers.length,1);assert.equal(out.stores[0].floors[0].runtime_numbers[0].machine_index,5);
 assert.equal(p.eligible({lending_profile:'1000円/160枚'},{lending_profile:'46'}),false);assert.equal(p.eligible({lending_profile:'1000円/46枚'},{}),true);assert.ok(p.explanation(out.stores[0],out.stores[0].floors[0]).includes('1台を非表示'));
 assert.equal(JSON.stringify(p.apply(out)),JSON.stringify(out));
});
test('production shell loads the cache service before app and gives only the store API an eight-second deadline',()=>{
 const html=read('shell-template.html'),app=read('app-sheet-priority-20261004.js');assert.ok(html.indexOf('store-map-loading-20261208.js')<html.indexOf('app-sheet-priority-20261004.js'));
 assert.ok(app.includes('s==="pwa-store-map-api"?8000:'));assert.ok(app.includes('scope:U?.id'));assert.ok(app.includes('slopro-store-map-refreshed'));
});
