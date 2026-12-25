// Partagé par la page d'entrée et le service worker. La clé gardée est non exportable et ne quitte pas l'appareil.
const base = () => new Promise((ok, non) => { const r = indexedDB.open('apercu-prive', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const coffre = async (mode, f) => { const b = await base(); try { return await new Promise((ok, non) => { const t = b.transaction('c', mode), q = f(t.objectStore('c')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => non(t.error); }); } finally { b.close(); } };
// Fichier chiffré : 12 octets d'IV, puis AES-256-GCM.
const ouvre = (cle, o) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12) }, cle, o.slice(12));
// Trois essais : une coupure brève ne doit pas laisser une photo vide.
const prends = async (u, cache) => { for (let i = 0; ; i++) { try { const r = await fetch(u, { cache: i ? 'reload' : cache }); if (!r.ok) throw new Error('réponse ' + r.status); return await r.arrayBuffer(); } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } } };
