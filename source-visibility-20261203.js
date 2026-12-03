// Display-only policy. Full catalogues, installation evidence and manual judgement inputs are never changed.
(()=>{
 const keepKnownNoCeilingOnMaps=true; // Owner explicitly approved keeping known no-ceiling machines in map/manual use on 2026-12-03.
 const populated=v=>v!==null&&v!==undefined&&String(v).trim()!=='';
 function hasStrategySource(model){
  if(!['TARGET_COMPLETE','TARGET_PARTIAL'].includes(model?.target_status))return false;
  return model.source_details?.rows?.some(r=>Array.isArray(r.cells)&&r.cells.some(populated))===true
   ||[model.profiles?.eq,model.profiles?.non_eq].some(rows=>Array.isArray(rows)&&rows.length>0);
 }
 function createPolicy({keepKnownNoCeilingOnMaps}){
  if(typeof keepKnownNoCeilingOnMaps!=='boolean')throw Error('SOURCE_VISIBILITY_POLICY_UNAPPROVED');
  return Object.freeze({active:true,hasStrategySource,
   strategyVisible:hasStrategySource,
   mapVisible:model=>hasStrategySource(model)||(keepKnownNoCeilingOnMaps&&globalThis.__SLOPRO_ALL_TARGETS__?.isNoCeiling(model)===true),
   showUnmatchedModels:false,keepKnownNoCeilingOnMaps});
 }
 globalThis.__SLOPRO_SOURCE_VISIBILITY__=Object.freeze({createPolicy,hasStrategySource,active:false,
  ...(typeof keepKnownNoCeilingOnMaps==='boolean'?createPolicy({keepKnownNoCeilingOnMaps}):{})});
})();
