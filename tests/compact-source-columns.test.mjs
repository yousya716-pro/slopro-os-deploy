import test from'node:test';import assert from'node:assert/strict';import{JSDOM}from'jsdom';import{readFileSync}from'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
function compact(html){const dom=new JSDOM('<body></body>',{runScripts:'outside-only'});dom.window.__SLOPRO_ALL_TARGETS__={render:()=>html};dom.window.eval(read('source-table-readability-20261206.js'));const root=dom.window.document.createElement('div');root.innerHTML=dom.window.__SLOPRO_ALL_TARGETS__.render({});return{dom,root};}
import{blankAT}from'./fixtures/toaru-mobile-synthetic.mjs';
test('AT blank first/third columns disappear, skip values become the first column and original coordinates survive',()=>{
 const{dom,root}=compact(blankAT),table=root.querySelector('table');assert.equal(table.dataset.readableColumns,'2');assert.equal(table.dataset.conditionColumns,'1');assert.equal(table.dataset.removedEmptyColumns,'2');assert.equal(table.querySelector('colgroup'),null);assert.equal(table.tHead.rows[0].cells[0].colSpan,2);
 assert.deepEqual([...table.tHead.rows[1].cells].map(c=>c.textContent),['スルー','開始G']);
 for(const[i,row]of [...table.tBodies[0].rows].entries()){assert.equal(row.cells.length,2);assert.ok(row.cells[0].textContent.startsWith(i+1+'スルー'));assert.equal(row.cells[0].dataset.sourceCol,'1');assert.equal(row.cells[1].dataset.sourceCol,'3');assert.ok(row.cells[1].classList.contains('source-numeric-value'));}
 dom.window.close();
});
test('rowspan and shared heading spans are preserved while a blank grid column is removed',()=>{
 const{dom,root}=compact('<table class="conditions"><thead><tr><th colspan="3">共通の見出し</th></tr></thead><tbody><tr><td rowspan="2">共通条件</td><td class="blank">·</td><td class="active-value">123G～</td></tr><tr><td></td><td class="active-value">234G～</td></tr></tbody></table>');const t=root.querySelector('table');assert.equal(t.dataset.readableColumns,'2');assert.equal(t.tHead.rows[0].cells[0].colSpan,2);assert.equal(t.tBodies[0].rows[0].cells[0].rowSpan,2);assert.equal(t.tBodies[0].rows[1].cells.length,1);assert.match(t.textContent,/共通条件/);dom.window.close();
});
test('a merged skip field does not reserve blank subcolumns and zeros or image-only cells are meaningful',()=>{
 const{dom,root}=compact('<table class="conditions"><tbody><tr><td></td><td colspan="2">1スルー</td><td class="active-value">123G～</td></tr><tr><td></td><td colspan="2">2スルー</td><td class="active-value">234G～</td></tr></tbody></table>');assert.equal(root.querySelector('table').dataset.readableColumns,'2');assert.equal(root.querySelector('tbody tr').cells.length,2);dom.window.close();
 const other=compact('<table class="conditions"><tbody><tr><td>0</td><td><img alt="合成画像" src="test.png"></td><td class="active-value">0G～</td></tr></tbody></table>');assert.equal(other.root.querySelector('table').dataset.readableColumns,'3');assert.ok(other.root.querySelector('img'));other.dom.window.close();
});
test('quick-reference result cells and nested text receive the numeric marker without altering the text',()=>{
 const{dom,root}=compact('<div class="at-reference-content source-reading"><div class="fr-original-source"><table class="fox-quick-table"><thead><tr><th>スルー</th><th>開始</th></tr></thead><tbody><tr><td>0スルー</td><td data-quick-result><span data-quick-source-row="2">234G～</span></td></tr></tbody></table></div></div>');const td=root.querySelector('[data-quick-result]');assert.ok(td.classList.contains('source-numeric-value'));assert.equal(td.textContent,'234G～');assert.equal(td.firstElementChild.dataset.quickSourceRow,'2');dom.window.close();
});

test('conditions explicitly excluded from start values are not promoted to numeric result cells',()=>{
 const{dom,root}=compact('<table class="conditions"><tbody><tr class="source-condition-only"><td><span class="fr-source-value">当該CZ間220G（合成条件）</span></td></tr></tbody></table>');assert.equal(root.querySelector('.source-numeric-value'),null);assert.ok(root.textContent.includes('当該CZ間220G'));dom.window.close();
});
