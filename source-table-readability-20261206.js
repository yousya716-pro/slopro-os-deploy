// Display-only: preserve Source cells and provenance while giving multi-column conditions readable width.
(()=>{'use strict';
 const api=globalThis.__SLOPRO_ALL_TARGETS__;if(!api?.render)return;
 const render=api.render;
 api.render=(...args)=>{
  const root=document.createElement('div');root.innerHTML=render(...args).replaceAll('\r','&#13;');
  let first=null;
  for(const table of root.querySelectorAll('table.conditions,table.fox-quick-table')){
   if(table.closest('template'))continue;
   const columns=Math.max(0,...Array.from(table.rows,row=>Array.from(row.cells).reduce((n,cell)=>n+cell.colSpan,0)));
   if(columns<3)continue;
   table.classList.add('source-table-readable');table.dataset.readableColumns=String(Math.min(columns,6));
   let scroll=table.parentElement;
   if(!scroll.classList.contains('source-table-readable-scroll')){
    scroll=document.createElement('div');scroll.className='source-table-readable-scroll';scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','条件列を含む狙い目表・横スクロール');table.before(scroll);scroll.append(table);
   }
   first??=scroll;
  }
  if(first){const hint=document.createElement('p');hint.className='source-table-scroll-hint';hint.textContent='条件列を含む表は左右にスクロールできます。';first.before(hint);}
  return root.innerHTML.replaceAll('\r','&#13;');
 };
})();
