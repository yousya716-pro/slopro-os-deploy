// Read-only, owner-session RAM prefetch. No persistent Source cache.
(()=>{'use strict';
 const schema='ATLUNE_PRIORITY_MAP_V1';
 const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
 const verified=m=>Array.isArray(m?.source_details?.rows)&&m.source_details.rows.length>0&&['SOURCE_READBACK_VERIFIED','STRATEGY_EXCERPT_READBACK_VERIFIED','PARTIAL_SOURCE_READBACK_VERIFIED'].includes(m.source_details.daily_update?.status)&&Number.isFinite(Date.parse(m.source_details.daily_update.last_successfully_read_at));
 function create({payload,read,validate=x=>x,isActive=()=>true,onUpdate=()=>{},onError=()=>{},clock=Date.now,ttl=45000}){
  let stopped=false,background=false,backgroundRunning=false,active=0,revision=0;
  const template=structuredClone(payload),models=new Map(payload.machines.map(m=>[m.machine_index,structuredClone(m)])),pending=new Map(),loadedAt=new Map(),errors=new Map(),queue=[];
  const live=()=>!stopped&&isActive();
  function stop(){stopped=true;queue.splice(0).forEach(j=>j.reject(Error('MAP_SCOPE_CHANGED')));models.clear();loadedAt.clear();errors.clear();template.legacy_rules={1:[]};}
  function snapshot(){if(!live())throw Error('MAP_SCOPE_CHANGED');const list=[...models.values()];const counts=Object.fromEntries(['TARGET_COMPLETE','TARGET_PARTIAL','TARGET_LIVE_REQUIRED','TARGET_ACCESS_BLOCKED','TARGET_STATUS_UNKNOWN'].map(s=>[s,list.filter(m=>m.target_status===s).length]));return {...template,machines:list,source_counts:counts,fox_auto:revision?{...template.fox_auto,status:'READBACK_VERIFIED',catalog_count:list.length,complete_source_projection:false,projection_scope:'VALIDATED_REQUESTED_SOURCES_ONLY'}:template.fox_auto,map_loading:{schema,phase:revision?'sources':'catalog',metadata_only:!revision,requested_machine_indices:[],pending_machine_indices:list.filter(m=>m.source_load_state==='PENDING').map(m=>m.machine_index),failed_machine_indices:[...errors.keys()]}};}
  function needs(ids,{retry=false,force=false}={}){return ids.filter(id=>models.has(id)&&!pending.has(id)&&(force||models.get(id).source_load_state==='PENDING'||retry&&errors.has(id)));}
  function drain(){if(!live()){stop();return;}queue.sort((a,b)=>Number(b.priority)-Number(a.priority));while(active<2&&queue.length){const j=queue.shift();if(!j.priority&&active>0){queue.unshift(j);break;}active++;(async()=>{try{
    const value=validate(await read(j.ids));if(!live())throw Error('MAP_SCOPE_CHANGED');
    if(value.map_loading?.schema!==schema||value.map_loading.phase!=='sources'||!same(value.map_loading.requested_machine_indices??[],j.ids)||value.fox_auto?.status!=='READBACK_VERIFIED'||value.fox_auto.authenticated_owner_response_verified!==true)throw Error('MAP_SOURCE_SCOPE_UNVERIFIED');
    const updates=[];
    for(const id of j.ids){const old=models.get(id),next=value.machines.find(m=>m.machine_index===id);if(!old||!next||next.model_id!==old.model_id||!['LOADED','ERROR'].includes(next.source_load_state))throw Error('MAP_SOURCE_IDENTITY_UNVERIFIED');if(verified(old)&&(!verified(next)||Date.parse(next.source_details.daily_update.last_successfully_read_at)<Date.parse(old.source_details.daily_update.last_successfully_read_at)))throw Error('MAP_SOURCE_REGRESSION');updates.push([id,next]);}
    template.fox_auto=value.fox_auto;for(const [id,next]of updates){models.set(id,structuredClone(next));loadedAt.set(id,clock());if(next.source_load_state==='ERROR')errors.set(id,true);else errors.delete(id);}if(j.ids.includes(1))template.legacy_rules=value.legacy_rules;
    revision++;onUpdate(snapshot(),j.ids);j.resolve();
   }catch(error){if(live()){for(const id of j.ids){errors.set(id,true);const old=models.get(id);if(old&&!verified(old))models.set(id,{...old,source_load_state:'ERROR'});}onError(j.ids);onUpdate(snapshot(),j.ids);}j.reject(error);
   }finally{active--;for(const id of j.ids)pending.delete(id);drain();if(background)void pump();}})();}}
  async function ensure(ids,{priority=true,retry=false,force=false}={}){
   if(!live())throw Error('MAP_SCOPE_CHANGED');ids=[...new Set(ids)];const wait=[...new Set(ids.map(id=>pending.get(id)).filter(Boolean))],fresh=needs(ids,{retry,force});
   const size=priority?128:16;
   for(let i=0;i<fresh.length;i+=size){const group=fresh.slice(i,i+size);let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});for(const id of group)pending.set(id,promise);queue.push({ids:group,priority,resolve,reject});wait.push(promise);}
   drain();await Promise.all(wait);return snapshot();
  }
  async function pump(){if(backgroundRunning||!background||!live())return;backgroundRunning=true;try{while(background&&live()){const ids=needs([...models.keys()]).slice(0,16);if(!ids.length)break;try{await ensure(ids,{priority:false});}catch{if(!live())break;}}}finally{backgroundRunning=false;}}
  function startBackground(){background=true;void pump();}
  async function detail(id){const value=await ensure([id],{priority:true,retry:true,force:loadedAt.has(id)&&(clock()-loadedAt.get(id)>=ttl||clock()<loadedAt.get(id))});if(errors.has(id))throw Error('MAP_SOURCE_READ_UNVERIFIED');return value;}
  return Object.freeze({ensure,detail,snapshot,needs,startBackground,stop});
 }
 globalThis.__ATLUNE_PRIORITY_FLOORS__=Object.freeze({create});
})();
