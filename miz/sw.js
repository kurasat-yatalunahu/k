/* مصاريفي - service worker (offline app shell) */
var C='miz-v2';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(['./','./index.html'].map(function(u){
      return c.add(new Request(u,{cache:'reload'})).catch(function(){});
    }));
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u;
  try{u=new URL(req.url);}catch(err){return;}
  if(u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(function(c){
    return c.match(req,{ignoreSearch:true}).then(function(hit){
      var net=fetch(req).then(function(res){
        if(res&&res.ok&&res.type!=='opaque'){c.put(req,res.clone()).catch(function(){});}
        return res;
      }).catch(function(){return null;});
      if(hit)return hit;
      return net.then(function(res){
        if(res)return res;
        return c.match('./index.html').then(function(fb){
          return fb||new Response('offline',{status:503,headers:{'Content-Type':'text/plain'}});
        });
      });
    });
  }));
});
