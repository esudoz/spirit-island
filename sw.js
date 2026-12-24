const base=self.registration.scope
const prefix='spirit-island:'+base+':'
const version=prefix+'e49f6e675324e4f4'
const files=["index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png"].map(name=>new URL(name,base).href)
const entry=new URL('index.html',base).href
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('range'))return
 const url=new URL(req.url)
 url.search=''
 url.hash=''
 const key=url.href===base?entry:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(key)
  if(hit)return hit
  const response=await fetch(req)
  if(response.ok&&response.type==='basic')await cache.put(key,response.clone())
  return response
 })())
})
