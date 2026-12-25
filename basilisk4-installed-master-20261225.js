// Owner requested installation registration. This local master carries no Source conditions.
(()=>{'use strict';
 const api=window.__SLOPRO_ALL_TARGETS__;if(!api?.accept)return;
 const identity={machine_index:156,model_id:'installation-approved:10568',machine_name:'Lバジリスク ～甲賀忍法帖～Ⅳ',aliases:['スマスロ　バジリスク〜甲賀忍法帖〜ＩＶ','スマスロ バジリスク～甲賀忍法帖～IV','バジリスクIV','バジリスク4']};
 const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[〜～]/g,'~').replace(/\s+/g,'').replace(/^スマスロ/,'l');
 const isLocal=m=>m?.machine_index===identity.machine_index&&m.model_id===identity.model_id&&m.installation_master_only===true&&!m.source_details;
 function extend(machines){
  // A server-provided exact product supersedes this installation-only placeholder.
  if(machines.some(m=>[identity.machine_name,...identity.aliases].some(n=>normalize(m.machine_name)===normalize(n))))return machines;
  if(machines.some(m=>m.machine_index===identity.machine_index||m.model_id===identity.model_id))return machines;
  return [...machines,{...identity,aliases:[...identity.aliases],status:'INSTALLATION_MASTER_ONLY',target_status:'TARGET_STATUS_UNKNOWN',go_ready:false,field_validated:false,research_only:true,profiles:{eq:[],non_eq:[]},installation_master_only:true,source_body_verified:false,source_links:{spreadsheet_url:'https://docs.google.com/spreadsheets/d/1gXJLIhPBAu49cXhyx7nej6BUbuby4ucVx2Ex3IOserA/edit'}}];
 }
 const policy=window.__SLOPRO_SOURCE_VISIBILITY__;if(policy?.active)window.__SLOPRO_SOURCE_VISIBILITY__=Object.freeze({...policy,strategyVisible:m=>isLocal(m)||policy.strategyVisible(m),mapVisible:m=>isLocal(m)||policy.mapVisible(m)});
 const accept=api.accept;api.accept=function(payload,...args){return extend(accept.call(this,payload,...args));};
 const label=api.statusLabel;api.statusLabel=m=>isLocal(m)?'設置登録済み・本文未取得':label(m);
 const index=api.index;api.index=function(machines,...args){const html=index.call(this,machines,...args);if(!machines.some(isLocal))return html;return html.replace(/(<button\b[^>]*data-field-machine="156"[^>]*>[\s\S]*?<span>)[\s\S]*?(<\/span>)/, '$1設置登録済み・本文未取得$2');};
 const render=api.render;api.render=function(model,...args){if(!isLocal(model))return render.call(this,model,...args);const html='<section class="field-ref-card"><h3>機種登録済み・狙い目本文は未取得</h3><p>期待値表の新シートを確認できます。本文の取込み・狙い目条件の検証はまだ完了していません。</p><p>階・台番号は未確認です。設置台数は店舗マップの最新機種表を参照してください。</p></section>';return window.__ATLUNE_OWNER_SHEET_LINKS__?.rewrite(html,model)??html;};
 const search=window.__SLOPRO_FOX_MODEL_SEARCH__;window.__SLOPRO_FOX_MODEL_SEARCH__=(button,query)=>button.dataset.fieldMachine==='156'&&button.dataset.sourceModelId===identity.model_id?[identity.machine_name,...identity.aliases].some(n=>normalize(n).includes(normalize(query))):search?search(button,query):normalize(button.textContent).includes(normalize(query));
 window.__ATLUNE_BASILISK4_MASTER__=Object.freeze({identity:Object.freeze(identity),isLocal,extend});
})();
