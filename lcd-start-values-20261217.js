// Owner display policy. Source rows/provenance and evaluation inputs stay unchanged.
(()=>{'use strict';
const IDS=new Set([1,3,28]);
const NOTE='表はデータカウンター基準、表示は液晶換算（浅い帯は倍率を落とし深い帯で×1.25）';
function convert(value){if(value===null||value===undefined||value===''||typeof value==='boolean')return null;const n=Number(value);if(!Number.isFinite(n)||n<0)return null;const v=n<=100?n*1.12:n<=200?112+(n-100)*1.28:n<300?240+(n-200)*1.35:n*1.25;return Math.max(0,Math.ceil(v-1e-9));}
function zoneEnds(value){
 const out=[],raw=String(value);const pattern=/([0-9０-９]+(?:[GＧgｇ])?\s*[〜～~－-]\s*)([0-9０-９]+)(?:[GＧgｇ])?/g;let m;
 while((m=pattern.exec(raw)))out.push([m.index+m[1].length,m.index+m[1].length+m[2].length]);
 if(!out.length){const end=/([0-9０-９]+)\s*[GＧgｇ]?\s*(?:まで|終了|終わり)/.exec(raw);if(end)out.push([end.index,end.index+end[1].length]);}
 return out;
}
function text(value,axis=null,prefix='',ends=[]){
 const source=String(value);
 const pattern=ends.length?/[0-9０-９]+(?:[.,．][0-9０-９]+)?(?:[GＧgｇ])?\s*[〜～~－-]\s*[0-9０-９]+(?:[GＧgｇ])?|[0-9０-９]+\s*[GＧgｇ]/g:/[0-9０-９]+(?:[.,．][0-9０-９]+)?(?:\s*[〜～~]\s*[0-9０-９]+(?:[.,．][0-9０-９]+)?)?\s*[GＧgｇ]/g;
 return source.replace(pattern,(token,offset)=>{
  const before=prefix+source.slice(0,offset);if(/[+＋\-−]\s*$/.test(before))return token;
  const segment=before.split(/[｜|／/\n。、]/).at(-1);
  const explicit=[...segment.matchAll(/液晶(?:CZ間|G数|ゲーム数)?|AT間|CZ間|ボーナス間|実G|実ゲーム数/g)].at(-1)?.[0];
  const follow=/(?:終了後|当選後|AT後|CZ後|ボーナス後|当たり後)[はのに\s]*(?:約)?$/.test(segment);
  const chosen=follow?'REAL':explicit?(explicit==='CZ間'?'CZ':'REAL'):axis;
  if(chosen!=='CZ')return token;
  return token.normalize('NFKC').replace(/[0-9]+(?:[.,][0-9]+)?/g,(n,within)=>ends.some(([a,b])=>prefix.length+offset+within>=a&&prefix.length+offset+within<b)?n:String(convert(Number(n.replaceAll(',',''))))).replace(/[gｇＧ]/g,'G');
 });
}
function policy(model){
 const result=new Map();let axis=null,section=null,columns=new Map();
 for(const row of model.source_details?.rows??[]){
  if(row.section!==section){section=row.section;axis=null;columns.clear();}
  const populated=row.cells.map((v,c)=>({v:v==null?'':String(v),c})).filter(x=>x.v.trim());
  if(populated.length===1){const h=populated[0].v.normalize('NFKC').trim();
   if(/ヤメ時|やめ時|やめどき|備考|注意事項/.test(h)){axis=null;columns.clear();}
   else if(/AT間.*(?:狙い|天井)/.test(h)){axis='REAL';columns.clear();}
   else if(/CZ間.*(?:狙い|天井)|^(?:[▼◆\s]*)(?:天井狙い|狙い目|ボーダー調整)/.test(h)){axis='CZ';columns.clear();}
  }
  if(populated.some(x=>/貸.*交換/.test(x.v)))for(const {v,c}of populated){if(/当該CZ間|現在CZ間/.test(v))columns.set(c,'CZ');else if(/AT間/.test(v))columns.set(c,'REAL');}
  for(const {v,c}of populated){const zone=Number(model.machine_index)===1&&(/(?:[0-9０-９]+[GＧgｇ]?\s*[〜～~－-]\s*[0-9０-９]+[GＧgｇ]?\s*(?:の)?ゾーン)/.test(v)||populated.some(x=>/ゾーン狙い/.test(x.v))&&/^[0-9０-９]+\s*[GＧgｇ]?\s*(?:まで|終了|終わり)/.test(v));result.set(row.row+':'+c,{axis:columns.get(c)??axis,raw:v,zoneEnds:zone?zoneEnds(v):[]});}
 }
 return result;
}
function apply(root,model){
 if(!IDS.has(Number(model?.machine_index)))return root;
 const policies=policy(model);
 const nodes=root.querySelectorAll('[data-source-row][data-source-col],[data-quick-source-row][data-quick-source-col]');
 for(const node of nodes){
  if(node.closest('template')||node.querySelector('[data-source-row][data-source-col],[data-quick-source-row][data-quick-source-col]'))continue;
  const quick=node.hasAttribute('data-quick-source-row'),row=quick?node.dataset.quickSourceRow:node.dataset.sourceRow,col=quick?node.dataset.quickSourceCol:node.dataset.sourceCol;
  const p=policies.get(row+':'+col);if(!p)continue;
  let start=Number(node.dataset.quickStart??0);if(node.dataset.memoFullStart&&node.dataset.memoFullStart.endsWith(node.textContent))start+=node.dataset.memoFullStart.length-node.textContent.length;const prefix=quick&&start?p.raw.slice(0,start):'';
  const numbers=node.textContent.match(/[0-9０-９]+/g)??[];const endOnly=p.zoneEnds.length&&numbers.length===1&&p.zoneEnds.some(([a,b])=>p.raw.slice(a,b).normalize('NFKC')===numbers[0].normalize('NFKC'));if(p.zoneEnds.length)node.dataset.lcdZone='true';if(endOnly){node.dataset.lcdZoneEnd='true';continue;}
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let leaf;const leaves=[];while((leaf=walker.nextNode()))leaves.push(leaf);
  let before=prefix;for(const leaf of leaves){const old=leaf.textContent,updated=text(old,p.axis,before,p.zoneEnds);before+=old;if(old!==updated){leaf.textContent=updated;node.dataset.lcdConverted='true';}}
 }
 for(const node of root.querySelectorAll('*')){
  if(node.closest('template')||node.children.length||node.textContent.length>250)continue;
  if(/データカウンター/.test(node.textContent)&&/液晶|スイカ|20.?30|増や/.test(node.textContent)){node.textContent=NOTE;node.dataset.lcdNote='true';}
 }
 for(const node of nodes){const row=node.dataset.quickSourceRow??node.dataset.sourceRow,col=node.dataset.quickSourceCol??node.dataset.sourceCol;if(policies.get(row+':'+col)?.axis==='CZ'&&/[+＋−-]\s*[0-9０-９]+\s*[GＧ]/.test(node.textContent)&&!node.querySelector('[data-source-row],[data-quick-source-row]')){const label=document.createElement('small');label.className='lcd-relative-note';label.textContent='（表Gの相対補正）';node.append(label);}}
 const note=document.createElement('p');note.className='lcd-conversion-note';note.textContent=NOTE+(Number(model.machine_index)===1?'。ゾーン終わりは液晶規定値のまま':'')+'。補間後の端数は1G単位で切り上げ。AT間・実Gは換算しません。';
 const parent=root.querySelector('.at-reference-content')??root;parent.prepend(note);
 return root;
}
const api=globalThis.__SLOPRO_ALL_TARGETS__;
if(api?.render){const render=api.render;api.render=(model,...rest)=>{const html=render(model,...rest);if(!IDS.has(Number(model?.machine_index))||!model.source_details?.rows?.length)return html;const root=document.createElement('div');root.innerHTML=html.replaceAll('\r','&#13;');apply(root,model);return root.innerHTML.replaceAll('\r','&#13;');};}
const morning=globalThis.__SLOPRO_MORNING_FLOOR__;if(morning?.detail){const detail=morning.detail;morning.detail=model=>{const html=detail(model);return html&&IDS.has(Number(model?.machine_index))?'<p class="lcd-conversion-note">'+NOTE+(Number(model.machine_index)===1?'。ゾーン終わりは液晶規定値のまま':'')+'。補間後の端数は1G単位で切り上げ。</p>'+html:html;};}
globalThis.__SLOPRO_LCD_START__=Object.freeze({convert,text,zoneEnds,apply,policy,note:NOTE,display:(index,value)=>Number(index)===1?convert(value):value});
})();
