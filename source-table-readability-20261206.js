// Display-only: preserve Source cells and provenance while prioritizing G values inside the initial viewport.
(()=>{'use strict';
 const api=globalThis.__SLOPRO_ALL_TARGETS__;if(!api?.render)return;
 const render=api.render;
 api.render=(...args)=>{
  const root=document.createElement('div');root.innerHTML=render(...args).replaceAll('\r','&#13;');
  for(const table of root.querySelectorAll('table.conditions,table.fox-quick-table')){
   if(table.closest('template'))continue;
   const columns=Math.max(0,...Array.from(table.rows,row=>Array.from(row.cells).reduce((n,cell)=>n+cell.colSpan,0)));
   const numeric=!!table.querySelector('td.active-value,[data-quick-result],.fox-start-value')||Array.from(table.querySelectorAll('td:last-child')).some(cell=>/[0-9０-９]+\s*[GＧgｇ]/.test(cell.textContent));
   if(columns<3&&!numeric)continue;
   table.classList.add('source-table-readable');if(numeric)table.classList.add('source-table-numeric');table.dataset.readableColumns=String(Math.min(columns,6));
   let scroll=table.parentElement;
   if(!scroll.classList.contains('source-table-readable-scroll')){
    scroll=document.createElement('div');scroll.className='source-table-readable-scroll';scroll.setAttribute('role','region');scroll.setAttribute('aria-label','条件と狙い目G数の表');table.before(scroll);scroll.append(table);
   }
  }
  return root.innerHTML.replaceAll('\r','&#13;');
 };
})();
