/* Révision Academy — service worker : garde une copie de l'application pour qu'elle fonctionne sans réseau.

   POUR PUBLIER UNE MISE À JOUR : changer le numéro de VERSION ci-dessous (par exemple 1.0.1).
   Le téléphone affichera alors « Une nouvelle version est prête » sur l'accueil.

   Ce fichier ne s'occupe que du dossier de Révision Academy et ne supprime que les caches
   dont le nom commence par « revision-academy- » : Palier et Matin clair, sur le même site, ne sont pas touchés. */
const VERSION = '1.0.0';
const PREFIXE = 'revision-academy-';
const CACHE = PREFIXE + VERSION;
const FICHIERS = [
  './', './index.html', './manifest.webmanifest', './js/questions.js', './js/app.js',
  './icons/icone-180.png', './icons/icone-192.png', './icons/icone-512.png', './icons/icone-masque-512.png'
];
const DOSSIER = new URL('./', self.location).href;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(FICHIERS.map(f => c.add(new Request(f, { cache: 'reload' })))))));
// pas de skipWaiting automatique : jamais de remplacement en pleine séance

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(noms => Promise.all(noms.filter(n => n.startsWith(PREFIXE) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));

self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(DOSSIER)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const garde = await c.match(r, { ignoreSearch: true });
    if (garde) return garde;
    try {
      const rep = await fetch(r);
      if (rep.ok) c.put(r, rep.clone());
      return rep;
    } catch (err) {
      if (r.mode === 'navigate') { const page = await c.match('./index.html'); if (page) return page; }
      throw err;
    }
  })());
});
