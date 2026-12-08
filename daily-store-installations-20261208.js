// Current public 46-medal totals, joined to authenticated identities. No Source writes.
(()=>{
 'use strict';
 const schema='SLOPRO_STORE_INSTALLATIONS_CURRENT_V1',unknown='階未確認';
 const urls={shinjuku_kabukicho:'espace-kabuki',seibu_shinjuku:'espace-shinjuku',shinjuku_southeast:'vegas-shinjuku',kaleido_shinjuku:'kaleido'};
 let feed=null,pending=null;
 const normalize=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[‐‑–—−]/g,'-').replace(/[’‘]/g,"'").replace(/\s/g,'').replace(/^スマスロ/,'l').replace(/^lパチスロ/,'l');
 function validate(value,clock=Date.now()){
  if(value?.schema!==schema||value.scope!=='46_ONLY'||!Array.isArray(value.stores)||!value.stores.length||value.stores.length>4)throw Error('DAILY_INSTALLATIONS_SCHEMA_UNVERIFIED');
  const seen=new Set(),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(clock));
  for(const s of value.stores){
   if(!urls[s.store_id]||seen.has(s.store_id)||s.source_url!=='https://www.p-world.co.jp/tokyo/'+urls[s.store_id]+'.htm'||s.scope!=='1000YEN_46MEDALS'||s.current_on_site_verified!==false||s.floor_assignment_verified!==false||s.number_assignment_verified!==false)throw Error('DAILY_INSTALLATIONS_SCOPE_UNVERIFIED');
   seen.add(s.store_id);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(s.provider_published_on)||!Number.isFinite(Date.parse(s.provider_published_on))||s.provider_published_on>today||!Number.isFinite(Date.parse(s.checked_at_utc))||Date.parse(s.checked_at_utc)>clock+180000||!/^[a-f0-9]{64}$/.test(s.table_signature_sha256))throw Error('DAILY_INSTALLATIONS_DATE_UNVERIFIED');
   if(!Array.isArray(s.models)||!s.models.length||s.models.length>600||s.model_row_count!==s.models.length||!Number.isInteger(s.installed_total)||s.installed_total<1||s.installed_total>2500)throw Error('DAILY_INSTALLATIONS_TOTAL_UNVERIFIED');
   let total=0;for(const m of s.models){if(!/^\d+$/.test(m.provider_machine_id)||typeof m.provider_name!=='string'||!m.provider_name.length||m.provider_name.length>160||m.provider_name.includes('\ufffd')||!Number.isInteger(m.installed_count)||m.installed_count<0||m.installed_count>2000)throw Error('DAILY_INSTALLATIONS_MODEL_UNVERIFIED');total+=m.installed_count;}
   if(total!==s.installed_total)throw Error('DAILY_INSTALLATIONS_TOTAL_UNVERIFIED');
  }
  return value;
 }
 async function load(){
  if(pending)return pending;
  pending=(async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),5000);try{const r=await fetch('./store-installations-current.json',{cache:'no-store',signal:c.signal});if(r.ok)feed=validate(await r.json());}catch{}finally{clearTimeout(timer);pending=null;}})();return pending;
 }
 function apply(payload,machines,value=feed){
  if(!value)return payload;try{validate(value);}catch{return payload;}
  const out=structuredClone(payload),catalog=new Map(machines.map(m=>[m.machine_index,m]));
  for(const s of out.stores){
   const current=value.stores.find(v=>v.store_id===s.store_id);if(!current)continue;
   const names=new Map(),add=(name,m)=>{if(!name)return;const key=normalize(name),items=names.get(key)??new Map();items.set(m.machine_index,m);names.set(key,items);};
   for(const m of machines)add(m.machine_name,m);
   for(const b of globalThis.__SLOPRO_INSTALLATION_BINDINGS__?.approved??[]){const m=catalog.get(b.machine_index);if(m?.model_id===b.model_id)for(const n of [b.canonical_name,...b.public_names])add(n,m);}
   for(const m of s.installed_models){const actual=catalog.get(m.machine_index);if(actual?.model_id===m.model_id){add(m.machine_name,actual);add(m.source_name,actual);}}
   const bound=new Map(),unmatched=[];
   for(const row of current.models){if(!row.installed_count)continue;const candidates=names.get(normalize(row.provider_name));const m=candidates?.size===1?[...candidates.values()][0]:null;
    if(!m){unmatched.push({public_name:row.provider_name,installed_count:row.installed_count,numbers:[]});continue;}
    const prior=bound.get(m.machine_index);bound.set(m.machine_index,{machine_index:m.machine_index,model_id:m.model_id,machine_name:m.machine_name,source_name:row.provider_name,installed_count:(prior?.installed_count??0)+row.installed_count});
   }
   const uncertain=new Set(),counts=new Map();
   for(const [id,m]of bound){const floors=s.floors.filter(f=>(f.verified_models??[]).some(v=>v.machine_index===id)||(f.runtime_numbers??f.seats??[]).some(v=>v.machine_index===id));let total=0;
    for(const f of floors){const n=f.runtime_model_counts?.find(v=>v.machine_index===id)?.installed_count??(f.runtime_numbers??f.seats??[]).filter(v=>v.machine_index===id).length;counts.set(f.floor_id+'|'+id,n);total+=n;}
    if(!floors.length||total!==m.installed_count)uncertain.add(id);
   }
   for(const f of s.floors){const keep=id=>bound.has(id)&&!uncertain.has(id);f.seats=(f.seats??[]).filter(v=>keep(v.machine_index));if(f.runtime_numbers)f.runtime_numbers=f.runtime_numbers.filter(v=>keep(v.machine_index));
    f.verified_models=(f.verified_models??[]).filter(v=>keep(v.machine_index));f.runtime_floor_model_authority=true;
    const ids=new Set([...f.verified_models,...(f.runtime_numbers??f.seats)].map(v=>v.machine_index));
    f.runtime_model_counts=[...ids].map(id=>({...bound.get(id),installed_count:counts.get(f.floor_id+'|'+id)??0}));f.runtime_unregistered_models=[];
    f.machine_count=f.runtime_model_counts.reduce((n,v)=>n+v.installed_count,0);delete f.user_floor_classification;
   }
   s.floors=s.floors.filter(f=>f.floor_id!==unknown);
   if(uncertain.size||unmatched.length){const rows=[...uncertain].map(id=>bound.get(id));s.floors.push({floor_id:unknown,asset:null,lending_profile:'46',seats:[],runtime_numbers:[],runtime_floor_model_authority:true,verified_models:rows.map(m=>({machine_index:m.machine_index,model_id:m.model_id})),runtime_model_counts:rows,runtime_unregistered_models:unmatched,machine_count:rows.reduce((n,m)=>n+m.installed_count,0)+unmatched.reduce((n,m)=>n+m.installed_count,0),note:'店舗全体の最新台数。階・台番号は再照合待ちです。'});}
   s.installed_models=[...bound.values()];s.total_46=current.installed_total;s.daily_installation={provider_published_on:current.provider_published_on,checked_at_utc:current.checked_at_utc,source_url:current.source_url,signature:current.table_signature_sha256};
   for(const f of s.floors){f.daily_installation=s.daily_installation;}
  }
  out.total_46=out.stores.reduce((n,s)=>n+s.total_46,0);return out;
 }
 const label=s=>s?.daily_installation?s.daily_installation.provider_published_on+'更新／'+new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(s.daily_installation.checked_at_utc))+'自動確認（46枚台数表）':null;
 const explanation=s=>s?.daily_installation?'台数・撤去・新台はP-WORLDの46枚機種表から日次反映。階・台番号は保存済みの照合記録です。台数変更・新規機種は「階未確認」に表示し、古い台番号を表示しません。':'';
 globalThis.__SLOPRO_DAILY_INSTALLATIONS__=Object.freeze({load,validate,apply,label,explanation});
})();
