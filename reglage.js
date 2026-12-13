/* BROCÉLIANDE V3.14.1 — mode réglage de la couverture.
   Chargé uniquement avec ?reglage=1 (jamais pour les invités).
   - Glisser l'inscription ou le chrono pour les déplacer ; molette dessus pour les agrandir.
   - Clic sur un élément puis clavier : flèches = 0,1 % · Maj+flèches = 1 % · +/− = taille · Échap = désélection.
   - « Profil réglé » : régler le profil d'un autre écran à distance (ex. Portrait depuis la fenêtre PC
     du banc) ; les autres fenêtres du banc se mettent à jour en direct.
   - Les réglages sont mémorisés sur cet ordinateur (un brouillon par profil) puis
     « Copier pour config.js » donne le bloc coverAnchors complet à coller.
   Aucune donnée envoyée, aucun impact sur le site publié tant que config.js n'est pas modifié. */
(() => {
  'use strict';
  const COVER = window.BroceliandeCover, G = COVER && COVER.geometrie, C = window.UTMB_CONFIG || {};
  const cover = document.getElementById('bookCover');
  if (!G || !cover || document.getElementById('reglageHote')) return;

  const NOMS = { paysage: 'Paysage — PC / tablette', portrait: 'Portrait — mobile' };
  const CHAMPS = [
    { groupe: 'Visuel d’accueil', k: 'frameZoom',  l: 'Zoom',                 pas: .01 },
    { groupe: 'Visuel d’accueil', k: 'frameX',     l: 'Recadrage horizontal', pas: .1 },
    { groupe: 'Visuel d’accueil', k: 'frameY',     l: 'Recadrage vertical',   pas: .1 },
    { groupe: 'Inscription',      k: 'titleSize',  l: 'Taille',               pas: .01 },
    { groupe: 'Inscription',      k: 'titleX',     l: 'Position horizontale', pas: .1 },
    { groupe: 'Inscription',      k: 'titleY',     l: 'Position verticale',   pas: .1 },
    { groupe: 'Chrono',           k: 'countdownWidth', l: 'Taille',           pas: .1 },
    { groupe: 'Chrono',           k: 'countdownX', l: 'Position horizontale', pas: .1 },
    { groupe: 'Chrono',           k: 'countdownY', l: 'Position verticale',   pas: .1 }
  ];
  const ORDRE = ['imageRatio','frameZoom','frameX','frameY','titleX','titleY','titleSize','titleWidth','countdownX','countdownY','countdownWidth'];

  /* ---------- Brouillons (un par profil, partagés entre les fenêtres du banc) ---------- */
  const cle = n => 'utmb_reglage_' + n;
  const lire = n => { try { return JSON.parse(localStorage.getItem(cle(n))) || null; } catch (e) { return null; } };
  const ecrire = (n, v) => { try { localStorage.setItem(cle(n), JSON.stringify(v)); } catch (e) {} };
  const effacer = n => { try { localStorage.removeItem(cle(n)); } catch (e) {} };
  const borne = (k, v) => { const [a, b] = G.BORNES[k]; return Math.min(b, Math.max(a, v)); };
  const arrondi = v => Math.round(v * 100) / 100;
  function depuisConfig(n) {
    const brut = Object.assign({}, G.DEFAUTS[n], (C.coverAnchors || {})[n] || {}), out = {};
    ORDRE.forEach(k => { const x = Number(brut[k]); out[k] = borne(k, Number.isFinite(x) ? x : G.DEFAUTS[n][k]); });
    return out;
  }
  G.definirSurcharge(n => lire(n));

  /* Profil réglé : celui de cet écran (auto) ou l'autre, réglé « à distance ». */
  let choix = 'auto';
  try { choix = sessionStorage.getItem('utmb_reglage_cible') || 'auto'; } catch (e) {}
  const cible = () => (choix === 'paysage' || choix === 'portrait') ? choix : G.profil();
  const local = () => cible() === G.profil();

  function modifier(k, v) {
    const n = cible(), d = Object.assign(G.valeurs(n), lire(n) || {});
    d[k] = arrondi(borne(k, v));
    ecrire(n, d); G.appliquer();
  }

  /* ---------- Panneau (Shadow DOM : isolé des styles et du Studio typographique du site) ---------- */
  const hote = document.createElement('div');
  hote.id = 'reglageHote';
  hote.style.cssText = 'position:fixed;z-index:2147483000;right:8px;bottom:8px;left:auto;top:auto';
  const root = hote.attachShadow({ mode: 'open' });
  root.innerHTML = `
  <style>
    :host{all:initial}
    *{box-sizing:border-box}
    .p{width:min(310px,calc(100vw - 16px));max-height:min(78vh,640px);display:flex;flex-direction:column;
       font:13px/1.35 "Segoe UI",Arial,sans-serif;color:#f3ead2;background:rgba(10,30,22,.96);
       border:1px solid #b88b45;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.5);overflow:hidden}
    .p.ferme{width:auto}
    .p.ferme .corps{display:none}
    .p.ferme .tete b{font-size:0}
    .p.ferme .tete b::before{content:"⚙";font-size:15px}
    .tete{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#123b2b;border-bottom:1px solid rgba(184,139,69,.5)}
    .tete b{flex:1;color:#e3c37b;font-size:13px}
    button{font:inherit;color:#f3ead2;background:#1d4a37;border:1px solid rgba(227,195,123,.55);border-radius:7px;padding:5px 8px;cursor:pointer}
    button:hover{border-color:#e3c37b}
    button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #e3c37b;outline-offset:1px}
    .corps{overflow:auto;padding:8px 10px 10px;display:flex;flex-direction:column;gap:8px}
    .info{font-size:11.5px;color:#cbbd98}
    .info .mod{color:#ffcf70;font-weight:600}
    .info .dist{color:#9fe0b4;font-weight:600}
    fieldset{border:1px solid rgba(184,139,69,.35);border-radius:8px;margin:0;padding:6px 8px 8px}
    legend{padding:0 4px;color:#e3c37b;font-weight:600}
    .ligne{display:grid;grid-template-columns:1fr 64px;gap:2px 6px;align-items:center;margin-top:5px}
    .ligne label{grid-column:1/-1;font-size:11.5px;color:#d9ccaa}
    input[type=range]{width:100%;accent-color:#c9a05a}
    input[type=number]{width:64px;font:inherit;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:5px;padding:2px 4px}
    select{flex:1;font:inherit;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:5px;padding:2px 4px}
    .actions{display:flex;flex-wrap:wrap;gap:6px}
    .actions .main{background:#b88b45;color:#1b140a;font-weight:700;border-color:#b88b45}
    .chk{display:flex;gap:6px;align-items:center;font-size:12px}
    textarea{width:100%;height:120px;font:11px/1.3 Consolas,monospace;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:6px;display:none}
    textarea.vu{display:block}
    .msg{min-height:16px;font-size:11.5px;color:#9fe0b4}
    .aide{margin:0;font-size:11px;color:#bfb08a}
  </style>
  <div class="p" id="p">
    <div class="tete"><b>⚙ Réglage couverture</b>
      <button type="button" id="pos" title="Panneau en haut / en bas">⇅</button>
      <button type="button" id="plier" title="Replier / déplier">–</button></div>
    <div class="corps">
      <label class="chk" for="cible">Profil réglé
        <select id="cible">
          <option value="auto">Celui de cet écran</option>
          <option value="paysage">Paysage — PC / tablette</option>
          <option value="portrait">Portrait — mobile</option>
        </select></label>
      <div class="info" id="info" aria-live="polite"></div>
      <p class="aide">Glisse l’inscription ou le chrono sur l’image (molette : taille). Clique un élément puis affine au clavier : flèches = 0,1 % · Maj+flèches = 1 % · +/− = taille · Échap = fin.</p>
      <div id="champs"></div>
      <label class="chk"><input type="checkbox" id="reperes"> Afficher les repères</label>
      <div class="actions">
        <button type="button" class="main" id="copier">Copier pour config.js</button>
        <button type="button" id="annuler" title="Revenir aux valeurs de config.js pour le profil réglé">Annuler ce profil</button>
      </div>
      <div class="msg" id="msg" role="status"></div>
      <textarea id="code" readonly aria-label="Bloc coverAnchors à coller dans config.js"></textarea>
    </div>
  </div>`;
  document.body.appendChild(hote);
  const $ = s => root.getElementById(s);

  /* Construction des champs par groupe */
  const groupes = {};
  CHAMPS.forEach(c => {
    if (!groupes[c.groupe]) {
      const fs = document.createElement('fieldset');
      fs.innerHTML = `<legend>${c.groupe}</legend>`;
      $('champs').appendChild(fs); groupes[c.groupe] = fs;
    }
    const [min, max] = G.BORNES[c.k], id = 'f_' + c.k;
    const div = document.createElement('div'); div.className = 'ligne';
    div.innerHTML = `<label for="${id}">${c.l}</label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${c.pas}">
      <input type="number" id="${id}_n" min="${min}" max="${max}" step="${c.pas}" aria-label="${c.groupe} — ${c.l}">`;
    groupes[c.groupe].appendChild(div);
    const r = div.querySelector('input[type=range]'), nb = div.querySelector('input[type=number]');
    r.addEventListener('input', () => { nb.value = r.value; modifier(c.k, parseFloat(r.value)); });
    nb.addEventListener('change', () => {
      const v = parseFloat(String(nb.value).replace(',', '.'));
      if (!Number.isFinite(v)) { rafraichir(); return; }
      modifier(c.k, v);
    });
  });

  function rafraichir() {
    const n = cible(), v = G.valeurs(n), base = depuisConfig(n);
    CHAMPS.forEach(c => {
      const r = $('f_' + c.k), nb = $('f_' + c.k + '_n');
      if (root.activeElement !== r) r.value = v[c.k];
      if (root.activeElement !== nb) nb.value = v[c.k];
    });
    const modifie = ORDRE.some(k => Math.abs(v[k] - base[k]) > 1e-9);
    const vis = cover.querySelector('.book-cover-visual'), b = vis ? vis.getBoundingClientRect() : null;
    $('info').innerHTML = `Profil réglé : <b>${NOMS[n]}</b>` +
      (local() ? '' : '<br><span class="dist">↗ Réglage à distance : regarde la fenêtre de ce profil</span>') +
      `<br>Cet écran ${innerWidth}×${innerHeight} · image ${b ? Math.round(b.width) + '×' + Math.round(b.height) : '?'} px` +
      (modifie ? '<br><span class="mod">● Réglages non reportés dans config.js</span>' : '<br>= valeurs de config.js');
  }
  addEventListener('broceliande:cover-geometry', rafraichir);
  addEventListener('storage', e => { if (e.key && e.key.startsWith('utmb_reglage_')) { G.appliquer(); rafraichir(); } });

  $('cible').value = choix;
  $('cible').addEventListener('change', e => {
    choix = e.target.value;
    try { sessionStorage.setItem('utmb_reglage_cible', choix); } catch (err) {}
    document.body.classList.toggle('reglage-distant', !local());
    rafraichir();
  });

  /* ---------- Panneau : repli, position ---------- */
  $('plier').addEventListener('click', () => { const f = $('p').classList.toggle('ferme'); $('plier').textContent = f ? '+' : '–'; });
  $('pos').addEventListener('click', () => {
    const enHaut = hote.style.top !== 'auto';
    hote.style.top = enHaut ? 'auto' : '8px'; hote.style.bottom = enHaut ? '8px' : 'auto';
  });
  if (innerWidth < 600) { $('p').classList.add('ferme'); $('plier').textContent = '+'; }

  /* ---------- Repères ---------- */
  const st = document.createElement('style');
  st.textContent = `
    body.reglage-actif .cover-inscription-localized,body.reglage-actif .cover-countdown{pointer-events:auto!important;cursor:move!important;touch-action:none!important;user-select:none!important}
    body.reglage-actif.reglage-distant .cover-inscription-localized,body.reglage-actif.reglage-distant .cover-countdown{cursor:not-allowed!important}
    body.reglage-reperes .cover-inscription-localized{outline:1px dashed #7fe3a5!important;outline-offset:2px!important}
    body.reglage-reperes .cover-countdown{box-shadow:0 0 0 2px #7fe3a5!important}
    body.reglage-actif .reglage-choisi{outline:2px solid #ffcf70!important;outline-offset:3px!important}
    body.reglage-actif .book-cover-hit{cursor:default!important}`;
  document.head.appendChild(st);
  document.body.classList.add('reglage-actif');
  document.body.classList.toggle('reglage-distant', !local());
  $('reperes').addEventListener('change', e => document.body.classList.toggle('reglage-reperes', e.target.checked));

  /* La couverture ne s'ouvre pas en mode réglage (sécurité en plus de cover.js). */
  addEventListener('click', e => {
    if (e.composedPath().includes(hote)) return;
    if (cover.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- Glisser-déposer, molette et sélection directement sur l'image ---------- */
  const cibles = [
    { el: cover.querySelector('.cover-inscription-localized'), x: 'titleX', y: 'titleY', taille: 'titleSize', pasTaille: .02 },
    { el: cover.querySelector('.cover-countdown'), x: 'countdownX', y: 'countdownY', taille: 'countdownWidth', pasTaille: .5 }
  ].filter(c => c.el);

  let choisi = null;
  function selection(c) {
    cibles.forEach(x => x.el.classList.toggle('reglage-choisi', x === c));
    choisi = c;
  }

  cibles.forEach(c => {
    let depart = null;
    c.el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (!local()) { $('msg').textContent = 'Profil réglé ≠ cet écran : choisis « Celui de cet écran » pour agir ici.'; return; }
      selection(c);
      const vis = cover.querySelector('.book-cover-visual').getBoundingClientRect(), v = G.valeurs();
      depart = { px: e.clientX, py: e.clientY, x: v[c.x], y: v[c.y], w: vis.width, h: vis.height };
      try { c.el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    c.el.addEventListener('pointermove', e => {
      if (!depart) return;
      const n = G.profil(), d = Object.assign(G.valeurs(n), lire(n) || {});
      d[c.x] = arrondi(borne(c.x, depart.x + (e.clientX - depart.px) / depart.w * 100));
      d[c.y] = arrondi(borne(c.y, depart.y + (e.clientY - depart.py) / depart.h * 100));
      ecrire(n, d); G.appliquer();
    });
    const fin = () => { depart = null; };
    c.el.addEventListener('pointerup', fin);
    c.el.addEventListener('pointercancel', fin);
    c.el.addEventListener('wheel', e => {
      e.preventDefault();
      if (!local()) return;
      modifier(c.taille, G.valeurs()[c.taille] + (e.deltaY < 0 ? c.pasTaille : -c.pasTaille));
    }, { passive: false });
  });

  /* ---------- Réglage fin au clavier sur l'élément sélectionné ---------- */
  addEventListener('keydown', e => {
    if (!choisi || !local() || e.composedPath().includes(hote)) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const pas = e.shiftKey ? 1 : .1, v = G.valeurs();
    const pasT = choisi.pasTaille * (e.shiftKey ? 5 : 1) / 2;
    let k = null, val = 0;
    switch (e.key) {
      case 'ArrowLeft':  k = choisi.x; val = v[k] - pas; break;
      case 'ArrowRight': k = choisi.x; val = v[k] + pas; break;
      case 'ArrowUp':    k = choisi.y; val = v[k] - pas; break;
      case 'ArrowDown':  k = choisi.y; val = v[k] + pas; break;
      case '+': case '=': case 'PageUp':   k = choisi.taille; val = v[k] + pasT; break;
      case '-': case '_': case 'PageDown': k = choisi.taille; val = v[k] - pasT; break;
      case 'Escape': selection(null); return;
      default: return;
    }
    e.preventDefault(); e.stopPropagation();
    modifier(k, val);
  }, true);

  /* ---------- Export ---------- */
  function bloc() {
    const fmt = v => String(Math.round(v * 10000) / 10000);
    const prof = n => {
      const v = Object.assign(depuisConfig(n), lire(n) || {});
      return `    ${n}: {\n` +
        `      imageRatio: ${fmt(v.imageRatio)}, frameZoom: ${fmt(v.frameZoom)}, frameX: ${fmt(v.frameX)}, frameY: ${fmt(v.frameY)},\n` +
        `      titleX: ${fmt(v.titleX)}, titleY: ${fmt(v.titleY)}, titleSize: ${fmt(v.titleSize)}, titleWidth: ${fmt(v.titleWidth)},\n` +
        `      countdownX: ${fmt(v.countdownX)}, countdownY: ${fmt(v.countdownY)}, countdownWidth: ${fmt(v.countdownWidth)}\n    }`;
    };
    return `  coverAnchors: {\n${prof('paysage')},\n${prof('portrait')}\n  },`;
  }
  $('copier').addEventListener('click', async () => {
    const txt = bloc(), ta = $('code');
    ta.value = txt; ta.classList.add('vu');
    try { await navigator.clipboard.writeText(txt); $('msg').textContent = 'Copié ✔ — remplace le bloc coverAnchors de config.js.'; }
    catch (e) { ta.focus(); ta.select(); $('msg').textContent = 'Copie auto impossible : Ctrl+C sur le texte sélectionné.'; }
  });
  $('annuler').addEventListener('click', () => {
    effacer(cible()); G.appliquer(); rafraichir();
    $('msg').textContent = 'Profil revenu aux valeurs de config.js.';
  });

  window.BroceliandeReglage = Object.freeze({ bloc });
  rafraichir();
})();
