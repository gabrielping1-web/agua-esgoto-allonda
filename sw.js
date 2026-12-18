/* Guarda o app no celular para abrir sem internet. Troque VERSAO a cada atualização. */
const VERSAO = "17-12-2026b";
const CACHE = "agua-esgoto-" + VERSAO;
const ARQUIVOS = [
 "./",
 "index.html",
 "fonts.css",
 "config.js",
 "api.js",
 "manifest.webmanifest",
 "apple-touch-icon.png",
 "icone-192.png",
 "icone-512.png",
 "icone-mask-512.png",
 "barlow-condensed-latin-600-normal.woff2",
 "barlow-condensed-latin-700-normal.woff2",
 "barlow-condensed-latin-800-normal.woff2",
 "barlow-latin-400-normal.woff2",
 "barlow-latin-500-normal.woff2",
 "barlow-latin-600-normal.woff2",
 "barlow-latin-700-normal.woff2",
 "ibm-plex-mono-latin-500-normal.woff2",
 "ibm-plex-mono-latin-600-normal.woff2"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("agua-esgoto-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function comTempo(p, ms){ return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("tempo")), ms); p.then(r => { clearTimeout(t); res(r); }, e => { clearTimeout(t); rej(e); }); }); }
self.addEventListener("fetch", e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   /* envios ao Google passam direto */
  const pagina = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  const vivo = pagina || url.pathname.endsWith("config.js") || url.pathname.endsWith("api.js");
  if (vivo) {
    /* página e configuração: tenta a versão nova (até 4 s); sem internet, usa a guardada */
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try { const r = await comTempo(fetch(req, {cache: "no-store"}), 4000); if (r && r.ok) c.put(req, r.clone()); return r; }
      catch (err) { return (await c.match(req, {ignoreSearch: true})) || (pagina ? await c.match("index.html") : null) || Response.error(); }
    })());
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req).then(r2 => { if (r2 && r2.ok) caches.open(CACHE).then(c => c.put(req, r2.clone())); return r2; })));
});
