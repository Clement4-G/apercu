// Déchiffre chaque fichier du site à la demande, sur l'appareil du visiteur.
importScripts('commun.js');
addEventListener('install', () => skipWaiting());
addEventListener('activate', x => x.waitUntil(clients.claim()));
let liste = null, quand = 0, lecture = null;
// Une seule lecture de la liste, même si toute une page la demande en même temps. Rend false si la clé ne convient plus.
const relit = cle => lecture ||= (async () => {
  const brut = await prends('liste.bin', 'no-cache');
  try { liste = JSON.parse(new TextDecoder().decode(await ouvre(cle, brut))); quand = Date.now(); return true; } catch { liste = null; return false; }
})().finally(() => { lecture = null; });
async function repond(req, nom) {
  let cle; try { cle = await coffre('readonly', o => o.get('cle')); } catch {}
  if (!cle) return fetch(req);
  // mot de passe changé : on oublie l'ancienne clé, la page d'entrée revient
  if ((!liste || req.mode === 'navigate' && Date.now() - quand > 60000) && !await relit(cle)) { await coffre('readwrite', o => o.delete('cle')); return fetch(req); }
  const l = Object.hasOwn(liste, nom) && liste[nom]; if (!l) return new Response('Page introuvable', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(await ouvre(cle, await prends('d/' + l.f + '.bin', 'default')), { headers: { 'Content-Type': l.t, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
addEventListener('fetch', x => {
  const u = new URL(x.request.url), r = new URL(registration.scope);
  if (x.request.method !== 'GET' || u.origin !== r.origin || !u.pathname.startsWith(r.pathname)) return;
  x.respondWith(repond(x.request, decodeURIComponent(u.pathname.slice(r.pathname.length)) || 'index.html'));
});
