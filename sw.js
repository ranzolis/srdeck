/* Calavera Deck — service worker (offline shell) */
const CACHE = "calavera-deck-v19";
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/css/base.css",
  "assets/css/app.css",
  "assets/js/data.js",
  "assets/js/util.js",
  "assets/js/state.js",
  "assets/js/roll.js",
  "assets/js/painel.js",
  "assets/js/ficha.js",
  "assets/js/matrix.js",
  "assets/js/equipamento.js",
  "assets/js/regras.js",
  "assets/js/app.js",
  "assets/icons/icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(ASSETS.map((url) =>
        cache.add(url).catch((err) => console.warn("SW: não cacheado", url, err))
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Navegação: sempre cai para o index cacheado se a rede falhar.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) return res;
        return caches.match("index.html");
      }).catch(() => caches.match("index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match("index.html"));
    })
  );
});
