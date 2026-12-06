// Display-only. Keep Source text/coordinates, compact genuinely blank columns,
// and give numeric cells the same treatment in literal and quick-reference tables.
(()=>{'use strict';
 const api=globalThis.__SLOPRO_ALL_TARGETS__;if(!api?.render)return;
 const render=api.render;
 function meaningful(cell){
  if(cell.matches('.blank,.at-blank'))return false;
  const clone=cell.cloneNode(true);clone.querySelectorAll('.blank,.at-blank').forEach(node=>node.remove());
  return clone.textContent.replace(/[\s\u200b]/g,'')!==''||!!clone.querySelector('img,svg,canvas,video,audio,input,button');
 }
 function grid(table){
  const rows=Array.from(table.rows),occupied=[],entries=[];
  for(let r=0;r<rows.length;r++){
   occupied[r]??=[];let col=0;
   for(const cell of rows[r].cells){
    const width=cell.colSpan;let remaining=0;for(let y=r;y<rows.length&&rows[y].parentElement===rows[r].parentElement;y++)remaining++;
    const height=cell.rowSpan===0?remaining:Math.min(cell.rowSpan,remaining);
    while(occupied[r].slice(col,col+width).some(Boolean))col++;
    entries.push({cell,col,width});
    for(let y=r;y<r+height;y++){occupied[y]??=[];for(let x=col;x<col+width;x++)occupied[y][x]=cell;}
    col+=width;
   }
  }
  return{entries,columns:Math.max(0,...occupied.map(row=>row.length))};
 }
 function compact(table){
  const before=grid(table),used=new Set(),spanning=[];
  for(const {cell,col,width}of before.entries){
   // A heading spanning the whole table is shared context, not evidence that
   // every underlying column contains a value. Keep it and adjust its span.
   if(!meaningful(cell)||width===before.columns&&width>1)continue;
   if(width===1)used.add(col);else spanning.push({col,width});
  }
  for(const {col,width}of spanning)if(!Array.from({length:width},(_,i)=>col+i).some(c=>used.has(c)))used.add(col);
  if(!used.size||used.size===before.columns)return before;
  for(const {cell,col,width}of before.entries){
   const kept=Array.from({length:width},(_,i)=>col+i).filter(c=>used.has(c)).length;
   if(!kept)cell.remove();else if(kept!==width)cell.colSpan=kept;
  }
  // Old presentation-only colgroups must not recreate the removed gaps.
  table.querySelectorAll(':scope > colgroup').forEach(node=>node.remove());
  table.dataset.removedEmptyColumns=String(before.columns-used.size);
  return grid(table);
 }
 api.render=(...args)=>{
  const root=document.createElement('div');root.innerHTML=render(...args).replaceAll('\r','&#13;');
  for(const table of root.querySelectorAll('table.conditions,table.fox-quick-table')){
   if(table.closest('template'))continue;
   const layout=compact(table),columns=layout.columns,values=new Set();
   for(const node of table.querySelectorAll('td.active-value,[data-quick-result],.fox-start-value,.fr-source-value')){
    const cell=node.closest('td');if(cell?.closest('table')===table&&!cell.closest('tr.source-condition-only'))values.add(cell);
   }
   for(const {cell,col,width}of layout.entries)if(cell.tagName==='TD'&&!cell.closest('tr.source-condition-only')&&width===1&&col===columns-1&&/[0-9０-９]+\s*[GＧgｇ]/.test(cell.textContent))values.add(cell);
   const numeric=values.size>0;if(columns<3&&!numeric)continue;
   table.classList.add('source-table-readable');if(numeric)table.classList.add('source-table-numeric');
   table.dataset.readableColumns=String(columns);table.dataset.conditionColumns=String(Math.max(0,columns-1));
   values.forEach(cell=>cell.classList.add('source-numeric-value'));
   let region=table.parentElement;
   if(!region.classList.contains('source-table-readable-scroll')){
    region=document.createElement('div');region.className='source-table-readable-scroll';region.setAttribute('role','region');region.setAttribute('aria-label','条件と狙い目G数の表');table.before(region);region.append(table);
   }
  }
  return root.innerHTML.replaceAll('\r','&#13;');
 };
})();
