import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const box=vm.createContext({Intl,Date,Map,Set});
vm.runInContext(read('installation-model-bindings-20261203.js'),box);
vm.runInContext(read('vegas-pworld-placement-20261206.js'),box);
const api=box.__SLOPRO_VEGAS_PWORLD__,feed=JSON.parse(read('vegas-number-floor-current.json'));
const clock=Date.parse(feed.checked_at_utc)+1000;
test('owner extraction reproduces 517 unique slots, publishing only 446 standard-rate seats',()=>{
 const output=JSON.parse(execFileSync('python3',['scripts/prepare-vegas-pworld-20261206.py'],{cwd:new URL('../',import.meta.url),encoding:'utf8'}));
 assert.equal(output.slot_count,517);assert.equal(output.published_46_count,446);assert.equal(output.excluded_178_count,71);
 assert.equal(read('vegas-number-floor-current.json'),JSON.stringify(feed)+'\n');
 assert.equal(createHash('sha256').update(read('data/installation-evidence/vegas-pworld-20261206.tsv')).digest('hex'),feed.evidence.extraction_sha256);
 assert.equal(api.validate(feed,clock),feed);
 assert.equal(feed.report_date,null);assert.equal(feed.evidence.floor_map_updated_on,null);
 const label=api.label(api.inventory(feed));
 for(const fragment of ['2026-12-06確認（本人提供）','2026-12-05更新','配置図更新日不明'])assert.ok(label.includes(fragment));
 assert.ok(!label.includes('掲載'));
 const seats=feed.models.flatMap(m=>m.numbers);assert.equal(new Set(seats.map(n=>n.number)).size,446);
 assert.ok(!seats.some(n=>n.number==='809'));assert.ok(seats.some(n=>n.number==='405'&&n.floor_id==='B1F'));
 assert.ok(feed.evidence.owner_resolved_numbers['405'].includes('OWNER_CONFIRMED'));
 const v=feed.models.find(m=>m.public_name==='マイジャグラーV'),vi=feed.models.find(m=>m.public_name==='マイジャグラーVI');
 assert.equal(v.numbers.length,11);assert.equal(vi.numbers.length,10);assert.notEqual(v.public_name,vi.public_name);
});
test('invalid provenance, rates, duplicate numbers and misplaced floors fail closed',()=>{
 for(const change of [v=>v.report_date='2026-12-05',v=>v.evidence.floor_map_updated_on='2026-12-05',v=>v.evidence.official_page_machine_verified=true,v=>v.evidence.lending='1000円/178枚',v=>v.extra=true,v=>v.checked_at_utc=new Date(clock+181000).toISOString(),v=>v.models[0].numbers[0].number='809',v=>v.models[0].numbers[0].floor_id='2F',v=>v.models[0].numbers.push(v.models[0].numbers[0]),v=>delete v.evidence.owner_resolved_numbers['405']]){
  const value=structuredClone(feed);change(value);assert.throws(()=>api.validate(value,clock),/PWORLD_OWNER_PLACEMENT_UNVERIFIED/);
 }
 const reordered=structuredClone(feed);reordered.evidence.slot_floor_counts={'B3F':179,'B2F':182,'B1F':132,'1F':24};api.validate(reordered,clock);
});
test('new validator loads before rendering and has matching service worker asset',()=>{
 const html=read('shell-template.html'),sw=read('shell-assets.json'),asset='vegas-pworld-placement-20261206.js?v=118';
 assert.ok(html.indexOf(asset)>0);assert.ok(html.indexOf(asset)<html.indexOf('four-store-maps-number-floor-20261004.js?v=152'));assert.ok(sw.includes(asset));
});
