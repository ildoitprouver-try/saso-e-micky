/* Il gioco anche senza internet. Questo file lavora solo sul sito normale: la pagina lo avvia da sola alla prima visita (testa.html).
   Alla prima visita mette da parte la pagina e le icone. Da lì in poi, se c'è rete si apre sempre la versione più nuova; se la rete
   manca, dà errore o tarda più di qualche secondo, si apre quella messa da parte. La partita salvata non passa di qui.
   Il nome di questo file non va cambiato: i telefoni che l'hanno già lo cercano qui, e cancellarlo dal sito non basta a spegnerlo. */
const SCORTA = 'saso-e-micky-1', PEZZI = ['./', 'sito.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'], PAZIENZA = 4000;
const casa = new URL('./', self.location).pathname;

self.addEventListener('install', e => e.waitUntil((async () => {
  /* quando questo programma dorme, Chrome chiede la pagina anche per conto suo: sarebbero due domande in fila e il doppio dell'attesa. Gli si dice che basta la nostra */
  if (e.addRoutes) await e.addRoutes({ condition: { requestMode: 'navigate' }, source: 'fetch-event' }).catch(() => { });
  const c = await caches.open(SCORTA); await c.addAll(PEZZI.map(p => new Request(p, { cache: 'reload' }))); await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('saso-e-micky') && k !== SCORTA) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin) return;
  /* il gioco: la pagina principale, comunque la si chiami. Il file da scaricare non c'entra e va per la sua strada */
  if (q.mode === 'navigate') { if (u.pathname === casa || u.pathname === casa + 'index.html') e.respondWith(pagina(e)); return; }
  if (PEZZI.some(p => p !== './' && u.pathname === casa + p)) e.respondWith(pezzo(e));
});

async function pagina(e) {
  const c = await caches.open(SCORTA), copia = await c.match('./');
  /* no-cache: si domanda ogni volta al sito se c'è una versione più nuova, anche dove, come su GitHub Pages, il browser terrebbe buona la sua per dieci minuti */
  const rete = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }).then(async r => {
    /* si aspetta che arrivi tutta: se la rete cade a metà è un errore, e si apre la copia. Si mette da parte solo il gioco, non altre pagine */
    if (r.ok) { const intera = r.clone(), testo = await r.clone().text(); if (testo.includes('id="gioco"')) await c.put('./', intera).catch(() => { }); }
    /* il sito non c'è o è guasto: si gioca con la copia. Se invece chiede una parola d'ordine o manda altrove, decide lui */
    else if (copia && r.status >= 400 && r.status !== 401) return copia;
    return r;
  });
  if (!copia) return rete;
  e.waitUntil(rete.catch(() => { }));
  return Promise.race([rete.catch(() => copia), new Promise(ok => setTimeout(() => ok(copia), PAZIENZA))]);
}

async function pezzo(e) {
  const c = await caches.open(SCORTA), copia = await c.match(e.request, { ignoreSearch: true });
  const rete = fetch(e.request).then(async r => { if (r.ok) await c.put(e.request, r.clone()).catch(() => { }); return r; });
  if (!copia) return rete;
  e.waitUntil(rete.catch(() => { })); return copia;
}
