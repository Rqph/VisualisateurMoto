// Consultation hors ligne de Fil Rouge 502.
const cacheName = 'fil-rouge-v1';
// Une même adresse a toujours le même contenu : l'en-tête Vary du serveur ne doit pas masquer une copie.
const lookup = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.add('./')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith('fil-rouge-') && name !== cacheName).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

async function store(request, response) {
  // Les réponses partielles (lecture d'un PDF) ne peuvent pas être mises en cache.
  if (response.status === 200) await (await caches.open(cacheName)).put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('.pdf')) return;

  // La page : version en ligne d'abord, pour ne jamais rester bloqué sur une ancienne.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => store('./', response))
        .catch(async () => (await caches.match('./', lookup)) ?? Response.error())
    );
    return;
  }

  event.respondWith(
    caches.match(request, lookup).then((cached) => {
      // Les fichiers du dossier assets portent une empreinte : ils ne changent jamais.
      if (cached && url.pathname.includes('/assets/')) return cached;
      const fresh = fetch(request).then((response) => store(request, response));
      if (!cached) return fresh;
      event.waitUntil(fresh.catch(() => undefined));
      return cached;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'cache') return;
  const urls = [...new Set(event.data.urls)].filter(
    (url) => url.startsWith(self.location.origin) && !url.endsWith('.pdf') && !url.endsWith('/sw.js')
  );
  event.waitUntil(
    caches.open(cacheName).then((cache) =>
      Promise.allSettled(urls.map(async (url) => (await cache.match(url, lookup)) ?? cache.add(url)))
    )
  );
});
