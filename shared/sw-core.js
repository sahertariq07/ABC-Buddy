/* Internet first, saved copy when offline. Nothing here needs editing for updates. */
const CACHE = "abcbuddy:" + self.registration.scope;
const FILES = ["./","index.html","config.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png",
  "../shared/style.css","../shared/data.js","../shared/numbers.js","../shared/app.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:"reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  // version.json always comes from the internet, so "no internet" is reported truthfully
  if (req.method !== "GET" || url.pathname.endsWith("/version.json")) return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    url.search = font ? url.search : "";
    const key = url.href, saved = await cache.match(key);
    if (font && saved) return saved;
    /* app files must never be reused by the browser without asking us, or an update would show old files */
    const fresh = r => font || !r.ok ? r : new Response(r.body, {status: r.status, headers: {"Content-Type": r.headers.get("Content-Type") || "", "Cache-Control": "no-store"}});
    const net = fetch(font ? req : url.href, font ? {} : {cache:"no-cache"}).then(res => {
      if (res.ok || res.type === "opaque") cache.put(key, res.clone());
      return res;
    });
    if (!saved) return net.then(fresh);
    e.waitUntil(net.catch(() => {}));
    const slow = new Promise(r => setTimeout(() => r(saved), 3500));
    return fresh(await Promise.race([net.then(r => r.ok ? r : saved).catch(() => saved), slow]));
  })());
});
