/* Asistencia 5.° "E" — versión 20261205-1
   Borra el caché anterior y pide siempre la versión más reciente;
   la copia guardada solo se usa cuando no hay internet. */
const CACHE = "asistencia5E-20261205-1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const claves = await caches.keys();
    await Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  if(e.request.method !== "GET" || !e.request.url.startsWith("http")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try{
      const propio = new URL(e.request.url).origin === self.location.origin;
      const r = await fetch(e.request, propio ? {cache:"no-store"} : undefined);
      if(r.ok || r.type === "opaque") cache.put(e.request, r.clone()).catch(() => {});
      return r;
    }catch(err){
      const guardado = await cache.match(e.request, {ignoreSearch: e.request.mode === "navigate"});
      if(guardado) return guardado;
      throw err;
    }
  })());
});
