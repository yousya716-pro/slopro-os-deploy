import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
function renderer(){
 const dom=new JSDOM('<div id="app"></div>',{runScripts:'outside-only',url:'https://example.invalid/'}),w=dom.window;
 w.fetch=async()=>({ok:false});
 const NativeObserver=w.MutationObserver,observers=[];w.MutationObserver=class extends NativeObserver{constructor(callback){super(callback);observers.push(this);}};
 w.__SLOPRO_FOUR_STORE_MAPS__={mount:()=>{},home:()=>'',back:()=>false,reset:()=>{},clear:()=>{},selection:()=>null};
 for(const name of ['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js','owner-live-guidance-20261207.js','source-zero-memo-20261005.js','source-reference-single-20261011.js'])w.eval(read(name));
 return {dom,w,close:()=>{observers.forEach(o=>o.disconnect());dom.window.close();}};
}
function fixture(){
 const f=JSON.parse(read('tests/fixtures/ghoul-geometry.json'));
 const sections=new Map(Object.entries(f.sections).flatMap(([s,rs])=>rs.map(r=>[r,s])));
 const rows=f.shape.map(([row,mask,header])=>{const cells=mask.map((v,c)=>v?`合成 ${row}/${c}`:null);if(header){cells[header[0]]='50貸50交換';cells[header[1]]='46貸52交換';}return {row,cells,section:sections.get(row)};});
 const set=(row,col,v)=>{const r=rows.find(r=>r.row===row);assert.ok(r.cells[col]!==null);r.cells[col]=v;};
 set(22,0,'通常');set(31,1,'▼AT間狙い');set(32,1,'当該CZ間');set(39,1,'・当該CZ間210G');set(39,2,'確認用の等価条件');set(39,3,'当該CZ間220G');
 set(156,1,'CZ終了画面');set(159,1,'キャラ');set(159,2,'狙い目');set(164,1,'◆示唆内容');set(165,1,'パターン');set(165,2,'示唆内容');
 set(166,2,'合成の共通示唆');set(167,1,'合成キャラA');set(169,1,'合成キャラB');set(190,2,'合成の別示唆');set(191,1,'合成キャラC');
 set(193,1,'アイキャッチ');set(196,1,'キャラ');set(196,2,'狙い目');set(199,1,'◆示唆内容');set(206,1,'合成キャラD');set(206,2,'合成の赫眼示唆');set(207,1,'合成キャラE');set(208,1,'合成キャラF');set(209,1,'合成キャラG');
 set(216,0,'ヤメ時');set(218,1,'ヤメ時');set(219,1,'合成のヤメ時本文を保持');
 return {machine_index:1,machine_name:'合成検証',status:'SOURCE_FIXED_SUBSET',target_status:'TARGET_COMPLETE',source_details:{rows,merged_ranges:['C166:D169','C190:D191','C206:D209'],display_selection:{kind:'SHEET'},sheet_mirror:{policy:'SHEET_SOURCE_MIRROR_V2'}}};
}
function grids(root){
 const result=new Map();
 for(const table of root.querySelectorAll('table.source-hint-table')){
  for(const body of table.tBodies){const grid=[];[...body.rows].forEach((tr,i)=>{grid[i]??=[];let col=0;for(const cell of tr.cells){while(grid[i][col])col++;for(let r=0;r<cell.rowSpan;r++){grid[i+r]??=[];grid[i+r][col]=cell;}col++;}result.set(Number(tr.dataset.row),grid[i]);});}
 }
 return result;
}
test('full production rendering stack preserves merged hint meaning for every covered character row',()=>{
 const {w,close}=renderer();try{
  const machine=fixture(),before=JSON.stringify(machine),root=w.document.createElement('div');root.innerHTML=w.__SLOPRO_ALL_TARGETS__.render(machine,w.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render);
  assert.ok(root.querySelector('[data-reference-layout="original-pwa"]'));
  const grid=grids(root);
  for(const [row,expected] of [[167,'合成の共通示唆'],[169,'合成の共通示唆'],[191,'合成の別示唆'],[207,'合成の赫眼示唆'],[208,'合成の赫眼示唆'],[209,'合成の赫眼示唆']]){
   assert.ok(grid.has(row),'row '+row);assert.equal(grid.get(row)[1].textContent,expected,'row '+row);
  }
  const condition=root.querySelector('tr[data-row="39"]');assert.ok(condition.classList.contains('source-condition-only'));assert.equal(condition.querySelector('.active-value'),null);assert.match(condition.textContent,/当該CZ間220G/);
  assert.equal(condition.querySelector('details'),null);assert.ok(condition.querySelector('.source-condition-visible'));assert.match(condition.textContent,/当該CZ間220G/);
  const headings=[...root.querySelectorAll('h3,h4,h5')].filter(n=>n.textContent==='ヤメ時');assert.equal(headings.length,1);assert.ok(headings[0].parentElement.querySelector('[data-source-row="219"]'));
  assert.equal(root.querySelector('template.fr-source-provenance').content.querySelectorAll('[data-raw-row]').length,machine.source_details.rows.reduce((n,r)=>n+r.cells.filter(v=>v!==null).length,0));
  assert.equal(JSON.stringify(machine),before);
 }finally{close();}
});

test('always-visible condition rows preserve skip boundaries and all literal cells without inventing AT results',()=>{
 const {w,close}=renderer();try{
  const rows=[{row:1,cells:['▼AT間狙い'],section:'normal'},{row:2,cells:['当該CZ間','50貸50交換','46貸52交換'],section:'normal'}];
  for(let i=0;i<3;i++){
   rows.push({row:rows.length+1,cells:[i+'スルー'],section:'normal'});
   rows.push({row:rows.length+1,cells:['条件'+i,'123G〜','234G〜'],section:'normal'});
   rows.push({row:rows.length+1,cells:['・当該CZ間12G','AT間不問','当該CZ間34G'],section:'normal'});
  }
  const before=JSON.stringify(rows),root=w.document.createElement('div');root.innerHTML=w.__SLOPRO_SOURCE_ROWS__.renderRows(rows);
  const details=[...root.querySelectorAll('.source-condition-visible')];assert.equal(details.length,3);assert.equal(root.querySelector('details'),null);
  assert.deepEqual([...root.querySelectorAll('.active-value')].map(c=>c.textContent),['234G〜','234G〜','234G〜']);
  for(const d of details){
   const tr=d.closest('tr');assert.equal(tr.previousElementSibling.querySelector('.active-value').textContent,'234G〜');
   assert.match(tr.previousElementSibling.previousElementSibling.textContent,/スルー/);
   assert.equal(tr.querySelector('.active-value'),null);
   for(const p of d.querySelectorAll('[data-source-row][data-source-col]'))assert.equal(p.textContent,rows.find(r=>r.row===Number(p.dataset.sourceRow)).cells[Number(p.dataset.sourceCol)]);
   assert.match(d.textContent,/AT間不問/);
  }
  assert.equal(JSON.stringify(rows),before);
 }finally{close();}
});

test('owner live guidance remains primary through the map/detail memo rendering stack; old Sheet cannot escape its reference disclosure',()=>{
 const {w,close}=renderer();try{
  const machine={machine_index:2,model_id:'fixed34:2',source_details:{rows:[{row:1,cells:['通常'],section:'normal'},{row:2,cells:['旧条件987G〜'],section:'normal'},{row:3,cells:['朝イチ'],section:'morning'},{row:4,cells:['旧条件876G〜'],section:'morning'}]},owner_live_guidance:{schema:'FOX_OWNER_LIVE_GUIDANCE_V1',machine_index:2,model_id:'fixed34:2',approval_id:'synthetic',basis:'OWNER_PROVIDED_FOX_LIVE',sample_label:'合成検証',confirmed_on_jst:'2026-12-07',automatically_evaluable:false,sections:[{title:'通常',rows:[{condition:'合成状態',start:'123G〜',note:'条件を保持'}]}],conditions:['追加の判定条件'],notes:['狐の注記']}};
  const root=w.document.createElement('div');root.innerHTML=w.__SLOPRO_ALL_TARGETS__.render(machine,w.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render);
  assert.ok(root.querySelector('.owner-live-guidance'));assert.match(root.querySelector('.owner-live-guidance').textContent,/123G〜/);assert.match(root.querySelector('.owner-live-badge').textContent,/合成検証/);
  for(const n of [...root.querySelectorAll('td,p')].filter(n=>/旧条件/.test(n.textContent)))assert.ok(n.closest('details.owner-live-previous-sheet'),'old Sheet must remain historical');
  assert.match(root.querySelector('.owner-live-guidance').textContent,/追加の判定条件/);assert.match(root.querySelector('.owner-live-guidance').textContent,/狐の注記/);
  const html=read('shell-template.html');assert.ok(html.indexOf('all-targets-sheet-priority-20261004.js')<html.indexOf('owner-live-guidance-20261207.js'));assert.ok(html.indexOf('owner-live-guidance-20261207.js')<html.indexOf('source-reference-single-20261011.js'));assert.ok(read('shell-assets.json').includes('./owner-live-guidance-20261207.js?v=163'));
 }finally{close();}
});

test('new-machine memo summaries show their distinct preconditions and G thresholds without claiming Sheet memo acquisition',()=>{
 const rows=JSON.parse(read('tests/fixtures/new-machine-owner-guidance-20261210.json'));
 for(const g of rows){const {w,close}=renderer();try{const m={machine_index:g.machine_index,model_id:g.model_id,target_status:'TARGET_COMPLETE',source_details:{source_role:'EXPECTATION_TABLE',memo_body_verified:false,rows:[{row:1,cells:['原表の期待値'],section:'normal'}]},owner_live_guidance:g};const root=w.document.createElement('div');root.innerHTML=w.__SLOPRO_ALL_TARGETS__.render(m,w.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render);const summary=root.querySelector('.owner-live-guidance');assert.ok(summary);assert.match(summary.textContent,/狐メモ要点/);assert.match(summary.textContent,/本人共有/);assert.match(root.querySelector('details summary').textContent,/取得済み期待値表/);assert.doesNotMatch(root.querySelector('details summary').textContent,/旧値/);const values=Array.from(summary.querySelectorAll('td.active-value'),td=>td.textContent);for(const x of g.sections.flatMap(s=>s.rows))assert.ok(values.includes(x.start),x.start);assert.ok(summary.querySelectorAll('h3').length>=g.sections.length);assert.ok(!summary.closest('details'));if(g.machine_index===195437749){for(const t of ['下位AT後','上位AT後','ボーナス間50G以下想定','570G〜','840G〜','750G〜'])assert.ok(summary.textContent.includes(t),t);}else for(const t of ['単発2連続以上後','140G〜','ボーナスでもリセットされない','ハズレ3連','5スルー〜'])assert.ok(summary.textContent.includes(t),t);m.model_id='wrong';assert.ok(!w.__SLOPRO_ALL_TARGETS__.render(m,w.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render).includes('data-owner-live-approval'));}finally{close();}}
});
