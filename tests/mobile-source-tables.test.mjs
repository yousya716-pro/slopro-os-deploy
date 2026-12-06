import test from'node:test';import assert from'node:assert/strict';import{JSDOM}from'jsdom';import{readFileSync}from'node:fs';import vm from'node:vm';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
export function syntheticSource(){
 const rows=[{row:32,section:'normal',cells:['通常']},{row:34,section:'normal',cells:[null,'CZ間天井狙い・ゾーン狙い']},{row:35,section:'normal',cells:[null,'スルー','前回枚数・状態','0から差枚','50貸50交換','46貸52交換 460枚再プレイ']},{row:36,section:'normal',cells:[null,'0スルー','前回1400枚以下','差枚帯A（合成条件）','123G～','234G～']},{row:37,section:'normal',cells:[null,null,null,'差枚帯B（合成条件）','345G～','456G～']},{row:38,section:'normal',cells:[null,null,null,'差枚帯C（合成条件）','567G～','678G～']},{row:44,section:'normal',cells:[null,'AT間天井狙い（CZ間50G以下想定）']},{row:45,section:'normal',cells:[null,'スルー',null,null,'50貸50交換','46貸52交換 460枚再プレイ']}];
 for(const[i,value]of ['720G～','700G～','680G～','650G～'].entries())rows.push({row:46+i,section:'normal',cells:[null,(i+1)+'スルー'+(i===3?'以降':''),null,null,'合成等価値'+i,value]});
 return{machine_index:4,model_id:'fixed34:4',machine_name:'合成とある2検証',status:'SOURCE_FIXED_SUBSET',target_status:'TARGET_PARTIAL',profiles:{eq:[],non_eq:[]},source_details:{rows,merged_ranges:['B36:B38','C36:C38'],display_selection:{kind:'SHEET'},sheet_mirror:{policy:'SHEET_SOURCE_MIRROR_V2'},daily_update:{status:'SOURCE_READBACK_VERIFIED',last_successfully_read_at:'2026-12-06T03:14:30Z'}}};
}
test('full production renderer preserves difference bands and AT skip conditions in readable Source tables without changing cells',()=>{
 const dom=new JSDOM('<div id="app"></div>',{runScripts:'outside-only',url:'https://offline.test/'}),w=dom.window;const Native=w.MutationObserver,observers=[];w.MutationObserver=class extends Native{constructor(fn){super(fn);observers.push(this)}};w.fetch=async()=>({ok:false});w.__SLOPRO_FOUR_STORE_MAPS__={context:()=>'',selection:()=>null};
 for(const name of ['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js','source-zero-memo-20261005.js','source-reference-single-20261011.js','source-table-readability-20261206.js'])w.eval(read(name));
 const model=syntheticSource(),before=JSON.stringify(model),root=w.document.createElement('div');root.innerHTML=w.__SLOPRO_ALL_TARGETS__.render(model,w.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render);
 assert.ok(root.querySelectorAll('.source-table-readable-scroll').length>0);assert.equal(root.querySelectorAll('.source-table-scroll-hint').length,1);
 for(const text of ['前回1400枚以下','差枚帯A（合成条件）','差枚帯B（合成条件）','差枚帯C（合成条件）'])assert.ok([...root.querySelectorAll('.source-table-readable')].some(t=>t.textContent.includes(text)),text);
 for(const value of ['720G～','700G～','680G～','650G～'])assert.ok(root.textContent.includes(value));assert.ok(!root.textContent.includes('スルー不問700'));assert.equal(JSON.stringify(model),before);
 for(const node of root.querySelectorAll('[data-source-row][data-source-col]')){const row=model.source_details.rows.find(r=>r.row===Number(node.dataset.sourceRow));if(row&&node.children.length===0&&row.cells[Number(node.dataset.sourceCol)]!=null)assert.equal(node.textContent,row.cells[Number(node.dataset.sourceCol)]);}
 for(const t of root.querySelectorAll('.source-table-readable'))assert.ok(t.closest('[role="region"][tabindex="0"]'));
 observers.forEach(o=>o.disconnect());dom.window.close();
});
function readerBox(requests){
 const dom=new JSDOM('<div></div>'),box=vm.createContext({Date,document:dom.window.document});box.window=box;
 const model=syntheticSource();let rendered=[],calls=0,back=0;
 box.cr=[{...model,source_details:undefined,profiles:{eq:[],non_eq:[{label:'旧条件',output:'スルー不問700G～'}]}}];
 box.rs=async()=>{calls++;return await requests.shift()()};box.In=p=>p;box.R=v=>v;box.Z=html=>dom.window.document.body.innerHTML=html;box.Jr=()=>{box.H='index'};
 box.__SLOPRO_FOUR_STORE_MAPS__={context:()=>'',back:()=>{back++;return true}};box.__SLOPRO_ALL_TARGETS__={accept:p=>p.machines};
 const app=read('app-sheet-priority-20261004.js'),code=app.slice(app.indexOf('let fieldDetailRequest=0;'),app.indexOf('function renderFieldMachine('));
 box.renderFieldMachine=id=>{box.H='field-reference-machine';rendered.push(box.cr.find(m=>m.machine_index===id));box.Z('<div class="field-machine-main"></div>')};vm.runInContext(code,box);
 return{box,dom,model,rendered,get calls(){return calls},get back(){return back}};
}
const response=model=>({machines:[model],legacy_rules:{1:[]},fox_auto:{schema:'SLOPRO_FOX_AUTO_PROJECTION_V1',status:'READBACK_VERIFIED',authenticated_owner_response_verified:true}});
test('both map and list detail use the same fresh authenticated Source instead of legacy cached profiles',async()=>{
 for(const mapContext of [false,true]){const env=readerBox([]);env.box.__SLOPRO_FOUR_STORE_MAPS__.context=()=>mapContext?'map-context':'';env.box.rs=async()=>response(env.model);await env.box.Qn(4);assert.equal(env.rendered.length,1);assert.equal(env.rendered[0].source_details.rows[8].cells[5],'720G～');assert.deepEqual(env.box.cr[0].source_details,env.model.source_details);env.dom.window.close();}
});
test('legacy fallback is not presented as current Source; verified offline data has a visible warning; late reads cannot replace navigation',async()=>{
 const env=readerBox([()=>({machines:[],legacy_rules:{1:[]}})]);await env.box.Qn(4);assert.equal(env.rendered.length,0);assert.ok(env.dom.window.document.querySelector('#field-read-retry'));env.dom.window.close();
 const cached=readerBox([()=>{throw Error('offline')}]);cached.box.cr=[cached.model];await cached.box.Qn(4);assert.equal(cached.rendered.length,1);assert.ok(cached.dom.window.document.body.textContent.includes('取得済みの検証済み原文'));cached.dom.window.close();
 let resolve;const pending=readerBox([()=>new Promise(r=>{resolve=r})]);const work=pending.box.Qn(4);pending.dom.window.document.querySelector('#field-read-back').onclick();resolve(response(pending.model));await work;assert.equal(pending.rendered.length,0);assert.equal(pending.back,1);pending.dom.window.close();
 const regress=readerBox([]);regress.box.cr=[regress.model];const older=structuredClone(regress.model);older.source_details.daily_update.last_successfully_read_at='2026-12-05T00:00:00Z';regress.box.rs=async()=>response(older);await regress.box.Qn(4);assert.equal(regress.rendered[0].source_details.daily_update.last_successfully_read_at,'2026-12-06T03:14:30Z');regress.dom.window.close();
});
test('readability assets load after Source transforms, before app, and share the new service-worker shell',()=>{
 const html=read('index.html'),sw=read('sw.js');assert.ok(html.indexOf('source-reference-single-20261011.js')<html.indexOf('source-table-readability-20261206.js?v=121'));assert.ok(html.indexOf('source-table-readability-20261206.js?v=121')<html.indexOf('app-sheet-priority-20261004.js'));
 for(const a of ['source-table-readability-20261206.js?v=121','source-table-readability-20261206.css?v=121'])assert.ok(html.includes(a)&&sw.includes(a));assert.ok(sw.includes('slopro-public-shell-v121-source-tables'));
});
