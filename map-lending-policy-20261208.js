// Display projection only. Owner identified the single Seibu L転天 as 6.25 yen.
// Resolve that report to its unique existing snapshot entry, not to another model.
(()=>{
 'use strict';
 let health=null,pending=null;
 async function loadHealth(){
  if(pending)return pending;
  pending=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2000);
   try{const response=await fetch('./store-installation-health-current.json',{cache:'no-store',signal:controller.signal});if(!response.ok)return;
    const value=await response.json();if(value?.schema==='SLOPRO_INSTALLATION_PROVIDER_HEALTH_V1'&&Array.isArray(value.stores))health=value;
   }catch{}finally{clearTimeout(timer);}
  })();return pending;
 }
 function eligible(row,floor){
  const rate=row?.lending_profile??row?.lending_rate??floor?.lending_profile;
  if(row?.lending_yen_per_medal!==undefined)return Math.abs(row.lending_yen_per_medal-1000/46)<0.0001;
  return ['46','1000円/46枚'].includes(String(rate??'').normalize('NFKC').replace(/\s/g,''));
 }
 function apply(payload){
  const out=structuredClone(payload);
  for(const store of out.stores){
   const observed=health?.stores.find(r=>r.store_id===store.store_id);
   if(observed)store.installation_provider_health={status:observed.status,http_status:observed.http_status};
   let storeRemoved=0;const removedByModel=new Map();
   for(const floor of store.floors){
    const rows=floor.runtime_numbers??floor.seats??[],removed=rows.filter(row=>{
     const ownerLowRate=!store.daily_installation&&store.store_id==='seibu_shinjuku'&&floor.floor_id==='4F'&&row.machine_number==='4075'&&row.machine_index===104291438;
     return ownerLowRate||!eligible(row,floor);
    });
    if(!removed.length)continue;
    const numbers=new Set(removed.map(r=>r.machine_number)),perModel=new Map();
    for(const row of removed){perModel.set(row.machine_index,(perModel.get(row.machine_index)??0)+1);removedByModel.set(row.machine_index,(removedByModel.get(row.machine_index)??0)+1);}
    floor.seats=(floor.seats??[]).filter(r=>!numbers.has(r.machine_number));
    if(floor.runtime_numbers)floor.runtime_numbers=floor.runtime_numbers.filter(r=>!numbers.has(r.machine_number));
    const remaining=floor.runtime_numbers??floor.seats;
    floor.verified_models=(floor.verified_models??[]).filter(m=>!perModel.has(m.machine_index)||remaining.some(r=>r.machine_index===m.machine_index));
    if(floor.runtime_model_counts)floor.runtime_model_counts=floor.runtime_model_counts.map(m=>({...m,installed_count:Math.max(0,m.installed_count-(perModel.get(m.machine_index)??0))})).filter(m=>m.installed_count>0);
    if(Number.isInteger(floor.machine_count))floor.machine_count-=removed.length;
    floor.rate_excluded_count=removed.length;storeRemoved+=removed.length;
   }
   if(storeRemoved){
    store.installed_models=store.installed_models.map(m=>Number.isInteger(m.installed_count)?{...m,installed_count:Math.max(0,m.installed_count-(removedByModel.get(m.machine_index)??0))}:m).filter(m=>m.installed_count!==0);
    store.rate_excluded_count=storeRemoved;if(Number.isInteger(store.total_46))store.total_46-=storeRemoved;
    if(Number.isInteger(out.total_46))out.total_46-=storeRemoved;
   }
  }
  return out;
 }
 const explanation=(store,floor)=>'表示区分：1000円／46枚のみ。6.25円貸し等は対象外'+((floor?.rate_excluded_count??store?.rate_excluded_count)?'（確認済み'+(floor?.rate_excluded_count??store.rate_excluded_count)+'台を非表示）':'')+'。'+(store?.daily_installation?'':store?.installation_provider_health?store.installation_provider_health.http_status===403?' 設置の自動取得は提供元403のため保留。前回の確認済み配置を表示しています。':store.installation_provider_health.status==='REACHABLE_PARSER_VALIDATION_REQUIRED'?' 提供元への到達確認済み。最新の設置表・階・区分は検証待ちです。':' 設置の自動取得は未確認のため前回配置を保持しています。':'');
 globalThis.__SLOPRO_MAP_RATE_POLICY__=Object.freeze({apply,eligible,explanation,loadHealth});
})();
