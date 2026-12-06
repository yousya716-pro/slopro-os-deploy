import test from'node:test';import assert from'node:assert/strict';import{readFileSync,existsSync,mkdtempSync}from'node:fs';import{rm}from'node:fs/promises';import{spawn}from'node:child_process';import{tmpdir}from'node:os';import{join}from'node:path';import{syntheticSource}from'./fixtures/toaru-mobile-synthetic.mjs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const chrome=[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'].find(p=>p&&existsSync(p));
test('browser layout keeps CZ and AT values plus skip counts in the initial narrow viewport, with compact padding and no scrolling',{skip:!chrome&&!process.env.CI,timeout:60000},async()=>{
 assert.ok(chrome,'Chrome/Chromium is required for the CI layout regression check');
 const directory=mkdtempSync(join(tmpdir(),'slopro-numeric-layout-')),child=spawn(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+directory],{stdio:['ignore','ignore','pipe'],detached:true});let socket,closeBrowser,failure;
 try{
  const url=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('CHROME_START_TIMEOUT')),30000);let log='';child.stderr.on('data',chunk=>{log+=chunk.toString();const match=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timer);resolve(match[1])}});child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',()=>{clearTimeout(timer);reject(Error('CHROME_EXITED_BEFORE_READY'))})});
  socket=new WebSocket(url);await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
  let id=0;const pending=new Map();socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(!pending.has(message.id))return;const {resolve,reject}=pending.get(message.id);pending.delete(message.id);message.error?reject(Error(JSON.stringify(message.error))):resolve(message.result)});
  const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});socket.send(JSON.stringify({id:key,method,params,...(sessionId?{sessionId}:{})}))});
  closeBrowser=()=>send('Browser.close');
  socket.addEventListener('close',()=>{for(const item of pending.values())item.reject(Error('CHROME_CONNECTION_CLOSED'));pending.clear()});
  const target=await send('Target.createTarget',{url:'about:blank'}),{sessionId}=await send('Target.attachToTarget',{targetId:target.targetId,flatten:true});
  const styles=[...read('index.html').matchAll(/<link rel="stylesheet" href="\.\/([^"?]+)(?:\?[^\"]*)?">/g)].map(m=>read(m[1])).join('\n');
  const scripts=['source-row-semantics-20261201.js','original-source-reference-received-fox-20261003.js','all-targets-sheet-priority-20261004.js','source-zero-memo-20261005.js','source-reference-single-20261011.js','source-table-readability-20261206.js'].map(read);
  for(const viewport of [320,390,768])for(const pane of [180,256]){
   await send('Emulation.setDeviceMetricsOverride',{width:viewport,height:900,deviceScaleFactor:1,mobile:true},sessionId);
   const expression='('+function(styles,scripts,model,pane){
    document.documentElement.innerHTML='<head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"></main></body>';
    const style=document.createElement('style');style.textContent=styles;document.head.append(style);
    globalThis.__SLOPRO_FOUR_STORE_MAPS__={context:()=>'',selection:()=>null};if(!globalThis.__SLOPRO_ALL_TARGETS__)for(const s of scripts)(0,eval)(s);
    document.querySelector('#app').innerHTML='<section class="field-machine-screen" style="width:'+pane+'px"><div class="field-machine-main"><div class="field-ref-wrap dense">'+__SLOPRO_ALL_TARGETS__.render(model,__SLOPRO_ORIGINAL_SOURCE_REFERENCE__.render)+'</div></div></section>';
    const output=[];
    for(const table of document.querySelectorAll('table.source-table-numeric')){
     const region=table.parentElement,box=region.getBoundingClientRect();let valueCells=table.querySelectorAll('td.active-value,[data-quick-result],.fox-start-value');
     if(!valueCells.length)valueCells=[...table.querySelectorAll('td:last-child')].filter(cell=>/[0-9０-９]+\s*[GＧgｇ]/.test(cell.textContent));
     for(const cell of valueCells){const r=cell.getBoundingClientRect(),text=document.createRange();text.selectNodeContents(cell);const tr=text.getBoundingClientRect();if(r.right>box.right+1||r.left<box.left-1||tr.right>box.right+1||tr.left<box.left-1)throw Error('G_VALUE_OUTSIDE_INITIAL_VIEWPORT');if(parseFloat(getComputedStyle(cell).paddingTop)>2||parseFloat(getComputedStyle(cell).paddingBottom)>2)throw Error('EXCESSIVE_CELL_PADDING');if(parseFloat(getComputedStyle(cell).fontSize)<12)throw Error('NUMERIC_FONT_TOO_SMALL')}
     if(region.scrollWidth>region.clientWidth+1||table.getBoundingClientRect().width>box.width+1)throw Error('HORIZONTAL_SCROLL_REQUIRED');
     const text=table.textContent;if(text.includes('1スルー')&&!['720G～','700G～','680G～','650G～'].every(value=>text.includes(value)))throw Error('AT_SKIP_VALUE_LOST');if(text.includes('1スルー'))for(const cell of valueCells)if(cell.closest('tr').getBoundingClientRect().height>28)throw Error('EXCESSIVE_AT_ROW_HEIGHT');
     output.push({columns:table.dataset.readableColumns,values:valueCells.length,tableWidth:Math.round(table.getBoundingClientRect().width)});
    }
    if(output.length<2)throw Error('CZ_OR_AT_TABLE_MISSING');
    for(const value of ['234G～（345G～）','456G～（567G～）','678G～（789G～）','差枚帯A（合成条件）','差枚帯B（合成条件）','差枚帯C（合成条件）'])if(!document.body.textContent.includes(value))throw Error('CONDITION_LOST');
    if(document.querySelector('.source-table-scroll-hint'))throw Error('OLD_SCROLL_HINT_REMAINS');
    return output;
   }.toString()+')('+[styles,scripts,syntheticSource(),pane].map(x=>JSON.stringify(x)).join(',')+')';
   const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);assert.equal(result.exceptionDetails,undefined,JSON.stringify({viewport,pane,error:result.exceptionDetails}));assert.ok(result.result.value.length>=2);
  }
 }catch(error){failure=error;throw error}
 finally{
  if(closeBrowser)await Promise.race([closeBrowser().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1500))]);
  socket?.close();
  // The test owns this detached process group. Kill remaining helpers before
  // removing their profile, including on startup timeout; do not mask the cause.
  try{process.kill(-child.pid,'SIGTERM')}catch(error){if(error.code!=='ESRCH'&&!failure)throw error}
  if(child.exitCode===null&&child.signalCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),new Promise(resolve=>setTimeout(resolve,2000))]);
  try{process.kill(-child.pid,'SIGKILL')}catch(error){if(error.code!=='ESRCH'&&!failure)throw error}
  try{await rm(directory,{recursive:true,force:true,maxRetries:10,retryDelay:100})}catch(error){if(!failure)throw error}
 }
});
