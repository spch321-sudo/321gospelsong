var SHELL='gs-shell-v2',AUD='gs-audio-v1';
var FILES=['./','index.html','manifest.json','img/icon192.png','img/icon512.png','img/cover.jpg','data/a01.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(SHELL).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==SHELL&&k!==AUD)return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function ranged(req,res){var h=req.headers.get('range');if(!h)return res;return res.arrayBuffer().then(function(buf){var m=/bytes=(\d*)-(\d*)/.exec(h);var s=m&&m[1]?parseInt(m[1],10):0;var e=m&&m[2]?parseInt(m[2],10):buf.byteLength-1;if(e>=buf.byteLength)e=buf.byteLength-1;return new Response(buf.slice(s,e+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+buf.byteLength,'Content-Length':String(e-s+1)}})})}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
if(/\/audio\/s\d+\.mp3$/.test(u.pathname)){e.respondWith(caches.open(AUD).then(function(c){return c.match(u.pathname.replace(/^.*\/audio\//,'audio/')).then(function(m){return m?ranged(r,m):fetch(r)})}));return}
e.respondWith(fetch(r,{cache:'no-store'}).then(function(res){var cp=res.clone();caches.open(SHELL).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true})}))});
