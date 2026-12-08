// Authenticated store metadata only; never caches strategy bodies or credentials.
(()=>{
 'use strict';
 const valid=p=>Array.isArray(p?.stores)&&p.stores.every(s=>typeof s?.store_name==='string'&&Array.isArray(s.installations));
 const retryable=e=>['network','timeout'].includes(e?.kind)||(e?.kind==='http'&&e.status>=500&&e.status<=599);
 function createLoader({clock=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms)),notify=()=>{
  if(typeof globalThis.window?.dispatchEvent==='function'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('slopro-store-map-refreshed'));
 }}={}){
  const states=new Map();
  async function load(request,storage,options={},memory=null){
   if(typeof options.scope!=='string'||!options.scope)return {payload:null,source:'unavailable',error:{kind:'auth'},cacheWriteFailed:false};
   const key='slopro-store-map-v2:'+options.scope;
   let state=states.get(key);if(!state){state={payload:null,savedAt:0,pending:null};states.set(key,state);}
   if(state.payload&&clock()-state.savedAt<30000)return {payload:state.payload,source:'fresh',error:null,cacheWriteFailed:state.writeFailed};
   let cached=null;try{const v=JSON.parse(storage?.getItem(key)||'null');if(v?.scope===options.scope&&valid(v.payload)&&Number.isFinite(v.savedAt)&&v.savedAt<=clock())cached=v.payload;}catch{}
   if(!state.pending)state.pending=(async()=>{
    let payload;
    for(let attempt=0;;attempt++){
     try{payload=await request();if(!valid(payload))throw Error('invalid store map response');break;}
     catch(e){if(!retryable(e)||attempt>=2)throw e;await sleep([800,1600][attempt]);}
    }
    state.payload=payload;state.savedAt=clock();state.writeFailed=false;
    try{storage?.setItem(key,JSON.stringify({scope:options.scope,payload,savedAt:state.savedAt}));}catch{state.writeFailed=true;}
    return {payload,source:'fresh',error:null,cacheWriteFailed:state.writeFailed};
   })().finally(()=>{state.pending=null;});
   if(cached){state.pending.then(notify,()=>{});return {payload:cached,source:'cache',error:null,cacheWriteFailed:false};}
   try{return await state.pending;}catch(error){return {payload:valid(memory)?memory:null,source:valid(memory)?'memory':'unavailable',error,cacheWriteFailed:false};}
  }
  return {load};
 }
 globalThis.__SLOPRO_STORE_MAP_LOADING__=Object.freeze({...createLoader(),createLoader});
})();
