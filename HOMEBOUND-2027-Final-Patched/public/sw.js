const PREFIX = 'homebound-shell-';
const CACHE = `${PREFIX}v15`;
const ASSETS = [
 './', './index.html', './styles.css','./print.css','./app.js','./ui.js','./data.js','./map.js','./tools.js','./personal.js','./island.js','./plans-v2.js','./weather.js','./v3.js',
 './manifest.webmanifest','./app-icon.svg','./app-180.png','./app-192.png','./app-512.png','./app-maskable-512.png','./ella-hero.webp',
 './leaflet/leaflet.css','./leaflet/leaflet.js','./leaflet/images/layers.png','./leaflet/images/layers-2x.png',
 './leaflet/images/marker-icon.png','./leaflet/images/marker-icon-2x.png','./leaflet/images/marker-shadow.png',
];
const local = path => new URL(path,self.registration.scope).href;
const cachedAssets = new Set(ASSETS.map(local));
self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache = await caches.open(CACHE);
 await cache.addAll(ASSETS.map(path=>new Request(local(path),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
 const request = event.request;
 if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
 if (request.mode === 'navigate' && [local('./'),local('./index.html')].includes(new URL(new URL(request.url).pathname,self.location.origin).href)) {
  // Keep the HTML shell and its scripts on the same installed release. Updates install in a new cache.
  event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(local('./index.html')) || fetch(request)));
 } else if (cachedAssets.has(request.url)) {
  event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(request) || fetch(request)));
 }
});
