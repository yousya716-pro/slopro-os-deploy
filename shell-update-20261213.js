// Static shell updates never reload a machine decision in the middle of reading.
(()=>{'use strict';
 if(!('serviceWorker'in navigator))return;
 let waiting=null;
 function show(){if(!waiting||document.querySelector('#shell-update-ready'))return;const bar=document.createElement('div');bar.id='shell-update-ready';bar.className='shell-update-ready';bar.setAttribute('role','status');bar.append(document.createTextNode('表示機能の更新があります。'));const button=document.createElement('button');button.type='button';button.textContent='更新して再読込';button.onclick=()=>waiting.postMessage({type:'SLOPRO_APPLY_SHELL_UPDATE'});bar.append(button);document.body.append(bar);}
 let applying=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload();});
 window.addEventListener('load',async()=>{try{const reg=await navigator.serviceWorker.ready;const watch=()=>{if(reg.waiting&&navigator.serviceWorker.controller){waiting=reg.waiting;show();}};watch();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',watch));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){watch();void reg.update().catch(()=>{});}});document.addEventListener('click',e=>{if(e.target.closest('#shell-update-ready button'))applying=true;});}catch{}});
})();
