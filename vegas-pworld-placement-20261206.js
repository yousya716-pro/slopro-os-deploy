// Owner-supplied P-WORLD extraction. No requests, Source changes, or inferred publication date.
(()=>{
'use strict';
const schema='SLOPRO_VEGAS_PWORLD_OWNER_EXTRACT_V1';
const fields=['schema','store_id','provider','scope','report_date','checked_at_utc','source_url','number_count','models','current_on_site_verified','evidence'];
const evidenceFields=['verification_basis','official_page_machine_verified','owner_observed_on','store_page_url','store_page_updated_on','floor_map_updated_on','lending','all_slot_count','excluded_low_lending_count','pachinko_count','slot_floor_counts','pachinko_floor_counts','owner_resolved_numbers','provider_floor_label_notes','extraction_sha256'];
const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const floor=n=>[6,8,10,...Array.from({length:4},(_,i)=>i+15),...Array.from({length:8},(_,i)=>i+20),...Array.from({length:9},(_,i)=>i+29)].includes(n)?'1F':n>=391&&n<=395||n>=399&&n<=525?'B1F':n>=526&&n<=695||n>=701&&n<=708||n>=711&&n<=714?'B2F':n>=715&&n<=808||n>=866&&n<=879?'B3F':null;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function validate(value,clock=Date.now()){
 const fail=()=>{throw Error('PWORLD_OWNER_PLACEMENT_UNVERIFIED');};
 if(!exact(value,fields)||value.schema!==schema||value.store_id!=='shinjuku_southeast'||value.provider!=='P_WORLD_OWNER_EXTRACT'||value.scope!=='46_OWNER_NUMBER_REFERENCE'||value.report_date!==null||value.current_on_site_verified!==false||value.number_count!==446||value.source_url!=='https://www.p-world.co.jp/hall/floor_maps/59fe32fbf86d'||!Array.isArray(value.models)||value.models.length!==122)fail();
 const e=value.evidence,today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(clock));
 if(!exact(e,evidenceFields)||e.verification_basis!=='OWNER_ATTESTED'||e.official_page_machine_verified!==false||e.owner_observed_on!=='2026-12-06'||!validDate(e.owner_observed_on)||e.owner_observed_on>today||e.store_page_updated_on!=='2026-12-05'||e.floor_map_updated_on!==null||e.store_page_url!=='https://www.p-world.co.jp/tokyo/vegas-shinjuku.htm'||e.lending!=='1000円/46枚'||e.all_slot_count!==517||e.excluded_low_lending_count!==71||e.pachinko_count!==329||!exact(e.slot_floor_counts,['1F','B1F','B2F','B3F'])||!Object.entries({'1F':24,'B1F':132,'B2F':182,'B3F':179}).every(([k,n])=>e.slot_floor_counts[k]===n)||!exact(e.pachinko_floor_counts,['1F','2F'])||e.pachinko_floor_counts['1F']!==104||e.pachinko_floor_counts['2F']!==225||!exact(e.owner_resolved_numbers,['405'])||e.owner_resolved_numbers['405']!=='TEXT_NUMBER_MISSING_OWNER_CONFIRMED_SEVEN_POSITIONS_AND_STORE_COUNT'||!exact(e.provider_floor_label_notes,['B1F'])||typeof e.provider_floor_label_notes.B1F!=='string'||e.provider_floor_label_notes.B1F.length>140||!/^[a-f0-9]{64}$/.test(e.extraction_sha256))fail();
 const time=Date.parse(value.checked_at_utc);if(!Number.isFinite(time)||time>clock+180000||time<Date.parse(e.owner_observed_on+'T00:00:00+09:00'))fail();
 const seats=new Set(),names=new Set(),ids=new Set(),counts={'1F':0,'B1F':0,'B2F':0,'B3F':0};
 for(const m of value.models){
  if(!exact(m,['public_name','machine_index','model_id','numbers'])||typeof m.public_name!=='string'||!m.public_name.length||m.public_name.length>240||names.has(m.public_name)||!Array.isArray(m.numbers)||!m.numbers.length)fail();names.add(m.public_name);
  if(m.machine_index===null?m.model_id!==null:!Number.isInteger(m.machine_index)||m.machine_index<1||(m.machine_index>153&&!globalThis.__SLOPRO_INSTALLATION_BINDINGS__?.isApprovedIdentity(m,value.store_id))||typeof m.model_id!=='string'||m.model_id.length>240||ids.has(m.machine_index))fail();
  if(m.machine_index!==null)ids.add(m.machine_index);
  for(const n of m.numbers){if(!exact(n,['number','floor_id'])||typeof n.number!=='string'||!/^\d+$/.test(n.number)||String(Number(n.number))!==n.number||seats.has(n.number)||!floor(Number(n.number))||floor(Number(n.number))!==n.floor_id)fail();seats.add(n.number);counts[n.floor_id]++;}
 }
 if(seats.size!==446||JSON.stringify(Object.values(counts))!==JSON.stringify([24,132,182,108]))fail();
 return value;
}
const inventory=feed=>({report_date:feed.report_date,checked_at_utc:feed.checked_at_utc,source_url:feed.source_url,...(feed.schema===schema?{verification_basis:feed.evidence.verification_basis,owner_observed_on:feed.evidence.owner_observed_on,store_page_updated_on:feed.evidence.store_page_updated_on,floor_map_updated_on:feed.evidence.floor_map_updated_on}: {})});
const label=meta=>meta?.verification_basis==='OWNER_ATTESTED'?meta.owner_observed_on+'確認（本人提供）／店舗ページ'+meta.store_page_updated_on+'更新・配置図更新日不明':meta.report_date+'掲載';
globalThis.__SLOPRO_VEGAS_PWORLD__=Object.freeze({schema,validate,inventory,label});
})();
