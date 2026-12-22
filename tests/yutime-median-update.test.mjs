import{restoreBeforeReplacement}from'./yutime-replacement-fixture.mjs';
import{restorePriorResidual}from'./yutime-residual-fixture.mjs';
import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{JSDOM}from'jsdom';import{review,restorePriorMedian}from'./yutime-latest-fixture.mjs';
test('owner 59 color-aware entries update 58 seats without changing other values, layout or residual policy',()=>{
 const dom=new JSDOM('<main id="app"></main>',{runScripts:'outside-only'}),w=dom.window;
 for(const f of['round-start-values-20261217.js','pachinko-yutime-data-20261214.js','pachinko-yutime-20261214.js'])w.eval(readFileSync(new URL('../'+f,import.meta.url),'utf8'));restoreBeforeReplacement(w.__SLOPRO_YUTIME_DATA__);
 restorePriorResidual(w.__SLOPRO_YUTIME_DATA__);const d=w.__SLOPRO_YUTIME_DATA__,api=w.__SLOPRO_YUTIME__,app=w.document.querySelector('#app');app.innerHTML=api.page();api.bind(app,()=>{});
 assert.equal(review.input_rows,59);assert.equal(review.changes.length,58);assert.equal(d.stores.map(s=>s.rows.filter(r=>r.target).length).join(','),'42,23');
 for(const c of review.changes){const row=d.stores.flatMap(s=>s.rows).find(r=>r.store===c.store&&r.unit===c.unit&&r.target);assert.equal(row.machine,c.machine);for(const k of['rotation','line','line_2500'])assert.equal(row[k],c.after[k],c.store+':'+c.unit+':'+k);app.querySelector(`[data-yt-store="${c.store}"]`).click();app.querySelector(`[data-yt-floor="${row.floor}"]`).click();const tile=app.querySelector(`[data-yt-number="${c.unit}"]`),held=c.store==='kabuki'&&[3133,3405].includes(c.unit);assert.equal(tile.querySelector('.yt-line').textContent,held?'未確認':c.after.line);assert.equal(tile.querySelector('.yt-line-2500').textContent,'2,500円 '+(held?'未確認':c.after.line_2500));}
 const prior=restorePriorMedian(JSON.parse(JSON.stringify(d)));assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'),review.prior_data_sha256,'only specified fields and the obsolete 1226 dash note may change');
 dom.window.close();
});
