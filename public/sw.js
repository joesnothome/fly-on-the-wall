const CACHE='pocket-science-offline-v1'
const core=['/','/builds.json','/release.json','/manifest.webmanifest?v=pocket-science-1','/icon.svg','/v1.3/']
const versionPath=/^\/v\d+(?:\.\d+)+\/$/
async function refresh(){
 const cache=await caches.open(CACHE)
 const release=await fetch('/release.json',{cache:'no-store'})
 if(!release.ok)throw Error('Release unavailable')
 const versions=await release.json()
 const urls=new Set([...core,...versions.map(id=>'/'+id+'/').filter(p=>versionPath.test(p))])
 await cache.addAll([...urls].map(p=>new Request(new URL(p,self.location.origin),{cache:'reload'})))
}
self.addEventListener('install',event=>event.waitUntil(refresh().then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 if(event.data==='refresh')event.waitUntil(refresh())
})
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const path=url.pathname
 if(!core.some(p=>p.split('?')[0]===path)&&!versionPath.test(path))return
 const key=path==='/manifest.webmanifest'?core[3]:path
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE)
 const saved=await cache.match(key)
 const controller=new AbortController()
 const timer=saved?setTimeout(()=>controller.abort(),4000):null
 try{
 const response=await fetch(req,{cache:'no-cache',signal:controller.signal})
 if(!response.ok)return saved||response
 if(path==='/'||versionPath.test(path)){
 if(!url.search&&response.headers.get('content-type')?.includes('text/html')){
 await cache.put(key,response.clone()).catch(()=>{})
 }
 }
 return response
 }catch(err){if(saved)return saved;throw err}
 finally{clearTimeout(timer)}
 })())
})
