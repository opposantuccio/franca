// sw.js: il lavorante. Gira in sottofondo anche con l'app chiusa e fa due cose
// sole: mostra gli avvisi, e apre la pagina quando non c'è linea.
// Versione a96d14459a (la scrive il montatore: cambiando un byte, il telefono si accorge che c'è il nuovo).
"use strict";

const COPIA = "franca-pagina", PAGINA = "./", CONTORNO = ["icone/icona-192.png", "icone/icona-180.png", "manifest.webmanifest"];
const PAZIENZA = 4000;

/** Scarica la pagina vera, saltando le copie di mezzo, e se è buona se la tiene. */
async function dallaRete() {
  const r = await fetch(PAGINA, { cache: "no-store" });
  if (r.ok && !r.redirected && /text\/html/.test(r.headers.get("content-type") || "")) {
    const copia = r.clone();
    // Se il telefono è pieno la copia non si fa, ma la pagina si apre lo stesso.
    await caches.open(COPIA).then((c) => c.put(PAGINA, copia)).catch(() => {});
    return r;
  }
  throw new Error("la pagina non è arrivata: " + r.status);
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(dallaRete().then(async () => {
    const c = await caches.open(COPIA);
    await Promise.allSettled(CONTORNO.map((f) => c.add(new Request(f, { cache: "no-store" }))));
  }));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Il server, gli altri siti e tutto quello che scrive passano dritti, senza che il lavorante li veda.
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  if (e.request.mode === "navigate") {
    const casa = new URL(PAGINA, self.registration.scope).pathname;
    if (u.pathname !== casa && u.pathname !== casa + "index.html") return;
    const rete = dallaRete();
    // Anche se arriva tardi, la pagina nuova serve per la prossima volta.
    e.waitUntil(rete.catch(() => {}));
    e.respondWith(primaLaRete(rete));
  } else if (CONTORNO.some((f) => u.href === new URL(f, self.registration.scope).href)) {
    e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
  }
});

async function primaLaRete(rete) {
  const copia = await caches.match(PAGINA).catch(() => undefined);
  if (!copia) return rete;
  let sveglia;
  const basta = new Promise((f) => { sveglia = setTimeout(() => f(copia), PAZIENZA); });
  return Promise.race([rete.catch(() => copia), basta]).finally(() => clearTimeout(sveglia));
}

// ------------------------------------------------------------------ gli avvisi
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* arrivato storto: un avviso si mostra comunque, se no il telefono ce li spegne */ }
  const n = d.notification || d;
  e.waitUntil(self.registration.showNotification(n.title || "C'è un avviso per te", {
    body: n.body || "", lang: "it", icon: "icone/icona-192.png", data: { dove: dove(n.navigate) },
    ...(n.tag ? { tag: n.tag, renotify: true } : {}),
  }));
});

/** Solo il nome della schermata: l'indirizzo lo metto io, così un avviso non può portare altrove. */
function dove(indirizzo) { const m = /#([a-z]+)$/.exec(String(indirizzo || "")); return m ? m[1] : "oggi"; }

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const schermata = (e.notification.data && e.notification.data.dove) || dove(e.notification.navigate);
  e.waitUntil((async () => {
    const aperte = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const mia = aperte.find((c) => c.url.startsWith(self.registration.scope));
    if (mia) {
      mia.postMessage({ vai: schermata });
      try { await mia.focus(); return; } catch { /* non si lascia portare davanti: se ne apre una */ }
    }
    await self.clients.openWindow(self.registration.scope + "#" + schermata);
  })());
});
