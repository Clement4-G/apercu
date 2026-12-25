// Partagé par la page d'entrée et le service worker. La clé gardée est non exportable et ne quitte pas l'appareil.
const base = () => new Promise((ok, non) => { const r = indexedDB.open('apercu-prive', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const coffre = async (mode, f) => { const b = await base(); try { return await new Promise((ok, non) => { const t = b.transaction('c', mode), q = f(t.objectStore('c')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => non(t.error); }); } finally { b.close(); } };
// Fichier chiffré : 12 octets d'IV, puis AES-256-GCM.
const ouvre = (cle, o) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12) }, cle, o.slice(12));
const prends = async (u, cache) => { const r = await fetch(u, { cache }); if (!r.ok) throw new Error('réseau'); return r.arrayBuffer(); };
