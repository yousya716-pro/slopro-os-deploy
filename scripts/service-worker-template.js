const BUILD=__SLOPRO_SHELL_MANIFEST__;
const CACHE_NAME=BUILD.cache_name,RUNTIME='slopro-public-images-v1';
const scope=new URL('./',self.location.href),core=BUILD.precache.map(p=>new URL(p,scope).href),immutable=new Set(BUILD.bundles.map(p=>new URL(p,scope).href));
async function checked(url,response){if(!response.ok)throw Error('SHELL_FETCH_FAILED');if(immutable.has(url)){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('').slice(0,16);if(!url.includes('.'+digest+'.'))throw Error('SHELL_HASH_MISMATCH');}return response;}
self.addEventListener('install',event=>event.waitUntil((async()=>{const responses=await Promise.all(core.map(async url=>checked(url,await fetch(url,{cache:'reload'}))));const html=await responses[0].clone().text();if(BUILD.bundles.some(path=>!html.includes(path)))throw Error('SHELL_INDEX_VERSION_MISMATCH');const cache=await caches.open(CACHE_NAME);await Promise.all(core.map((url,i)=>cache.put(url,responses[i])));if(BUILD.recover_broken_shell===true)await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('slopro-public-shell-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SLOPRO_APPLY_SHELL_UPDATE')void self.skipWaiting();if(event.data?.type==='SLOPRO_CAROUSEL_DIAG_VERSION'&&event.ports?.[0])event.ports[0].postMessage({cache_name:CACHE_NAME});});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 // Never intercept API/auth requests, mutable inventory/Source JSON or arbitrary URLs.
 if(immutable.has(url.href)){event.respondWith(caches.open(CACHE_NAME).then(async cache=>(await cache.match(request))??fetch(request).then(response=>checked(url.href,response)).then(response=>{event.waitUntil(cache.put(request,response.clone()));return response;})));return;}
 const navigation=request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html');
 if(navigation){event.respondWith(caches.open(CACHE_NAME).then(async cache=>(await cache.match(new URL('./index.html',scope).href))??fetch(request)));return;}
 if(url.pathname===scope.pathname+'manifest.webmanifest'){event.respondWith(caches.open(CACHE_NAME).then(async cache=>(await cache.match(url.href))??fetch(request)));return;}
 if(/^fourmaps-[a-z0-9-]+\.jpg$/.test(url.pathname.slice(scope.pathname.length))){event.respondWith(caches.open(RUNTIME).then(async cache=>{const cached=await cache.match(url.href);if(cached)return cached;const response=await fetch(request);if(response.ok){event.waitUntil((async()=>{await cache.put(url.href,response.clone());const keys=await cache.keys();for(const key of keys.slice(0,-20))await cache.delete(key);})());}return response;}));}
});
