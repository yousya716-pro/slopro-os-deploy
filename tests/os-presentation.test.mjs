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
 assert.match(html,/全294機種/);assert.doesNotMatch(html,/function\s*\(|=>|全153機種/);
 assert.equal(ctx.__SLOPRO_ALL_TARGETS__.summary([]),'機種一覧・データ確認待ち');
});
test('product copy states the correct loan-rate scope without changing source text',()=>{
 const js=read('sap-kitano-live-20261023.js');
 const decoded=js.replace(/\\u([a-f\d]{4})/gi,(_,x)=>String.fromCharCode(parseInt(x,16)));
 assert.ok(decoded.includes('21.7円貸しの台を対象に、5.3円貸しの台を除外。'));
 assert.ok(!decoded.includes('21.7円・5.3円貸しの台を除外'));
 for(const file of ['index.html',...Array.from(read('index.html').matchAll(/<script[^>]+src="\.\/([^"?]+)/g),m=>m[1])])assert.ok(!read(file).includes('\uFFFD'),file);
});
test('helper loads before both renderers and the service worker caches matching URLs',()=>{
 const html=read('index.html'),sw=read('sw.js'),helper='source-row-semantics-20261201.js';
 for(const asset of ['original-source-reference-received-fox-20261003.js?v=106','all-targets-sheet-priority-20261004.js?v=106']){
  assert.ok(html.indexOf(helper)<html.indexOf(asset));assert.ok(sw.includes(asset));
 }
 assert.ok(sw.includes(helper));assert.ok(sw.includes('slopro-public-shell-v106-copy-headings'));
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
