// Karatepedia: service worker do PWA.
// - Arquivos estáticos (CSS, JS, ícones): cache primeiro.
// - Páginas: rede primeiro; a cópia guardada serve quando não houver internet.
// - Área editorial, conta e conexão do Blazor nunca são guardadas.
const VERSION = "kp-v1";
const STATIC_CACHE = `${VERSION}-static`;
const PAGE_CACHE = `${VERSION}-pages`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/favicon.svg", "/icons/icon-192.png", "/manifest.webmanifest"];
const NEVER_CACHE = [/^\/_blazor/, /^\/admin/, /^\/conta/, /^\/idioma/];
const STATIC = [/^\/_framework\//, /^\/css\//, /^\/js\//, /^\/icons\//, /\.(svg|png|woff2?)$/];
const MAX_PAGES = 60;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || NEVER_CACHE.some((r) => r.test(url.pathname))) return;

  if (STATIC.some((r) => r.test(url.pathname))) {
    event.respondWith(cacheFirst(request));
  } else if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(networkFirst(request));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC_CACHE)).put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      trim(cache);
    }
    return response;
  } catch {
    return (await cache.match(request, { ignoreVary: true })) || (await caches.match(OFFLINE_URL));
  }
}

async function trim(cache) {
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await cache.delete(key);
}
