import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const feed=JSON.parse(read('vegas-number-floor-current.json'));
const basis=JSON.parse(read('data/installation-evidence/vegas-pworld-identity-basis-20261206.json'));
const oldNumbers=basis.models.flatMap(m=>m.numbers.map(n=>({...n,name:m.public_name})));
function setup(){
 const dom=new JSDOM('<body></body>',{url:'https://offline.test/'});
 const box=vm.createContext({Intl,Date,Map,Set,URL,structuredClone,AbortController,setTimeout,clearTimeout,document:dom.window.document,fetch:async()=>{throw Error('OFFLINE_TEST');},localStorage:{getItem:()=>null,setItem:()=>{}}});box.window=box;
 for(const f of ['all-targets-sheet-priority-20261004.js','source-visibility-20261203.js','installation-model-bindings-20261203.js','vegas-pworld-placement-20261206.js'])vm.runInContext(read(f),box);
 const code=read('four-store-maps-number-floor-20261004.js').replace('window.__SLOPRO_FOUR_STORE_MAPS__=','globalThis.integration={apply:be,render:(payload,machines,floor)=>{D={payload,machines:new Map(machines.map(m=>[m.machine_index,m])),layout:html=>document.body.innerHTML=html,showSource:()=>{},home:()=>{}};M("shinjuku_southeast",floor);}};window.__SLOPRO_FOUR_STORE_MAPS__=');
 try{vm.runInContext(code,box)}catch(e){if(!box.integration)throw e;}
 const models=feed.models.map(m=>({machine_index:m.machine_index,model_id:m.model_id,machine_name:box.__SLOPRO_INSTALLATION_BINDINGS__.approved.find(b=>b.machine_index===m.machine_index)?.canonical_name??m.public_name,target_status:'TARGET_PARTIAL',profiles:{eq:[],non_eq:[]},source_details:{rows:[{cells:['合成条件']}]}}));
 const base={stores:[{store_id:feed.store_id,store_name:'合成店舗',total_46:446,snapshot_date:'2026-09-29',installed_models:[],floors:['1F','B1F','B2F','B3F'].map(floor_id=>({floor_id,asset:null,seats:[],verified_models:[]}))}]};
 box.__SLOPRO_PATROL_VIEW_ALL__=true;
 return {box,dom,models,base};
}
test('all 446 seats persist approved identities; ten former null-ID models retain exact source labels, ranges and floor',()=>{
 assert.equal(feed.models.filter(m=>m.machine_index===null||m.model_id===null).length,0);
 assert.deepEqual(feed.models.flatMap(m=>m.numbers.map(n=>({...n,name:m.public_name}))),oldNumbers);
 const changed=basis.models.filter(m=>m.machine_index===null);assert.equal(changed.length,10);assert.equal(changed.reduce((n,m)=>n+m.numbers.length,0),41);
 const {box,dom,models,base}=setup();
 // Persisted identity must work even when a legacy runtime resolver cannot handle the new schema.
 const api=box.__SLOPRO_INSTALLATION_BINDINGS__;box.__SLOPRO_INSTALLATION_BINDINGS__={...api,resolveFeed:v=>v};
 const result=box.integration.apply(base,models,feed);
 for(const f of result.stores[0].floors)assert.equal(f.runtime_unregistered_models.length,0);
 box.integration.render(result,models,'B1F');
 const input=dom.window.document.querySelector('#fm-search');input.value='405';input.oninput();
 const seat=dom.window.document.querySelector('[data-fm-number="405"]');assert.ok(seat);assert.equal(seat.disabled,false);
 input.value='ゴジラ対エヴァンゲリオン';input.oninput();assert.ok(dom.window.document.querySelector('[data-fm-model="87273014"]'));assert.ok(dom.window.document.body.textContent.includes('7台'));
 const missing=models.filter(m=>m.machine_index!==87273014),held=box.integration.apply(base,missing,feed);assert.equal(held.stores[0].floors.find(f=>f.floor_id==='B1F').runtime_unregistered_models.length,1);
 const wrong=models.map(m=>m.machine_index===87273014?{...m,model_id:'different-generation'}:m);assert.equal(box.integration.apply(base,wrong,feed).stores[0].floors.find(f=>f.floor_id==='B1F').runtime_unregistered_models.length,1);
 dom.window.close();
});
test('Godzilla2 short label is approved only for the declared Vegas 399–405 set',()=>{
 const {box,dom}=setup(),api=box.__SLOPRO_INSTALLATION_BINDINGS__,row=feed.models.find(m=>m.machine_index===87273014);
 assert.equal(api.isApprovedIdentity(row,'shinjuku_southeast'),true);
 assert.equal(api.isApprovedIdentity(row,'another_store'),false);
 assert.equal(api.isApprovedIdentity({...row,numbers:row.numbers.slice(1)},'shinjuku_southeast'),false);
 assert.equal(api.isApprovedIdentity({...row,model_id:'different-generation'},'shinjuku_southeast'),false);
 const bad=structuredClone(feed);bad.models.find(m=>m.machine_index===87273014).numbers[0].number='396';assert.throws(()=>box.__SLOPRO_VEGAS_PWORLD__.validate(bad),/UNVERIFIED/);
 dom.window.close();
});
test('actual authenticated map loader retries a legacy catalog once and never mounts unresolved approved masters',async()=>{
 const app=read('app-sheet-priority-20261004.js'),start=app.indexOf('async function Fo('),end=app.indexOf('async function Ho(',start),code=app.slice(start,end);
 for(const readyAfterRetry of [true,false]){
  const {box,dom}=setup(),roster=box.__SLOPRO_INSTALLATION_BINDINGS__.approved;
  const current=roster.map(b=>({machine_index:b.machine_index,model_id:b.model_id}));
  const legacy=current.filter(m=>m.machine_index<=153);let calls=0,mounted=0,html='';
  box.U={id:"owner"};box.H="home";box.rs=async()=>{calls++;return{machines:calls>=2&&readyAfterRetry?current:legacy,legacy_rules:{1:[]},store_maps:{fixture:true}}};
  box.In=v=>v;box.Z=value=>{html=value;dom.window.document.body.innerHTML=value};box.R=v=>v;box.fieldLoadMessage=e=>{throw Error('unexpected map loader error: '+e.message)};box.Rt=()=>{};box.Qn=()=>{};box.Q=null;box.Je=null;
  box.__SLOPRO_ALL_TARGETS__={accept:p=>p.machines};box.__SLOPRO_FOUR_STORE_MAPS__={mount:()=>{mounted++}};
  assert.equal(box.__SLOPRO_INSTALLATION_BINDINGS__.catalogReady(current),true);assert.equal(box.__SLOPRO_INSTALLATION_BINDINGS__.catalogReady(legacy),false);
  vm.runInContext(code,box);await box.Fo('shinjuku_southeast');assert.equal(calls,readyAfterRetry?2:3);
  if(readyAfterRetry)assert.equal(mounted,1);else{assert.equal(mounted,0);assert.ok(html.includes('追加済み機種のマスタを読み込み切れていません'));assert.ok(dom.window.document.querySelector('#fm-retry'));}
  dom.window.close();
 }
});
