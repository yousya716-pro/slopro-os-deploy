import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
function fixture(section,quotes,exchanges=1){
 const rows=[];const add=text=>rows.push({row:rows.length+1,cells:[text],section:section==='通常'?'normal':'morning'});
 const values=[['123G〜','234G〜BBまで','0G〜BBまで'],['345G〜BBまで','0G〜BBまで'],['456G〜BBまで','567G〜BBまで','0G〜BBまで']];
 for(let exchange=0;exchange<exchanges;exchange++){
  if(exchanges>1)add(exchange===0?'50貸50交換':'46貸52交換');
  add('【'+section+'】');
  for(let block=0;block<3;block++){
   add(quotes[0]+['前提A（通常）','前提B（特殊終了後）','前提C（上位終了後）'][block]+quotes[1]);
   values[block].forEach((value,i)=>{add('『'+i+'スルー'+(i===values[block].length-1?'以降':'')+'』');add(value);});
  }
 }
 return {values,machine:{machine_index:22,machine_name:'合成・前提分岐',target_status:'TARGET_COMPLETE',source_details:{rows,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成検証',rows}]}}};
}
function renderer(){
 const dom=new JSDOM('<div id="app"></div>',{runScripts:'outside-only',url:'https://offline.invalid/'});
 for(const name of ['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js'])dom.window.eval(read(name));
 return dom;
}
test('three premise blocks retain their own headings and result rows in normal and morning summaries',()=>{
 for(const section of ['通常','朝イチ'])for(const quotes of [['「','」'],['『','』'],['【','】']])for(const exchanges of [1,2]){
  const dom=renderer();try{
   const {machine,values}=fixture(section,quotes,exchanges),before=JSON.stringify(machine),root=dom.window.document.createElement('div');
   root.innerHTML=dom.window.__SLOPRO_ALL_TARGETS__.render(machine,dom.window.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__?.render);
   const quick=root.querySelector('.fox-quick-reference');assert.ok(quick);
   const cases=[...quick.querySelectorAll('.fox-quick-case')];assert.equal(cases.length,3*exchanges);
   cases.forEach((group,index)=>{
    const block=index%3;
    assert.equal(group.querySelector('h4').textContent,quotes[0]+['前提A（通常）','前提B（特殊終了後）','前提C（上位終了後）'][block]+quotes[1]);
    assert.equal(group.querySelectorAll('tbody tr').length,values[block].length);
    assert.deepEqual([...group.querySelectorAll('[data-quick-result]')].map(cell=>cell.textContent),values[block]);
   });
   for(const span of quick.querySelectorAll('[data-quick-source-row]')){
    const row=machine.source_details.rows.find(r=>r.row===Number(span.dataset.quickSourceRow)),cell=String(row.cells[Number(span.dataset.quickSourceCol)]);
    assert.equal(cell.slice(Number(span.dataset.quickStart),Number(span.dataset.quickEnd)),span.textContent);
   }
   const raw=[...root.querySelectorAll('[data-source-row][data-source-col]')].filter(e=>!e.closest('.fox-quick-reference'));
   for(const label of ['前提A（通常）','前提B（特殊終了後）','前提C（上位終了後）'])assert.ok(raw.some(e=>e.textContent.includes(label)),label);
   assert.equal(JSON.stringify(machine),before);
  }finally{dom.window.close();}
 }
});
test('quoted skip counts remain row conditions rather than becoming premise headings',()=>{
 const dom=renderer();try{
  const {machine}=fixture('通常',['「','」']);
  for(const row of machine.source_details.rows)if(row.cells[0].includes('スルー'))row.cells[0]='「☆ '+row.cells[0].slice(1,-1)+'」';
  const root=dom.window.document.createElement('div');root.innerHTML=dom.window.__SLOPRO_ALL_TARGETS__.render(machine,null);
  assert.equal(root.querySelectorAll('.fox-quick-case').length,3);
  assert.ok([...root.querySelectorAll('.fox-quick-table tbody tr')].every(row=>row.textContent.includes('スルー')));
 }finally{dom.window.close();}
});

test('ceiling headings with parenthetical assumptions keep their own tables and source spans',()=>{
 for(const section of ['通常','朝イチ'])for(const quotes of [['『','』'],['「','」']])for(const brackets of [['（','）'],['(',')']]){
  const dom=renderer();try{
   const rows=[];const add=text=>rows.push({row:rows.length+1,cells:[text],section:section==='通常'?'normal':'morning'});
   const headings=[quotes[0]+'CZ間天井'+quotes[1],quotes[0]+'AT間天井'+quotes[1]+brackets[0]+'1スルー以降CZ間42G以内想定'+brackets[1]];
   const values=[['123G〜','234G〜','0G〜'],['345G〜','456G〜','567G〜','0G〜']];
   add('【'+section+'】');add(headings[0]);
   values[0].forEach((value,i)=>{add(['☆0～3スルー','☆4スルー','☆5スルー'][i]);add(value);});
   add(headings[1]);values[1].forEach((value,i)=>{add((i+2)+'スルー');add(value);});
   const source_details={rows,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成・天井別',rows}]};
   const machine={machine_index:22,machine_name:'合成・天井別',target_status:'TARGET_COMPLETE',source_details},before=JSON.stringify(machine);
   const root=dom.window.document.createElement('div');root.innerHTML=dom.window.__SLOPRO_ALL_TARGETS__.render(machine,dom.window.__SLOPRO_ORIGINAL_SOURCE_REFERENCE__?.render);
   const quick=root.querySelector('.fox-quick-reference'),groups=[...quick.querySelectorAll('.fox-quick-case')];
   assert.equal(groups.length,2);
   groups.forEach((group,i)=>{
    assert.equal(group.querySelector('h4').textContent,headings[i]);
    assert.equal(group.querySelectorAll('table').length,1);
    assert.deepEqual([...group.querySelectorAll('[data-quick-result]')].map(e=>e.textContent),values[i]);
    assert.equal(group.querySelectorAll('.fox-quick-notes').length,0);
   });
   for(const span of quick.querySelectorAll('[data-quick-source-row]')){
    const cell=rows.find(r=>r.row===Number(span.dataset.quickSourceRow)).cells[Number(span.dataset.quickSourceCol)];
    assert.equal(cell.slice(Number(span.dataset.quickStart),Number(span.dataset.quickEnd)),span.textContent);
   }
   assert.equal(JSON.stringify(machine),before);
  }finally{dom.window.close();}
 }
});
