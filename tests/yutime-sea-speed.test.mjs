import{restoreBeforeReplacement}from'./yutime-replacement-fixture.mjs';
import{restorePriorResidual}from'./yutime-residual-fixture.mjs';
import{restorePriorMedian}from'./yutime-latest-fixture.mjs';
import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{JSDOM}from'jsdom';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('all 42 owner sea targets use real-speed pairs and retain rates, coordinates and exclusions',()=>{
 const d=new JSDOM('<main id="app"></main>',{runScripts:'outside-only'}),w=d.window;
 for(const f of['round-start-values-20261217.js','pachinko-yutime-data-20261214.js','pachinko-yutime-20261214.js'])w.eval(read(f));restoreBeforeReplacement(w.__SLOPRO_YUTIME_DATA__);
 restorePriorMedian(restorePriorResidual(w.__SLOPRO_YUTIME_DATA__));const data=w.__SLOPRO_YUTIME_DATA__,api=w.__SLOPRO_YUTIME__,review=JSON.parse(read('tests/fixtures/yutime-sea-speed-20261219.json')),app=w.document.querySelector('#app');app.innerHTML=api.page();api.bind(app,()=>{});
 assert.equal(review.changes.length,42);assert.equal(new Set(review.changes.map(r=>r.store+':'+r.unit)).size,42);assert.equal(review.changes.filter(r=>r.after[0]!=='―').length,41);assert.deepEqual(JSON.parse(JSON.stringify(data.speed_assumptions)),review.speed_assumptions);
 assert.deepEqual(JSON.parse(JSON.stringify(data.speed_assumptions.ama_sea)),{normal_rph:300,yutime_rph:1600,support_rph:950});assert.deepEqual(JSON.parse(JSON.stringify(data.speed_assumptions.ooumi_sp)),{normal_rph:245,yutime_rph:1600,support_rph:1380});assert.equal(data.speed_assumptions.recalculated_in_os,false);
 for(const c of review.changes){const rows=data.stores.flatMap(s=>s.rows).filter(r=>r.target&&r.store===c.store&&r.unit===c.unit);assert.equal(rows.length,1);const r=rows[0];assert.equal(r.machine,c.machine);assert.deepEqual([r.line,r.line_2500],c.after);assert.ok(c.after.every(v=>v==='―'||Number.parseInt(v,10)%5===0));app.querySelector(`[data-yt-store="${c.store}"]`).click();app.querySelector(`[data-yt-floor="${r.floor}"]`).click();const tile=app.querySelector(`[data-yt-number="${c.unit}"]`);assert.equal(tile.querySelector('.yt-line').textContent,c.after[0]);assert.equal(tile.querySelector('.yt-line-2500').textContent,'2,500円 '+c.after[1]);}
 const last=app.querySelector('.yt-notes');assert.match(last.textContent,/通常300・遊タイム1600・電サポ950/);assert.match(last.textContent,/通常245・遊タイム1600・電サポ1380/);assert.match(last.textContent,/2026-12-19/);assert.equal(last.querySelector('details'),null);assert.equal(data.stores.flatMap(s=>s.rows).filter(r=>r.target&&[1222,1223].includes(r.unit)).length,0);d.window.close();
});
