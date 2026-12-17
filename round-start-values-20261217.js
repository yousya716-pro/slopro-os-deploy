// Presentation only; original calculation values, Source rows and controls remain literal.
(()=>{'use strict';
const NOTE='表示は5刻みに丸め';
function number(value){if(typeof value!=='number'||!Number.isFinite(value))return value;return Math.round(value/5)*5||0;}
function line(value){return String(value??'').replace(/[0-9]+(?:\.[0-9]+)?/g,n=>String(number(Number(n))));}
function start(value,protectZone=false){const source=String(value),ends=protectZone?(globalThis.__SLOPRO_LCD_START__?.zoneEnds(source)??[]):[];
 const pattern=protectZone?/[0-9０-９]+(?:[GＧgｇ])?\s*[〜～~－-]\s*[0-9０-９]+(?:[GＧgｇ])?|[0-9０-９]+\s*(?:液晶)?[GＧgｇ]/g:/[0-9０-９]+(?:[.,．][0-9０-９]+)?(?:\s*[〜～~]\s*[0-9０-９]+(?:[.,．][0-9０-９]+)?)?\s*(?:液晶)?[GＧgｇ]/g;
 return source.replace(pattern,(token,offset)=>{if(/[+＋−-]\s*$/.test(source.slice(0,offset)))return token;return token.normalize('NFKC').replace(/[0-9]+(?:[.,][0-9]+)?/g,(n,i)=>ends.some(([a,b])=>offset+i>=a&&offset+i<b)?n:String(number(Number(n.replaceAll(',','')))));});}

function apply(root,model){
 const rows=new Map((model?.source_details?.rows??[]).map(r=>[String(r.row),r]));
 const selector='td.active-value,.fox-start-value,[data-quick-result],[data-memo-result],.source-numeric-value,.source-condition-values>span,[data-lcd-zone],[data-lcd-converted],p[data-source-row][data-source-col]';
 for(const node of root.querySelectorAll(selector)){
  if(node.matches('p[data-source-row][data-source-col]')&&!node.hasAttribute('data-lcd-converted')&&!/^[0-9０-９]+(?:[.,．][0-9０-９]+)?\s*(?:[〜～~]\s*[0-9０-９]+)?\s*[GＧgｇ]/.test(node.textContent))continue;
  if(node.closest('template')||node.parentElement?.closest(selector))continue;
  const ref=node.matches('[data-source-row],[data-quick-source-row]')?node:node.querySelector('[data-source-row],[data-quick-source-row]');if(rows.get(ref?.dataset.sourceRow??ref?.dataset.quickSourceRow)?.section==='stop')continue;
  const block=node.closest('.fr-section,.fox-quick-section,.source-postplay-group');if(/^(?:ヤメ時|やめ時|やめどき)/.test(block?.querySelector('h3,h4')?.textContent??''))continue;
  if(node.matches('.source-condition-values>span')&&!node.hasAttribute('data-lcd-zone')&&!/当該CZ間/.test(node.textContent))continue;
  const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let leaf;const leaves=[];while((leaf=walk.nextNode()))leaves.push(leaf);
  for(const text of leaves){if(text.parentElement?.closest('[data-lcd-zone-end]'))continue;const old=text.textContent,next=start(old,!!text.parentElement?.closest('[data-lcd-zone]'));if(next!==old){text.textContent=next;node.dataset.roundedFive='true';}}
 }
 for(const note of root.querySelectorAll('.lcd-conversion-note'))note.textContent=note.textContent.replace('補間後の端数は1G単位で切り上げ。','');
 if(!root.querySelector('.rounded-five-note')){const p=document.createElement('p');p.className='rounded-five-note';p.textContent=NOTE;(root.querySelector('.at-reference-content')??root).append(p);}
 return root;
}
function html(value,model){if(typeof value!=='string')return value;const root=document.createElement('div');root.innerHTML=value.replaceAll('\r','&#13;');apply(root,model);return root.innerHTML.replaceAll('\r','&#13;');}
const api=globalThis.__SLOPRO_ALL_TARGETS__;if(api?.render){const render=api.render;api.render=(...args)=>html(render(...args),args[0]);}
const morning=globalThis.__SLOPRO_MORNING_FLOOR__;if(morning?.detail){const detail=morning.detail;morning.detail=(...args)=>{const value=detail(...args);return value?html(value,args[0]):value;};}
globalThis.__SLOPRO_ROUND_FIVE__=Object.freeze({number,line,start,apply,html,note:NOTE});
})();
