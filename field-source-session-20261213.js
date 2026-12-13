// Authenticated catalogue reuse is RAM-only and bound to the current owner session.
(()=>{'use strict';
 function create({clock=Date.now,ttl=45000}={}){
  let owner=null,generation=0,cached=null,checkedAt=0,pending=null;
  const verified=p=>p?.fox_auto?.schema==='SLOPRO_FOX_AUTO_PROJECTION_V1'&&p.fox_auto.status==='READBACK_VERIFIED'&&p.fox_auto.authenticated_owner_response_verified===true&&Array.isArray(p.machines);
  function clear(){owner=null;generation++;cached=null;checkedAt=0;pending=null;}
  function scope(id){if(typeof id!=='string'||!id)throw Error('FIELD_SESSION_REQUIRED');if(owner!==id){clear();owner=id;}}
  async function read(id,fetcher,{force=false}={}){scope(id);if(!force&&cached&&clock()>=checkedAt&&clock()-checkedAt<ttl)return cached;if(pending)return pending;const epoch=generation;
   const work=Promise.resolve().then(fetcher).then(value=>{if(epoch!==generation)throw Error('FIELD_SESSION_CHANGED');if(verified(value)){cached=value;checkedAt=clock();}return value;}).finally(()=>{if(epoch===generation)pending=null;});pending=work;return work;
  }
  function peek(id){return owner===id&&cached?{payload:cached,checkedAt,fresh:clock()>=checkedAt&&clock()-checkedAt<ttl}:null;}
  return Object.freeze({read,peek,clear,verified});
 }
 globalThis.__SLOPRO_FIELD_SESSION__=Object.freeze({...create(),create});
})();
