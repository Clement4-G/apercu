const f = document.querySelector('#f'), m = document.querySelector('#m'), dit = t => { document.querySelector('#dit').textContent = t; };
const s = document.createElement('script'); s.src = 'commun.js'; document.head.append(s);
if (!window.isSecureContext || !window.crypto?.subtle || !navigator.serviceWorker) { dit('Ce navigateur ne peut pas ouvrir la page. Ouvrez le lien dans Safari, Chrome, Edge ou Firefox, hors navigation privée et hors d’Instagram ou Facebook.'); f.hidden = true; }
f.onsubmit = async x => {
  x.preventDefault(); const b = f.querySelector('button'); b.disabled = true; dit('Ouverture…');
  try {
    const sel = await prends('sel.bin', 'no-cache'), brut = new TextEncoder().encode(m.value.trim().toLowerCase());
    const cle = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sel, iterations: 600000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', brut, 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const liste = await prends('liste.bin', 'no-cache');
    try { await ouvre(cle, liste); } catch { dit('Mot de passe incorrect.'); m.select(); return; }
    await coffre('readwrite', o => o.put(cle, 'cle'));
    await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.oncontrollerchange = r; setTimeout(r, 3000); });
    location.reload();
  } catch { dit('Ouverture impossible. Vérifiez la connexion, ou essayez hors navigation privée.'); } finally { b.disabled = false; }
};
