import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const ctx=vm.createContext({console,TextEncoder,TextDecoder,setTimeout,clearTimeout});
ctx.window=ctx;ctx.localStorage={getItem:()=>null,setItem:()=>{}};
ctx.document={querySelector:()=>null,querySelectorAll:()=>[],addEventListener:()=>{}};
for(const name of ['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js'])vm.runInContext(read(name),ctx,{filename:name});
const row=(n,cells)=>({row:n,cells,section:'normal'});
const render=rows=>ctx.__SLOPRO_ALL_TARGETS__.render({machine_index:4,machine_name:'合成検証機種',target_status:'TARGET_COMPLETE',source_details:{rows}},null);
test('production renderer keeps secondary headings, blank gaps and later columns aligned',()=>{
 const rows=[row(1,['条件','50貸50交換','46貸52交換']),row(2,['スルー回数','開始G','開始G']),row(3,[0,100,200]),row(4,[]),row(5,[1,300,400,'後段条件'])];
 const before=JSON.stringify(rows),html=render(rows);
 assert.match(html,/<th[^>]*>開始G<\/th>/);assert.doesNotMatch(html,/<tr data-row="2"/);
 assert.match(html,/at-columns-3/);assert.match(html,/data-source-row="5" data-source-col="3"/);
 assert.match(html,/data-source-row="3" data-source-col="2" class="active-value">200/);
 assert.match(html,/data-raw-row="2" data-raw-col="0">スルー回数/);
 assert.equal((html.match(/<table class="conditions"/g)||[]).length,1);assert.equal(JSON.stringify(rows),before);
});
test('current catalog size is used; unavailable catalog never claims a fixed 153',()=>{
 const machines=Array.from({length:294},(_,i)=>({machine_index:i+1,model_id:'fixture-'+i,machine_name:'合成'+i,target_status:'TARGET_STATUS_UNKNOWN',profiles:{non_eq:[],eq:[]}}));
 const html=ctx.__SLOPRO_ALL_TARGETS__.index(machines);
 assert.match(html,/全294機種/);assert.match(html,/貸し・交換条件は各機種の原表を確認。/);assert.doesNotMatch(html,/21\.7円/);assert.doesNotMatch(html,/function\s*\(|=>|全153機種/);
 assert.equal(ctx.__SLOPRO_ALL_TARGETS__.summary([]),'機種一覧・データ確認待ち');
});
test('product copy states the correct loan-rate scope without changing source text',()=>{
 const js=read('sap-kitano-live-20261023.js');
 const decoded=js.replace(/\\u([a-f\d]{4})/gi,(_,x)=>String.fromCharCode(parseInt(x,16)));
 assert.ok(decoded.includes('21.7円貸しの台を対象に、5.3円貸しの台を除外。'));
 assert.ok(!decoded.includes('21.7円・5.3円貸しの台を除外'));
 for(const file of ['shell-template.html',...Array.from(read('shell-template.html').matchAll(/<script[^>]+src="\.\/([^"?]+)/g),m=>m[1])])assert.ok(!read(file).includes('\uFFFD'),file);
});
test('helper loads before both renderers and the service worker caches matching URLs',()=>{
 const html=read('shell-template.html'),sw=read('shell-assets.json'),helper='source-row-semantics-20261201.js';
 for(const asset of ['original-source-reference-received-fox-20261003.js?v=124','all-targets-sheet-priority-20261004.js?v=147']){
  assert.ok(html.indexOf(helper)<html.indexOf(asset));assert.ok(sw.includes(asset));
 }
 assert.ok(sw.includes(helper));assert.ok(sw.includes('slopro-public-shell-v147-'));
});

test('comment headings use matched markers and literal column headings are th',()=>{
 const rows=[{row:1,cells:['▼朝イチ']},{row:2,cells:['スルー回数','開始G']},{row:3,cells:[0,200]}];
 const machine={machine_index:4,target_status:'TARGET_COMPLETE',source_details:{rows,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成',rows}]}};
 const html=ctx.__SLOPRO_ALL_TARGETS__.render(machine,null);
 assert.match(html,/fr-source-morning/);assert.match(html,/<th[^>]*scope="col"[^>]*>スルー回数/);
 const bad=[{row:1,cells:['【朝イチ']},{row:2,cells:['原文を維持']}];
 machine.source_details={rows:bad,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成',rows:bad}]};
 const fallback=ctx.__SLOPRO_ALL_TARGETS__.render(machine,null);
 assert.doesNotMatch(fallback,/fr-source-morning/);assert.match(fallback,/【朝イチ/);
});

test('quoted skip counts survive both normal and morning quick tables with exact source spans',()=>{
 for(const section of ['通常','朝イチ']) for(const [opening,closing] of [['『','』'],['「','」'],['','']]) for(const count of ['0','1','12','０','３']) for(const suffix of ['','以降','以上','以下']){
  const expected=count+'スルー'+suffix,source=opening+expected+closing;
  const rows=[row(1,[section]),row(2,[source]),row(3,['☆天井狙い']),row(4,['123G〜'])];
  const machine={machine_index:22,machine_name:'合成',target_status:'TARGET_COMPLETE',source_details:{rows,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成',rows}]}};
  const before=JSON.stringify(machine),html=ctx.__SLOPRO_ALL_TARGETS__.render(machine,null);
  const spans=[...html.matchAll(/<span data-quick-source-row="2" data-quick-source-col="0" data-quick-start="(\d+)" data-quick-end="(\d+)">([^<]*)<\/span>/g)];
  assert.ok(spans.length,section+source);
  for(const m of spans){assert.equal(m[3],expected,section+source);assert.equal(source.slice(+m[1],+m[2]),expected);}
  assert.equal(JSON.stringify(machine),before);
 }
});

test('ceiling-free models are hidden by default; explicit all-models view and selected detail remain available',()=>{
 const absent={machine_index:93,model_id:'published:パチスロガメラ2',machine_name:'ガメラ2',target_status:'TARGET_PARTIAL',profiles:{non_eq:[]}};
 const normal={machine_index:22,model_id:'fixed34:22',machine_name:'合成',target_status:'TARGET_PARTIAL',profiles:{non_eq:[]}};
 assert.deepEqual(Array.from(ctx.__SLOPRO_ALL_TARGETS__.patrol([absent,normal]),m=>m.machine_index),[22]);
 const html=ctx.__SLOPRO_ALL_TARGETS__.index([absent,normal]);
 assert.doesNotMatch(html,/data-field-machine="93"/);assert.match(html,/天井非搭載1機種を除外/);assert.match(html,/全機種を表示（天井非搭載を含む）/);
 assert.deepEqual(Array.from(ctx.__SLOPRO_ALL_TARGETS__.patrol([absent,normal],93),m=>m.machine_index),[93,22]);
 ctx.__SLOPRO_PATROL_VIEW_ALL__=true;
 assert.deepEqual(Array.from(ctx.__SLOPRO_ALL_TARGETS__.patrol([absent,normal]),m=>m.machine_index),[93,22]);
 ctx.__SLOPRO_PATROL_VIEW_ALL__=false;
});
