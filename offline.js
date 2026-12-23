import { readdirSync, writeFileSync } from "node:fs";
const files = [
  "./",
  "./index.html",
  "./shop.svg",
  ...readdirSync("dist/assets").map((x) => "./assets/" + x),
];
writeFileSync(
  "dist/sw.js",
  `const key='souq-omd-'+${Date.now()}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('souq-omd-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))}`,
);
