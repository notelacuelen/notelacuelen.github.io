// Service worker del comprobador «¿Es estafa?»: solo guarda la página del comprobador y sus iconos para usarla sin conexión.
const C = "comprobador-v2";
const ARCH = ["/comprobador", "/manifest.webmanifest", "/icono-192.png", "/icono-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(ARCH))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !ARCH.includes(u.pathname.replace(/\.html$/, ""))) return;
  // Se pide la página SIN la parte «?…»: lo que llega por el botón «Compartir» (?texto=…) no sale del móvil.
  // Red primero (para tener siempre la última versión) y, sin conexión, la copia guardada.
  const limpio = u.origin + u.pathname;
  e.respondWith(fetch(limpio).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(limpio, k)); return r; })
    .catch(() => caches.match(limpio, {ignoreSearch: true})));
});
