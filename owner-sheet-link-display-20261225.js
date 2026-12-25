// Display destinations only. Never mutate Source locators, bodies or save/readback status.
(()=>{'use strict';
 const data=window.__ATLUNE_OWNER_SHEET_LINK_DATA__,api=window.__SLOPRO_ALL_TARGETS__;
 if(!data||data.schema!=='ATLUNE_OWNER_SHEET_LINKS_V1'||!Array.isArray(data.entries)||data.entries.length!==238||!api?.render)return;
 const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/^(スマスロ|パチスロ|l|s)(?=[^a-z])/,'').replace(/[\s～~・･()（）「」【】_-]/g,'');
 const exact=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s～~・･()（）「」【】_-]/g,'');
 const maps={model:new Map(),sheet:new Map(),page:new Map(),name:new Map(),exactName:new Map()};
 const add=(map,key,row)=>{if(!key)return;const old=map.get(key);map.set(key,old&&old!==row?null:old===null?null:row);};
 const sheetId=s=>{try{const u=new URL(s);return u.protocol==='https:'&&u.hostname==='docs.google.com'&&!u.username&&!u.password&&!u.port?/^\/spreadsheets\/d\/([A-Za-z0-9_-]+)\/(?:edit|view)$/.exec(u.pathname)?.[1]:null;}catch{return null;}};
 const pageId=s=>{try{const u=new URL(s);return u.protocol==='https:'&&u.hostname==='suropurokitsune.com'&&!u.username&&!u.password&&!u.port?/^\/20\d{2}\/\d{2}\/\d{2}\/kitaichi-(\d+)\/$/.exec(u.pathname)?.[1]:null;}catch{return null;}};
 try{for(const row of data.entries){if(sheetId(row.sheet_url)!==row.sheet_id||pageId(row.protected_page_url)!==row.kitaichi)throw Error('invalid owner link');for(const id of row.model_ids)add(maps.model,id,row);for(const id of [row.sheet_id,...row.legacy_sheet_ids])add(maps.sheet,id,row);add(maps.page,row.kitaichi,row);for(const name of [row.name,...row.aliases]){add(maps.exactName,exact(name),row);add(maps.name,normalize(name),row);}}}catch{return;}
 function resolve(model){
  const site=model?.source_details?.site_migration??{},loc=model?.source_details?.locator??{},links=model?.source_links??{};
  const identity=maps.model.get(model?.model_id);
  const pages=[model?.protected_page_url,site.protected_page_url,loc.protected_page_url,links.protected_page_url].map(pageId).filter(Boolean).map(id=>maps.page.get(id)).filter(Boolean);
  if(pages.length&&new Set(pages).size!==1)return null;
  if(identity){if(pages.length&&pages[0]!==identity)return null;return identity;}
  if(pages.length)return pages[0];
  const exactNames=[model?.machine_name,model?.machine_label,model?.name].map(exact).filter(Boolean).map(n=>maps.exactName.get(n)).filter(Boolean);
  if(exactNames.length)return new Set(exactNames).size===1?exactNames[0]:null;
  const names=[model?.machine_name,model?.machine_label,model?.name].map(normalize).filter(Boolean).map(n=>maps.name.get(n)).filter(Boolean);
  if(names.length){if(new Set(names).size!==1)return null;return names[0];}
  const ids=[links.spreadsheet_url,loc.source_url].map(sheetId).concat(loc.spreadsheet_id??[]).filter(Boolean);
  const rows=ids.map(id=>maps.sheet.get(id)).filter(Boolean);return rows.length&&new Set(rows).size===1?rows[0]:null;
 }
 function rewrite(html,model){
  if(typeof html!=='string'||!html)return html;const row=resolve(model);if(!row)return html;
  // Only matching explicit Sheet anchors change. All saved Source facts stay intact.
  let changed=false;const result=html.replace(/<a\b[^>]*\bhref\s*=\s*(["'])([^"']+)\1[^>]*>[\s\S]*?<\/a>/gi,(anchor,quote,href)=>{
   if(!sheetId(href.replace(/&amp;/g,'&')))return anchor;
   changed=true;let tag=anchor.slice(0,anchor.indexOf('>')+1).replace(/\bhref\s*=\s*(["'])([^"']+)\1/i,'href="'+row.sheet_url+'"').replace(/\s(?:title|data-owner-sheet-link)\s*=\s*(["'])[^"']*\1/gi,'');
   tag=tag.replace(/>$/,' data-owner-sheet-link="'+row.kitaichi+'" title="本人確認の新Sheet URL。リンクの更新は本文の再取得・保存完了とは別です。">');
   return tag+'スプシ（新シート）</a>';
  });
  return changed?result:result+'<nav class="source-reference-links" aria-label="本人確認済みの新Sheetリンク"><a href="'+row.sheet_url+'" target="_blank" rel="noopener noreferrer" data-owner-sheet-link="'+row.kitaichi+'" title="本人確認の新Sheet URL。本文の再取得・保存完了とは別です。">スプシ（新シート）</a></nav>';
 }
 const original=api.render;api.render=function(model,...args){return rewrite(original.call(this,model,...args),model);};
 window.__ATLUNE_OWNER_SHEET_LINKS__={resolve,rewrite,entries:data.entries,updated:data.updated};
})();
