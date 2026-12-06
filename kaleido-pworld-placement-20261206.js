// Owner-approved P-WORLD model/floor observations. No seat coordinates or numbered positions are inferred.
(()=>{'use strict';
const fail=()=>{throw Error('KALEIDO_PWORLD_PLACEMENT_UNVERIFIED')};
const firstFloor=new Map([[107,1],[131,2],[128,2],[119,2],[121,2],[122,1],[120,2],[113,3],[111,2],[112,2]]);
function validate(data=globalThis.__SLOPRO_KALEIDO_PWORLD_DATA__){
 if(data?.schema!=='SLOPRO_KALEIDO_PWORLD_OWNER_PLACEMENT_V1'||data.store_id!=='kaleido_shinjuku'||data.verification_basis!=='OWNER_ATTESTED'||data.official_page_machine_verified!==false||data.number_floor_verified!==false||data.owner_observed_on!=='2026-12-06'||data.store_page_updated_on!=='2026-12-04'||data.floor_map_updated_on!==null||data.source_url!=='https://www.p-world.co.jp/tokyo/kaleido.htm'||data.adopted_count!==242||data.basic_information_count!==240||data.pachinko_count!==226||data.floor_counts?.['1F']!==19||data.floor_counts?.['2F']!==223||!Array.isArray(data.models)||data.models.length!==76)fail();
 const ids=new Set(),rows=new Set(),counts={'1F':0,'2F':0};
 for(const m of data.models){
  if(!Number.isInteger(m.machine_index)||m.machine_index<1||ids.has(m.machine_index)||typeof m.model_id!=='string'||!m.model_id||typeof m.provider_name!=='string'||!m.provider_name||!Number.isInteger(m.installed_count)||m.installed_count<1||m.installed_count>12||!['1F','2F'].includes(m.floor_id)||!Array.isArray(m.table_rows)||!m.table_rows.length||Object.keys(m).sort().join(',')!=='floor_id,installed_count,machine_index,model_id,provider_name,public_key,table_rows')fail();
  if(m.machine_index>153&&!globalThis.__SLOPRO_INSTALLATION_BINDINGS__?.isApprovedIdentity({...m,public_name:m.public_key},data.store_id))fail();
  if(firstFloor.has(m.machine_index)?m.floor_id!=='1F'||m.installed_count!==firstFloor.get(m.machine_index):m.floor_id!=='2F')fail();
  ids.add(m.machine_index);counts[m.floor_id]+=m.installed_count;
  for(const row of m.table_rows){if(!Number.isInteger(row)||row<1||row>77||rows.has(row))fail();rows.add(row);}
 }
 if(rows.size!==77||counts['1F']!==19||counts['2F']!==223||[6,31,37].some(id=>data.models.find(m=>m.machine_index===id)?.floor_id!=='2F'))fail();
 return data;
}
function apply(payload,machines){
 const data=validate(),out=structuredClone(payload),store=out.stores.find(s=>s.store_id===data.store_id);if(!store)return payload;
 if(store.floors.some(f=>f.seats?.length))fail();
 const byId=new Map(machines.map(m=>[m.machine_index,m]));
 const matched=data.models.filter(m=>byId.get(m.machine_index)?.model_id===m.model_id);
 const oldTotal=store.total_46;store.total_46=242;
 if(Number.isInteger(out.total_46))out.total_46+=242-oldTotal;
 if(Number.isInteger(out.field_required))out.field_required+=242-oldTotal;
 store.installed_models=matched.map(m=>({...byId.get(m.machine_index),source_name:m.provider_name,installed_count:m.installed_count}));
 store.runtime_number_inventory={report_date:null,source_url:data.source_url,verification_basis:'OWNER_ATTESTED',owner_observed_on:data.owner_observed_on,store_page_updated_on:data.store_page_updated_on,floor_map_updated_on:null,number_floor_verified:false,floor_assignment_verified:true,count_basis:'P_WORLD_MACHINE_TABLE',adopted_count:242,basic_information_count:240};
 store.source_ref=data.source_url;
 for(const floor of store.floors){
  if(!['1F','2F'].includes(floor.floor_id))fail();
  const rows=data.models.filter(m=>m.floor_id===floor.floor_id),bound=rows.filter(m=>matched.includes(m));
  floor.runtime_floor_model_authority=true;floor.runtime_number_inventory=store.runtime_number_inventory;
  floor.runtime_model_counts=rows.map(m=>({machine_index:m.machine_index,model_id:m.model_id,installed_count:m.installed_count,provider_name:m.provider_name}));
  floor.verified_models=bound.map(m=>({machine_index:m.machine_index,model_id:m.model_id,source_label:m.provider_name}));
  floor.runtime_unregistered_models=rows.filter(m=>!matched.includes(m)).map(m=>({public_name:m.provider_name,numbers:[],installed_count:m.installed_count}));
  floor.machine_count=data.floor_counts[floor.floor_id];floor.source_ref=data.source_url;
  floor.floor_identity_evidence={assignment_method:'OWNER_P_WORLD_FLOOR_MAP_MODEL_COUNTS',source_ref:data.source_url,owner_observed_on:data.owner_observed_on,current_on_site_verified:false,number_floor_verified:false};
  delete floor.runtime_numbers;delete floor.user_floor_classification;
 }
 return out;
}
function hasApplied(payload){
 const s=payload?.stores?.find(s=>s.store_id==='kaleido_shinjuku');
 return payload?.total_46===1706&&payload.field_required===688&&payload.exact_numbered===1018&&s?.total_46===242&&s.runtime_number_inventory?.floor_assignment_verified===true&&s.floors.length===2&&s.floors.every(f=>f.machine_count===({'1F':19,'2F':223}[f.floor_id])&&!f.runtime_numbers&&!f.seats.length)&&payload.stores.reduce((n,s)=>n+s.total_46,0)===1706;
}
globalThis.__SLOPRO_KALEIDO_PWORLD__=Object.freeze({validate,apply,hasApplied});
})();
