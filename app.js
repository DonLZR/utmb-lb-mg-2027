/* BROCÉLIANDE — moteur du site V3.11.0 (socle fonctionnel préservé, couverture immersive) */
(() => {
  'use strict';
  const C = window.UTMB_CONFIG, I18N = window.UTMB_I18N, FLAGS = window.UTMB_FLAGS;
  const $ = (s, r = document) => r.querySelector(s);
  const SEEN_KEY = 'utmb_seen', DOSSARD_KEY = 'utmb_dossard', GATE_KEY = 'utmb_ok', LANG_KEY = 'utmb_lang',
        SCROLL_KEY = 'utmb_scroll', FORMS_KEY = 'utmb_forms', UNLOCK_KEY = 'utmb_unlock';
  const NOUVEAU_PERSO_H = 48;                     // durée (heures) du badge « Nouveau » après un déblocage personnel
  let DATA = null, DATA_SIG = '', RAW = null, deferredInstall = null, selectedMapStage = null;
  let chronoTarget = null, chronoTimer = null, slideTimer = null;
  /* V3.18.0 — compteur d'ouvertures du site (une par session de navigation). */
  const VISITES_KEY = 'utmb_visites', SESSION_KEY = 'utmb_session';
  try {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      sessionStorage.setItem(SESSION_KEY, '1');
      localStorage.setItem(VISITES_KEY, String((+localStorage.getItem(VISITES_KEY) || 0) + 1));
    }
  } catch (e) {}
  const premiereVisite = () => { try { return (+localStorage.getItem(VISITES_KEY) || 1) <= 1; } catch (e) { return false; } };

  /* ---------- Langue ---------- */
  const LANGS = (C.langues || ['fr']).filter(l => I18N[l]);
  const LANG = (() => {
    const q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (LANGS.includes(q)) { localStorage.setItem(LANG_KEY, q); return q; }
    const s = localStorage.getItem(LANG_KEY); if (LANGS.includes(s)) return s;
    const n = (navigator.language || '').slice(0, 2).toLowerCase(); if (LANGS.includes(n)) return n;
    return LANGS[0] || 'fr';
  })();
  let CORRECTIONS = [], CORRECTIONS_SIG = '', corrObserver = null;
  const corrTextState = new WeakMap(), corrAttrState = new WeakMap();
  const CACHE_KEY = 'utmb_data_v1_' + LANG;

  /* Corrections éditables depuis le Sheet — appliquées à TOUT texte visible de la page.
     Le suivi de la valeur source évite les doubles remplacements, même si le DOM est redessiné. */
  const echapperRegExp = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function compilerCorrections(liste) {
    const alpha = 'A-Za-zÀ-ÖØ-öø-ÿ0-9';
    return (Array.isArray(liste) ? liste : [])
      .filter(c => c && String(c.source || '').trim())
      .map(c => {
        const source = String(c.source).trim(), remplacement = String(c.remplacement == null ? '' : c.remplacement);
        const debut = new RegExp('^[' + alpha + ']$').test(source.charAt(0));
        const fin = new RegExp('^[' + alpha + ']$').test(source.charAt(source.length - 1));
        return { source, remplacement, re: new RegExp((debut ? '(^|[^' + alpha + '])' : '()') + '(' + echapperRegExp(source) + ')' + (fin ? '(?=$|[^' + alpha + '])' : ''), 'gi') };
      })
      .sort((a, b) => b.source.length - a.source.length);
  }
  function corrigerTexte(valeur) {
    let out = String(valeur == null ? '' : valeur);
    CORRECTIONS.forEach(c => { out = out.replace(c.re, (_, avant) => (avant || '') + c.remplacement); });
    return out;
  }
  const t = (k, v = {}) => {
    const texte = String((I18N[LANG] && I18N[LANG][k]) ?? I18N.fr[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
    return k === '_locale' ? texte : corrigerTexte(texte);
  };

  const CORR_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const ignorerTexte = n => !n.parentElement || !!n.parentElement.closest('script,style,noscript,template');
  function corrigerNoeudTexte(n, force) {
    if (!n || n.nodeType !== Node.TEXT_NODE || ignorerTexte(n)) return;
    const precedent = corrTextState.get(n), courant = n.nodeValue || '';
    const source = precedent && (force || courant === precedent.rendu) ? precedent.source : courant;
    const rendu = corrigerTexte(source);
    corrTextState.set(n, { source, rendu });
    if (courant !== rendu) n.nodeValue = rendu;
  }
  function corrigerAttribut(el, nom, force) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE || !el.hasAttribute(nom)) return;
    let etat = corrAttrState.get(el); if (!etat) { etat = {}; corrAttrState.set(el, etat); }
    const courant = el.getAttribute(nom) || '', precedent = etat[nom];
    const source = precedent && (force || courant === precedent.rendu) ? precedent.source : courant;
    const rendu = corrigerTexte(source); etat[nom] = { source, rendu };
    if (courant !== rendu) el.setAttribute(nom, rendu);
  }
  function appliquerCorrectionsPage(force, racine) {
    const root = racine || document;
    if (root.nodeType === Node.TEXT_NODE) corrigerNoeudTexte(root, force);
    if (root.nodeType === Node.ELEMENT_NODE) CORR_ATTRS.forEach(a => corrigerAttribut(root, a, force));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) corrigerNoeudTexte(n, force);
    if (root.querySelectorAll) root.querySelectorAll('*').forEach(el => CORR_ATTRS.forEach(a => corrigerAttribut(el, a, force)));
  }
  function observerCorrections() {
    if (corrObserver) return;
    corrObserver = new MutationObserver(mutations => mutations.forEach(m => {
      if (m.type === 'characterData') corrigerNoeudTexte(m.target, false);
      else if (m.type === 'attributes') corrigerAttribut(m.target, m.attributeName, false);
      else m.addedNodes.forEach(n => appliquerCorrectionsPage(false, n));
    }));
    corrObserver.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: CORR_ATTRS });
  }
  function activerCorrections(liste) {
    const propres = (Array.isArray(liste) ? liste : []).map(c => ({ source: String(c.source || ''), remplacement: String(c.remplacement == null ? '' : c.remplacement) }));
    const sig = JSON.stringify(propres);
    if (sig !== CORRECTIONS_SIG) { CORRECTIONS_SIG = sig; CORRECTIONS = compilerCorrections(propres); appliquerCorrectionsPage(true); }
    observerCorrections();
  }

  /* V3.18.0 — 1re ouverture du site : retour à la couverture, et le prologue sera rejoué dans la nouvelle langue.
     Ouvertures suivantes : la langue change sur la page en cours (couverture sautée, position conservée). */
  function switchLang(l) {
    if (!LANGS.includes(l) || l === LANG) return;
    localStorage.setItem(LANG_KEY, l);
    const couvertureOuverte = !!document.getElementById('bookCover')?.hidden;
    try {
      sessionStorage.removeItem(SCROLL_KEY);
      if (premiereVisite()) sessionStorage.setItem('utmb_prologue_force', '1');
      else if (couvertureOuverte) { sessionStorage.setItem(SCROLL_KEY, String(scrollY)); sessionStorage.setItem('utmb_skip_cover', '1'); }
    } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    history.replaceState(null, '', u.toString());
    location.reload();
  }
  function applyStaticI18n() {
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.setAttribute('alt', t(el.dataset.i18nAlt)); });
    document.querySelectorAll('[data-lang-switch]').forEach(box => {
      box.innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === LANG}" title="${I18N[l]._nom}" aria-label="${I18N[l]._nom}">${FLAGS[l] || l.toUpperCase()}</button>`).join('');
      box.addEventListener('click', ev => {
        const b = ev.target.closest('button[data-lang]'); if (!b) return;
        ev.preventDefault(); switchLang(b.dataset.lang);
      });
    });
  }

  /* ---------- Utilitaires ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const md = s => esc(s).split(/\n{2,}/).map(p => '<p>' + p
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\n/g, '<br>') + '</p>').join('');
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? null : n; };
  const statut = e => { const s = norm(e.statut); return s.startsWith('nouv') ? 'nouveau' : s.startsWith('ouv') ? 'ouvert' : 'verrouille'; };
  const isOpen = e => statut(e) !== 'verrouille';
  const photos = key => (DATA.photos && DATA.photos[key]) || [];
  const toast = (msg, ms = 4000) => { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), ms); };
  /* Miniatures Drive : on demande une taille adaptée à l'écran (beaucoup plus léger sur téléphone) */
  const sized = (u, w) => String(u).replace(/sz=w\d+/, 'sz=w' + Math.round(w));
  const ecranW = () => Math.min(2000, Math.round((window.innerWidth || 1000) * Math.min(2, window.devicePixelRatio || 1)));
  const imgTag = (src, alt = '') => `<img src="${esc(sized(src, 700))}" alt="${esc(alt)}" loading="lazy" decoding="async" data-zoom data-full="${esc(src)}">`;
  const fmtNum = n => Number(n).toLocaleString(t('_locale'));
  /* V3.18.0 — distance et dénivelé positif (colonne « altitude » du Sheet) ; vides = non affichés. */
  const kmTxt = e => e && e.km !== '' && e.km != null ? 'km ' + e.km : '';
  const dplusTxt = e => { const n = num(e && e.altitude); return n === null || n <= 0 ? '' : fmtNum(Math.round(n)) + 'm D+'; };

  /* Dates : « 2027-07-24 », « 2027-07-24T15:00 », « 24/07/2027 », « 24/07/2027 15:00 » → heure locale */
  function parseDate(v) {
    if (!v) return null;
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2})[:h](\d{2}))?$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0));
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
    const d = new Date(s); return isNaN(d) ? null : d;
  }

  /* ---------- Mémoire de l'appareil : formulaires envoyés ---------- */
  const lireJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
  const formsFaits = () => lireJSON(FORMS_KEY, {});
  const nouveauJeton = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  function marquerForm(form, jeton, reponses) {
    const f = formsFaits(); f[form] = { j: jeton, r: reponses || {} }; localStorage.setItem(FORMS_KEY, JSON.stringify(f));
  }
  /* Règle de déblocage (colonne « debloquer_si » de l'onglet Etapes) :
     « presence » = dès que le formulaire Présence est envoyé ; « presence=Oui » = selon une réponse */
  function regleOk(regle) {
    const r = String(regle || '').trim(); if (!r) return true;
    const f = formsFaits(), m = r.match(/^([\w-]+)\s*(!=|=)\s*(.*)$/);
    if (!m) return !!f[norm(r)];
    const vals = m[3].split('|').map(norm);
    for (const k in f) {
      const v = f[k].r && f[k].r[m[1]];
      if (v === undefined) continue;
      const has = Array.isArray(v) ? v.some(x => vals.includes(norm(x))) : vals.includes(norm(v));
      return m[2] === '=' ? has : !has;
    }
    return false;
  }
  const formDeRegle = regle => { const r = String(regle || '').trim(), m = r.match(/^([\w-]+)\s*(!=|=)/); return m ? null : norm(r); };

  /* ---------- Porte d'accès ---------- */
  async function sha256(txt) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt.trim().toUpperCase()));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function gate() {
    if (!C.accessCodeHash) return;
    if (localStorage.getItem(GATE_KEY) === C.accessCodeHash) return;
    const urlCode = new URLSearchParams(location.search).get('code');
    if (urlCode && await sha256(urlCode) === C.accessCodeHash) { localStorage.setItem(GATE_KEY, C.accessCodeHash); return; }
    const g = $('#gate'); g.hidden = false; document.body.style.overflow = 'hidden';
    /* V3.23.0 — bouton mis en lumière dès qu'un code est saisi (même erroné) */
    const gi = $('#gateInput'), gb = $('#gateForm button[type=submit]');
    const majGate = () => { if (gb) gb.classList.toggle('pret', gi.value.trim() !== ''); };
    gi.addEventListener('input', () => { majGate(); $('#gateError').textContent = ''; });
    majGate();
    await new Promise(resolve => {
      $('#gateForm').addEventListener('submit', async ev => {
        ev.preventDefault();
        if (await sha256($('#gateInput').value) === C.accessCodeHash) {
          localStorage.setItem(GATE_KEY, C.accessCodeHash); g.hidden = true; document.body.style.overflow = ''; resolve();
        } else { $('#gateError').textContent = t('gate_err'); }
      });
    });
  }

  /* ---------- Données : affichage immédiat depuis le cache, puis mise à jour ---------- */
  function readCache() {
    if (!C.apiUrl) return C.demo;
    try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null; } catch (e) { return null; }
  }
  async function fetchData() {
    if (!C.apiUrl) return null;
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const to = ctrl && setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(C.apiUrl + (C.apiUrl.includes('?') ? '&' : '?') + 'lang=' + LANG + '&t=' + Date.now(), ctrl ? { signal: ctrl.signal } : {});
      const txt = await r.text();
      const d = JSON.parse(txt);
      if (!d || !d.etapes) throw new Error('format');
      try { localStorage.setItem(CACHE_KEY, txt); } catch (e) {}
      return d;
    } catch (e) { return null; } finally { if (to) clearTimeout(to); }
  }
  /* V3.19.0 — textes du Sheet traduits via i18n.js > UTMB_SHEET_I18N (clé = texte français).
     Sans traduction connue, le texte du Sheet reste affiché tel quel. */
  const cleSheet = s => String(s ?? '').normalize('NFC').replace(/[’‘]/g, "'").replace(/\.\.\./g, '…')
    .replace(/\s+/g, ' ').trim().toLowerCase();
  const DICO_SHEET = (() => {
    const src = window.UTMB_SHEET_I18N || {}, col = { it: 0, es: 1 }[LANG], out = new Map();
    if (col === undefined) return out;
    Object.keys(src).forEach(k => { const v = src[k] && src[k][col]; if (v) out.set(cleSheet(k), v); });
    return out;
  })();
  const trSheet = v => (typeof v === 'string' && v.trim() && DICO_SHEET.get(cleSheet(v))) || v;
  function traduireSheet(d) {
    if (!DICO_SHEET.size) return;
    const champs = (liste, cles) => (liste || []).forEach(x => x && cles.forEach(k => { if (x[k] != null) x[k] = trSheet(x[k]); }));
      champs(d.etapes, ['titre', 'sous_titre', 'cp', 'lieu', 'contenu', 'indice', 'lien_libelle']);
      /* V3.21.0 — colonne « cp » (points de passage) : vocabulaire trail imposé, y compris quand
         l'Apps Script a déjà traduit automatiquement le texte (« alloggi », « Alojamiento »…). */
      const cpMap = window.UTMB_SHEET_I18N_CP || {}, col = { it: 0, es: 1 }[LANG];
      if (col !== undefined) {
        const dico = new Map(Object.keys(cpMap).map(k => [cleSheet(k), cpMap[k][col]]));
        (d.etapes || []).forEach(e => {
          if (!e || typeof e.cp !== 'string') return;
          const m = e.cp.trim().match(/^(.*?)(\s+\d+)?$/), v = dico.get(cleSheet(m[1]));
          if (v) e.cp = v + (m[2] || '');
        });
      }
    champs(d.hebergements, ['nom', 'type', 'distance', 'prix', 'description']);
    champs(d.programme, ['titre', 'lieu', 'description']);
  }
  function prepare(d) {
    activerCorrections(d.corrections || []);
    traduireSheet(d);
    d.parametres = d.parametres || {};
    d.etapes = (d.etapes || []).filter(e => e.titre)
      .map((e, i) => ({ ...e, ordre: Number(e.ordre) || i + 1, lat: num(e.lat) ?? NaN, lng: num(e.lng) ?? NaN }))
      .sort((a, b) => a.ordre - b.ordre);
      d.etapes.forEach((e, i) => { if (!e.id) e.id = 'etape-' + (i + 1); });
      /* Déblocage personnel : section verrouillée tant que la personne n'a pas répondu au formulaire indiqué */
      const unl = lireJSON(UNLOCK_KEY, {}), maintenant = Date.now();
      d.etapes.forEach(e => {
        if (!String(e.debloquer_si || '').trim()) return;
        if (regleOk(e.debloquer_si)) {
          if (!unl[e.id]) unl[e.id] = maintenant;
          e.statut = (maintenant - unl[e.id]) < NOUVEAU_PERSO_H * 3600e3 ? 'nouveau' : 'ouvert';
        } else {
          delete unl[e.id];
          e.statut = 'verrouille';
          if (!String(e.indice || '').trim()) {
            const f = formDeRegle(e.debloquer_si) || 'presence';
            const src = d.etapes.find(x => norm(x.type) === f || norm(x.type) === 'formulaire:' + f);
            e.indice = t('indice_form', { t: src ? src.titre : f });
          }
        }
      });
      try { localStorage.setItem(UNLOCK_KEY, JSON.stringify(unl)); } catch (err) {}

      /* Badge « Nouveau » : une seule étape à la fois.
         - dès qu'une étape plus récente est nouvelle, les précédentes repassent ouvertes ;
         - si le formulaire de l'étape courante a déjà été envoyé et que la suivante reste verrouillée,
           son badge disparaît également (ex. Hébergement renseigné, étape 4 encore bloquée). */
      const nouveaux = d.etapes.filter(e => statut(e) === 'nouveau');
      if (nouveaux.length) {
        const courant = nouveaux[nouveaux.length - 1];
        nouveaux.slice(0, -1).forEach(e => { e.statut = 'ouvert'; });
        const ty = norm(courant.type), form = ty.startsWith('formulaire:') ? norm(ty.split(':')[1])
          : (['presence', 'hebergement'].includes(ty) ? ty : '');
        const idx = d.etapes.indexOf(courant), suivant = d.etapes[idx + 1];
        if (form && formsFaits()[form] && (!suivant || statut(suivant) === 'verrouille')) courant.statut = 'ouvert';
      }
    d.hebergements = d.hebergements || []; d.programme = d.programme || []; d.photos = d.photos || {};
    return d;
  }

  /* ---------- Accueil : compte à rebours + altimètre ---------- */
  const PROFIL = [[0,62],[22,56],[44,59],[68,48],[92,52],[116,41],[140,45],[164,33],[188,37],[212,26],[236,29],[258,17],[280,8],[300,13]];
  function profilY(x) {
    for (let i = 1; i < PROFIL.length; i++) {
      const [x1, y1] = PROFIL[i], [x0, y0] = PROFIL[i - 1];
      if (x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0 || 1));
    }
    return PROFIL[PROFIL.length - 1][1];
  }
  function initAltimetre() {
    const d = 'M0,70 ' + PROFIL.map(p => 'L' + p.join(',')).join(' ') + ' L300,70 Z';
    $('#altiBase').setAttribute('d', d); $('#altiFill').setAttribute('d', d);
    $('#altiMax').textContent = t('alti_max', { a: fmtNum(C.altitudeSommet) });
    $('#alti').hidden = false;
  }
  function majAltimetre(target) {
    const start = parseDate(C.departChrono) || new Date();
    const total = target - start, done = Date.now() - start;
    const p = total > 0 ? Math.min(1, Math.max(0, done / total)) : 1;
    const alt = Math.round(C.altitudeDepart + (C.altitudeSommet - C.altitudeDepart) * p);
    const x = Math.max(3, Math.min(297, p * 300));
    $('#altiClipRect').setAttribute('width', (p * 300).toFixed(1));
    $('#altiDot').setAttribute('cx', x.toFixed(1));
    $('#altiDot').setAttribute('cy', profilY(x).toFixed(1));
    $('#altiVal').textContent = fmtNum(alt);
    if (p >= 1) $('#altiMax').textContent = t('alti_top');
  }

  /* Compte à rebours : un seul minuteur, même si l'accueil est redessiné */
  function startChrono(target) {
    if (chronoTarget && +chronoTarget === +target) return;
    chronoTarget = target;
    $('#heroDate').textContent = target.toLocaleDateString(t('_locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#chrono').hidden = false;
    const coverCountdown = $('#coverCountdown');
    if (coverCountdown) coverCountdown.hidden = false;
    initAltimetre();
    let last = -1;
    const tick = () => {
      let s = Math.max(0, Math.floor((chronoTarget - Date.now()) / 1000));
      const values = {
        J: Math.floor(s / 86400),
        H: String(Math.floor((s % 86400) / 3600)).padStart(2, '0'),
        M: String(Math.floor((s % 3600) / 60)).padStart(2, '0'),
        S: String(s % 60).padStart(2, '0')
      };
      Object.entries(values).forEach(([unit, value]) => {
        const hero = $('#c' + unit), coverValue = $('#cc' + unit);
        if (hero) hero.textContent = value;
        if (coverValue) coverValue.textContent = value;
      });
      const minute = Math.floor(Date.now() / 60000);
      if (minute !== last) { last = minute; majAltimetre(chronoTarget); }
    };
    clearInterval(chronoTimer); tick(); chronoTimer = setInterval(tick, 1000);
  }
  /* Accueil minimal, affiché avant même l'arrivée des données */
  function renderHeroInstant() {
    const target = parseDate(C.dateMariage);
    if (target) startChrono(target);
  }

  /* V3.14.0 — géométrie de couverture : source unique dans cover.js (profils paysage/portrait
     ancrés sur l'image, valeurs dans config.js > coverAnchors). Jamais pilotée par le Google Sheet. */
  function renderCoverSettings() {
    const g = window.BroceliandeCover && window.BroceliandeCover.geometrie;
    if (g) g.appliquer();
  }

  /* ---------- Studio : tailles de TOUS les textes, sans modifier le rendu à 100 % ---------- */
  const FONT_ORIG = new WeakMap();
  let fontResizeTimer = null;
  const TYPO_FAMILLES = ['couverture','chronometre','titres_chapitres','titres','sous_titres','paragraphes','programme','parcours','etapes','formulaires','boutons','navigation','badges','coach'];
  function typoBreakpoint() { return innerWidth <= 600 ? 'mobile' : innerWidth <= 1024 ? 'tablette' : 'pc'; }
  function typoValeur(famille, bp) {
    const p = (DATA && DATA.parametres) || {}, cle = 'typo_' + famille + '_' + bp, n = num(p[cle]);
    const min = famille === 'global' ? 80 : ['couverture','titres_chapitres','titres'].includes(famille) ? 70 : 80;
    const max = famille === 'global' ? 125 : ['couverture','titres_chapitres','titres'].includes(famille) ? 150 : 135;
    return Math.min(max, Math.max(min, n === null ? 100 : n));
  }
  function typoSection(el) {
    if (el.closest('#bookCover')) return el.closest('.cover-countdown') ? 'chronometre' : 'couverture';
    if (el.closest('form,.form,.gate-card')) return 'formulaires';
    if (el.closest('#programme')) return 'programme';
    if (el.closest('#parcours')) return 'parcours';
    if (el.closest('.stage')) return 'etapes';
    return null;
  }
  function typoType(el) {
    if (el.matches('.cover-inscription-localized') || el.closest('.cover-inscription-localized')) return 'titres';
    if (el.closest('.nav')) return 'navigation';
    if (el.matches('button,.btn,[role="button"]') || el.closest('button,.btn,[role="button"]')) return 'boutons';
    if (el.matches('.badge,.stage-new,.badge-coin,.nl-badge,.chip') || el.closest('.badge,.stage-new,.badge-coin,.nl-badge,.chip')) return 'badges';
    if (el.matches('.eyebrow,.stage-chapter,.programme-chapter,.chapter-kicker') || el.closest('.eyebrow,.stage-chapter,.programme-chapter,.chapter-kicker')) return 'titres_chapitres';
    if (el.matches('h1,h2,h3,h4,.hero-title,.programme-title,.cp-title,.row-title')) return 'titres';
    if (el.matches('.hero-sub,.stage-sub,.programme-intro,.cp-meta,.form-legende')) return 'sous_titres';
    return 'paragraphes';
  }
  function appliquerTypographieStudio() {
    if (!DATA) return;
    const selecteur = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,a,button,label,input,select,textarea,legend,small,strong,em,span';
    const els = [...document.querySelectorAll(selecteur)].filter(el => !el.closest('script,style,svg,#bookCover') && (el.textContent || el.matches('input,select,textarea')));
    els.forEach(el => { if (!FONT_ORIG.has(el)) FONT_ORIG.set(el, el.style.fontSize || ''); el.style.fontSize = FONT_ORIG.get(el); el.classList.remove('font-studio-scaled'); });
    const bp = typoBreakpoint(), global = typoValeur('global', bp) / 100;
    const bases = new Map(els.map(el => [el, parseFloat(getComputedStyle(el).fontSize) || 16]));
    /* V3.21.0 — un élément « en ligne » (mot insécable, émoji, gras, lien…) qui a la même taille que son parent
       n'est plus redimensionné séparément : il hérite de la taille de son parent. Corrige les mots plus gros
       au milieu d'un titre (ex. « après-midi » dans la Préface) quand le Studio n'est pas à 100 %. */
    /* V3.26.0 — le parent est aussi comparé quand il n'est pas lui-même redimensionné (ex. div .stage-cp) :
       un élément en ligne de même taille que son parent n'est JAMAIS redimensionné seul. */
    const herite = el => {
      if (!el.matches('span,strong,em,small,a,b,i')) return false;
      const p = el.parentElement; if (!p) return false;
      const tp = bases.has(p) ? bases.get(p) : (parseFloat(getComputedStyle(p).fontSize) || 16);
      return Math.abs(bases.get(el) - tp) < .01;
    };
    const mesures = els.filter(el => !herite(el)).map(el => {
      const section = typoSection(el), type = typoType(el), sectionFacteur = section ? typoValeur(section,bp)/100 : 1;
      const facteur = Math.min(1.6, Math.max(.65, global * sectionFacteur * typoValeur(type,bp)/100));
      return { el, facteur, base: bases.get(el) };
    });
    mesures.forEach(x => { if (Math.abs(x.facteur - 1) < .001) return; x.el.style.fontSize = (x.base * x.facteur).toFixed(2) + 'px'; x.el.classList.add('font-studio-scaled'); });
  }
  /* ---------- V3.16.0 — Titres et sous-titres sur une seule ligne ----------
     Après le Studio : si un titre déborde sur une ligne, sa taille est réduite juste ce qu'il faut,
     sans descendre sous un plancher de lisibilité. Si cela ne suffit pas, le titre passe à la ligne
     ENTRE deux mots (jamais au milieu d'un mot, voir style.css V3.16.0). */
  const LIGNE_UNIQUE = [
    ['.programme-heading h2,.parcours-heading h2,.stage-head h2,.memory-ribbon-heading h2,.gate-card h2,.galerie .section-head h2', 20],
    ['.parchment-map-heading h3,.stage-index-title,.modal-card h3', 16],
    ['.map-kicker', 10],
    ['.stage-sub,.stage-cp', 11],
    ['.parcours-book .cp-title,.row h3', 13],
    ['.parcours-book .cp-meta', 9]                      // V3.25.0 — ligne d'infos des étapes sur une ligne
  ];
  function ajusterLignes() {
    if (!DATA) return;                                // après le 1er rendu seulement (cohérence avec le Studio)
    LIGNE_UNIQUE.forEach(([sel, plancher]) => document.querySelectorAll(sel).forEach(el => {
      if (el.dataset.fitPose !== undefined && el.style.fontSize === el.dataset.fitPose) el.style.fontSize = el.dataset.fitAvant || '';
      delete el.dataset.fitPose; delete el.dataset.fitAvant;
      el.classList.remove('fit-retour');
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;      // masqué : traité plus tard
      el.classList.add('fit-mesure');
      const dispo = el.clientWidth, besoin = el.scrollWidth;
      if (dispo > 0 && besoin > dispo + 1) {
        const taille = parseFloat(getComputedStyle(el).fontSize) || 16;
        const cible = Math.floor(taille * (dispo / besoin) * 0.98 * 10) / 10;
        const finale = Math.max(Math.min(plancher, taille), cible);
        el.dataset.fitAvant = el.style.fontSize;
        el.style.fontSize = finale + 'px';
        el.dataset.fitPose = el.style.fontSize;
        if (finale > cible) el.classList.add('fit-retour');                        // plancher atteint : retour entre deux mots
      }
      el.classList.remove('fit-mesure');
    }));
    ajusterDossard(); ajusterTampons();
  }
  /* Mots composés (« Dites-nous », « week-end »…) : jamais coupés au trait d'union.
     Ponctuation française : « Oui », « : », « ! »… ne se retrouvent jamais seuls en début de ligne. */
  function motsComposesInsecables() {
    const racines = document.querySelectorAll('#programme, #parcours, #sections, #galerie');
    const motif = /[\p{L}\p{N}’']+(?:-[\p{L}\p{N}’']+)+/gu;
    racines.forEach(racine => {
      const tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (!n.parentElement || n.parentElement.closest('script,style,textarea,select,option,.mot-insecable'))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const noeuds = []; let n; while ((n = tw.nextNode())) noeuds.push(n);
      noeuds.forEach(noeud => {
        const ponctue = noeud.data.replace(/« /g, '«\u00A0').replace(/ ([»:;!?])/g, '\u00A0$1');
        if (ponctue !== noeud.data) noeud.data = ponctue;
        if (!/\S-\S/.test(noeud.data)) return;
        const txt = noeud.data, frag = document.createDocumentFragment(); let dernier = 0, m;
        motif.lastIndex = 0;
        while ((m = motif.exec(txt))) {
          if (m[0].length > 28) continue;                                 // très long : laissé libre
          frag.appendChild(document.createTextNode(txt.slice(dernier, m.index)));
          const s = document.createElement('span'); s.className = 'mot-insecable'; s.textContent = m[0];
          frag.appendChild(s); dernier = m.index + m[0].length;
        }
        if (!dernier) return;
        frag.appendChild(document.createTextNode(txt.slice(dernier)));
        noeud.parentNode.replaceChild(frag, noeud);
      });
    });
  }
  /* V3.20.0 — aucun émoji en italique : chaque émoji des zones de texte est isolé en style droit. */
  const RE_EMOJI = /(?![©®™])(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})|[\u{1F3FB}-\u{1F3FF}])*/gu;
  function emojisDroits() {
    document.querySelectorAll('#programme, #parcours, #sections, #galerie, .footer').forEach(racine => {
      const tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (!n.parentElement || n.parentElement.closest('script,style,textarea,select,option,.emoji-droit'))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const noeuds = []; let n; while ((n = tw.nextNode())) { RE_EMOJI.lastIndex = 0; if (RE_EMOJI.test(n.data)) noeuds.push(n); }
      noeuds.forEach(noeud => {
        const txt = noeud.data, frag = document.createDocumentFragment(); let dernier = 0, m;
        RE_EMOJI.lastIndex = 0;
        while ((m = RE_EMOJI.exec(txt))) {
          frag.appendChild(document.createTextNode(txt.slice(dernier, m.index)));
          const s = document.createElement('span'); s.className = 'emoji-droit'; s.textContent = m[0];
          frag.appendChild(s); dernier = m.index + m[0].length;
        }
        frag.appendChild(document.createTextNode(txt.slice(dernier)));
        noeud.parentNode.replaceChild(frag, noeud);
      });
    });
  }
  let lignesTimer = null;
  const programmerLignes = () => { clearTimeout(lignesTimer); lignesTimer = setTimeout(ajusterLignes, 60); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(programmerLignes);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', programmerLignes);
  addEventListener('broceliande:cover-opened', programmerLignes);
  addEventListener('broceliande:prologue-fin', programmerLignes);

  /* Le titre et le chrono sont exclus du Studio : config.js est l'unique source de géométrie. */
  function ajusterInscriptionCouverturePc() { /* Modèle ancré : aucun recalcul lié au viewport. */ }
  function programmerTypographie() {
    clearTimeout(fontResizeTimer);
    fontResizeTimer = setTimeout(() => { renderCoverSettings(); appliquerTypographieStudio(); ajusterLignes(); }, 120);
  }

  function renderHero() {
    const p = DATA.parametres;
    $('#heroTitre').textContent = p.course_nom || 'BROCÉLIANDE';
    $('#heroSousTitre').textContent = p.sous_titre || '';
    $('#heroPrenoms').textContent = p.prenoms || '';
    $('#heroLieu').textContent = p.lieu || '';
    $('#introMessage').textContent = p.message_accueil || '';
    document.title = `UTMB WEDDING SERIES — ${p.course_nom || 'BROCÉLIANDE'}`;

    const target = parseDate(p.date_mariage) || parseDate(C.dateMariage);
    if (target) {
      startChrono(target);
    }
    window.UTMB_INFOS = { prenoms: p.prenoms || '', date: target || null };   // V3.15.0 — lu par le prologue de Merlin

    const bg = $('#heroBg'), imgs = photos('accueil').slice();
    if (!imgs.length && C.heroFallback) imgs.push(C.heroFallback);
    /* Cadrage de la photo d'accueil (onglet Parametres) : 0 = gauche/haut, 50 = centre, 100 = droite/bas */
    const pc = (v, d) => { const n = num(v); return n === null ? d : Math.min(100, Math.max(0, n)); };
    const px = pc(p.accueil_position_h, 50), py = pc(p.accueil_position_v, 50);
    const zm = Math.min(3, Math.max(1, num(p.accueil_zoom) ?? 1));
    bg.style.setProperty('--px', px + '%'); bg.style.setProperty('--py', py + '%'); bg.style.setProperty('--z', zm);
    bg.style.setProperty('--pxm', pc(p.accueil_position_h_mobile, px) + '%'); bg.style.setProperty('--pym', pc(p.accueil_position_v_mobile, py) + '%');
    clearInterval(slideTimer);
    bg.classList.toggle('empty', !imgs.length);
    /* Photo plein écran (comme avant la V1.5) */
    bg.innerHTML = imgs.map((u, i) =>
      `<div class="slide"><img src="${esc(sized(u, ecranW()))}" alt="" decoding="async"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>`).join('');
    const els = bg.querySelectorAll('.slide');
    if (els.length) {
      let k = 0; els[0].classList.add('on');
      if (els.length > 1) slideTimer = setInterval(() => { els[k].classList.remove('on'); k = (k + 1) % els.length; els[k].classList.add('on'); }, 6000);
    }

    const strip = photos('bandeau');
    $('#strip').hidden = !strip.length;
    $('#stripTrack').innerHTML = stripTrack(strip);

      const d = lireJSON(DOSSARD_KEY, null);
      if (d) showDossard(d); else hideDossard();
  }
  /* Bandeau défilant : photos répétées pour toujours remplir la largeur, boucle sans à-coup */
  function stripBase(list) { let b = list.slice(); while (b.length && b.length < 8) b = b.concat(list); return b; }
  function stripTrack(list) { const h = stripBase(list).map(u => imgTag(u)).join(''); return h + h; }
  function stripHtml(list) {
    if (!list.length) return '';
    return `<div class="strip strip-in"><div class="strip-track">${stripTrack(list)}</div></div>`;
  }
  /* Défilement des bandeaux en JavaScript : iOS/Safari fige les animations CSS en % quand les photos
     se chargent après le démarrage. Ici la largeur est mesurée en continu → défilement fiable partout. */
  const STRIP_VITESSE = 32;                                   // pixels par seconde
  const strips = new Map();
  let stripRaf = null, stripLast = 0;
  function initStrips() {
    document.querySelectorAll('.strip-track').forEach(tr => {
      if (strips.has(tr)) return;
      const st = { x: 0, pause: false, half: 0, visible: true };
      const mesure = () => { st.half = tr.scrollWidth / 2; };
      tr.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', mesure, { once: true }); });
      mesure();
      const box = tr.parentElement;
      box.addEventListener('mouseenter', () => { st.pause = true; });
      box.addEventListener('mouseleave', () => { st.pause = false; });
      box.addEventListener('touchstart', () => { st.pause = true; }, { passive: true });
      box.addEventListener('touchend', () => { setTimeout(() => { st.pause = false; }, 1200); }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(en => { st.visible = en[0].isIntersecting; }).observe(box);
      strips.set(tr, st);
    });
    strips.forEach((st, tr) => { if (!tr.isConnected) strips.delete(tr); });
    if (!stripRaf && strips.size) { stripLast = performance.now(); stripRaf = requestAnimationFrame(stripTick); }
  }
  function stripTick(now) {
    const dt = Math.min(0.1, (now - stripLast) / 1000); stripLast = now;
    strips.forEach((st, tr) => {
      if (!tr.isConnected) { strips.delete(tr); return; }
      if (st.pause || !st.visible || document.hidden) return;
      if (!st.half) st.half = tr.scrollWidth / 2;
      if (st.half < 10) return;
      st.x -= STRIP_VITESSE * dt;
      if (-st.x >= st.half) st.x += st.half;
      tr.style.transform = `translate3d(${st.x.toFixed(2)}px,0,0)`;
    });
    stripRaf = strips.size ? requestAnimationFrame(stripTick) : null;
  }
  addEventListener('resize', () => strips.forEach((st, tr) => { st.half = tr.scrollWidth / 2; }));

    function hideDossard() { $('#dossard').hidden = true; majDossardSection(); }
    function showDossard(d) {
      $('#dossard').hidden = false;
    $('#dossardNum').textContent = String(d.num).padStart(3, '0');
    $('#dossardName').textContent = d.nom;
    majDossardSection();
  }
  /* V3.18.0 — dossard épinglé en biais dans le coin de la section d'inscription (mémorisé sur l'appareil). */
  function majDossardSection() {
    document.querySelectorAll('.stage-dossard').forEach(x => x.remove());
    document.querySelectorAll('.stage.has-dossard').forEach(s => s.classList.remove('has-dossard'));
    const d = lireJSON(DOSSARD_KEY, null);
    if (!d || !d.num || !DATA) return;
    const e = DATA.etapes.find(x => norm(x.type) === 'presence'); if (!e) return;
    const sec = document.getElementById(e.id); if (!sec || sec.classList.contains('locked')) return;
    const head = sec.querySelector('.stage-head'); if (!head) return;
    const n = String(d.num).padStart(3, '0');
    const el = document.createElement('div');
    el.className = 'stage-dossard'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', t('dossard_aria', { n }));
    el.innerHTML = `<span class="sd-top" aria-hidden="true">BROCÉLIANDE</span><span class="sd-num" aria-hidden="true">${esc(n)}</span>` +
      `<span class="sd-nom" aria-hidden="true">${esc(d.nom || 'UTMB')}</span>`;
    head.appendChild(el); sec.classList.add('has-dossard');
    ajusterDossard();
  }
  /* V3.28.0 — mention « Réponse enregistrée » posée en biais en haut à droite de la section Hébergement
     dès qu'une réponse est mémorisée sur l'appareil (formulaire « hebergement »). */
  function majTamponsSections() {
    /* V3.29.0 — mention discrète sous chaque bouton d'envoi : réponse déjà enregistrée depuis cet appareil */
    const faits = formsFaits();
    document.querySelectorAll('form.form').forEach(f => {
      const m = f.querySelector('.form-deja'); if (m) m.hidden = !faits[f.dataset.type];
    });
    document.querySelectorAll('.stage-tampon').forEach(x => x.remove());
    document.querySelectorAll('.stage.has-tampon').forEach(s => s.classList.remove('has-tampon'));
    if (!DATA || !formsFaits().hebergement) return;
    const e = DATA.etapes.find(x => norm(x.type) === 'hebergement'); if (!e) return;
    const sec = document.getElementById(e.id); if (!sec || sec.classList.contains('locked')) return;
    const head = sec.querySelector('.stage-head'); if (!head) return;
    const el = document.createElement('div');
    el.className = 'stage-tampon'; el.setAttribute('role', 'note');
    el.innerHTML = `<span class="st-txt">${esc(t('tampon_heb'))}</span>`;
    head.appendChild(el); sec.classList.add('has-tampon');
    ajusterTampons();
  }
  /* Toujours sur une ligne : taille réduite juste ce qu'il faut si la mention déborde. */
  function ajusterTampons() {
    document.querySelectorAll('.stage-tampon .st-txt').forEach(el => {
      el.style.fontSize = '';
      let taille = parseFloat(getComputedStyle(el).fontSize) || 11, n = 0;
      while (el.scrollWidth > el.clientWidth + .5 && taille > 7 && n++ < 30) { taille -= .25; el.style.fontSize = taille + 'px'; }
    });
  }
  /* V3.22.0 — « BROCÉLIANDE » toujours sur une seule ligne dans le bandeau du dossard :
     si le mot déborde (police, écran, zoom), sa taille est réduite juste ce qu'il faut. */
  function ajusterDossard() {
    document.querySelectorAll('.stage-dossard .sd-top').forEach(el => {
      el.style.fontSize = '';
      let taille = parseFloat(getComputedStyle(el).fontSize) || 9, n = 0;
      while (el.scrollWidth > el.clientWidth + .5 && taille > 5 && n++ < 30) { taille -= .25; el.style.fontSize = taille + 'px'; }
    });
  }

  /* ---------- Installation en appli ---------- */
  function initInstall() {
    const btn = $('#btnInstall');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    if (standalone) return;
    if (ios) btn.hidden = false;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; btn.hidden = false; });
    addEventListener('appinstalled', () => { btn.hidden = true; deferredInstall = null; toast(t('installe')); });
    btn.addEventListener('click', async () => {
      if (deferredInstall) {
        deferredInstall.prompt();
        try { const r = await deferredInstall.userChoice; if (r.outcome === 'accepted') btn.hidden = true; } catch (e) {}
        deferredInstall = null;
      } else { $('#iosModal').hidden = false; }
    });
    const closeModal = () => { $('#iosModal').hidden = true; };
    $('#iosClose').addEventListener('click', closeModal);
    $('#iosModal').addEventListener('click', e => { if (e.target.id === 'iosModal') closeModal(); });
  }

  /* ---------- Navigation (pastilles sur mobile) ---------- */
  function renderNav() {
    $('#navLinks').innerHTML = DATA.etapes.map((e, i) => {
      const open = isOpen(e), nv = statut(e) === 'nouveau';
      return `<a href="#${esc(e.id)}" class="${open ? '' : 'locked'}${nv ? ' nouveau' : ''}" title="${esc(e.titre)}" aria-label="${i + 1}. ${esc(e.titre)}${nv ? ' — ' + esc(t('nouveau')) : ''}">` +
        `<span class="nl-num" aria-hidden="true">${open ? i + 1 : '🔒'}</span><span class="nl-txt">${open ? '' : '🔒 '}${esc(e.titre)}</span>` +
        `${nv ? `<span class="badge nl-badge" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}</a>`;
    }).join('') +
      (hasGalerie() ? `<a href="#galerie" class="nl-gal" title="${esc(t('galerie'))}" aria-label="${esc(t('galerie'))}"><span class="nl-num" aria-hidden="true">📷</span><span class="nl-txt">${esc(t('galerie'))}</span></a>` : '');
  }
  let spy = null;
  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    if (spy) spy.disconnect();
    const links = [...document.querySelectorAll('#navLinks a')];
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('current', a.getAttribute('href') === '#' + en.target.id));
        const a = links.find(l => l.classList.contains('current')), box = $('#navLinks');
        if (a && box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2, behavior: 'smooth' });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spy = io;
    document.querySelectorAll('#programme, #parcours, .stage, #galerie').forEach(s => io.observe(s));
  }

  /* ---------- Progression ---------- */
  const mapStages = () => DATA ? DATA.etapes.slice(0, Math.max(1, Number(C.parchmentMap?.limit) || 5)) : [];
  function renderProgress() {
    const stages = mapStages(), total = stages.length, open = stages.filter(isOpen);
    const last = open[open.length - 1];
    const maxKm = Math.max(...stages.map(e => Number(e.km) || 0), 1);
    const pct = total ? Math.round(((last ? Number(last.km) || 0 : 0) / maxKm) * 100) : 0;
    setTimeout(() => $('#progressFill').style.width = Math.max(pct, open.length ? 6 : 0) + '%', 300);
    /* V3.17.0 — « km X » dans son propre bloc : passe sous « … débloqués · » sur mobile (style.css). */
    const pt = $('#progressText'), km = last ? [kmTxt(last), dplusTxt(last)].filter(Boolean).join(' · ') : '';
    pt.textContent = t('progress', { n: open.length, t: total }) + (km ? ' · ' : '');
    if (km) { const s = document.createElement('span'); s.className = 'progress-km'; s.textContent = km; pt.appendChild(s); }
  }

  /* ---------- Carte parchemin : cinq étapes issues du Sheet ---------- */
  function parchmentPosition(e, i) {
    const fallback = C.parchmentMap?.positions?.[i] || { x: 50, y: 50 };
    const clamp = (v, def) => Math.min(96, Math.max(4, num(v) ?? def));
    return { x: clamp(e.carte_x, fallback.x), y: clamp(e.carte_y, fallback.y) };
  }

  function renderPanel() {
    $('#cpPanel').innerHTML = mapStages().map((e, i) => {
      const st = statut(e);
      return `<button type="button" class="cp ${st === 'verrouille' ? 'locked' : ''}${st === 'nouveau' ? ' is-new' : ''}" data-map-stage="${esc(e.id)}">
        <span class="cp-num">${i + 1}</span>${st === 'nouveau' ? `<span class="badge badge-coin" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}
        <span><span class="cp-title">${esc(e.titre)} ${st === 'nouveau' ? `<span class="badge badge-inline">${esc(t('nouveau'))}</span>` : ''}</span>
        <span class="cp-meta">${[e.cp, e.lieu, kmTxt(e)].filter(Boolean).map(esc).concat(dplusTxt(e) ? [`<span class="dplus">${esc(dplusTxt(e))}</span>`] : []).join('\u00A0· ')}</span></span>
      </button>`;
    }).join('');
    updateMobileStageWindow(true);
  }

  /* Mobile V3.8 : les cinq étapes restent visibles. La sélection est portée
     directement par la liste et synchronisée avec les pastilles de la carte. */
  function updateMobileStageWindow() {
    const panel = $('#cpPanel'); if (!panel) return;
    panel.classList.remove('is-rolling');
    panel.style.removeProperty('--mobile-stage-start');
    panel.querySelectorAll('.cp').forEach(button => {
      button.removeAttribute('aria-hidden');
      button.removeAttribute('tabindex');
    });
  }

  function renderParchmentMap() {
    const stages = mapStages();
    $('#mapMarkers').innerHTML = stages.map((e, i) => {
      const st = statut(e), locked = st === 'verrouille', p = parchmentPosition(e, i);
      return `<button type="button" class="map-pin ${locked ? 'locked' : st}${p.y < 30 ? ' label-bas' : ''}" style="--map-x:${p.x}%;--map-y:${p.y}%" data-map-stage="${esc(e.id)}" aria-label="${i + 1}. ${esc(e.titre)} — ${esc(e.lieu || '')}">
        <span class="map-pin-core" aria-hidden="true">${i + 1}</span>
        <span class="map-pin-label">${esc(e.titre)}</span>
      </button>`;
    }).join('');
    const selected = stages.find(e => e.id === selectedMapStage) || stages[0];
    if (selected) selectStage(selected.id, false, true);
  }

  function selectStage(id, fly, silent) {
    const e = DATA.etapes.find(x => x.id === id); if (!e) return;
    selectedMapStage = id;
    document.querySelectorAll('[data-map-stage]').forEach(b => {
      const active = b.dataset.mapStage === id;
      b.classList.toggle('active', active);
      if (b.classList.contains('cp')) b.setAttribute('aria-pressed', String(active));
    });
    if (silent) return;
    if (!isOpen(e)) toast(`🔒 ${e.titre} — ${e.indice || t('bientot')}`);
  }

  function announceNew() {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    const fresh = DATA.etapes.filter(e => statut(e) === 'nouveau' && !seen.includes(e.id));
    if (fresh.length) {
      const e = fresh[fresh.length - 1];
      setTimeout(() => toast(t('toast_new', { t: e.titre }), 5000), 1200);
      coachEvent('deblocage', { id: e.id, t: e.titre });
      if (mapStages().some(x => x.id === e.id)) selectStage(e.id, false, true);
    }
    localStorage.setItem(SEEN_KEY, JSON.stringify(DATA.etapes.filter(isOpen).map(e => e.id)));
  }
  /* ---------- Sections ---------- */
  function photosHtml(key) { const p = photos(key); return p.length ? `<div class="stage-photos">${p.map(u => imgTag(u)).join('')}</div>` : ''; }
  function linkHtml(e) { return e.lien_url ? `<p><a class="btn btn-ghost" href="${esc(e.lien_url)}" target="_blank" rel="noopener">${esc(e.lien_libelle || t('en_savoir'))} →</a></p>` : ''; }
  const formOff = () => C.apiUrl ? '' : `<p class="form-off">${esc(t('demo'))}</p>`;

  /* ---------- Formulaires dynamiques (onglet « Questions » du Sheet) ---------- */
  const DEMI = ['texte', 'email', 'telephone', 'nombre', 'date', 'liste'];
  const formulaires = () => (DATA.formulaires && Object.keys(DATA.formulaires).length) ? DATA.formulaires : (C.demo.formulaires || {});
  const vide = v => v == null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === '');
  const choixMultiple = q => q.type === 'cases' || (q.type === 'pastilles' && norm(q.mode_selection) === 'multiple');

  /* « presence=Oui », « presence!=Non », « besoin=A|B » */
  function condOk(si, rep) {
    if (!si) return true;
    const m = String(si).match(/^\s*([\w-]+)\s*(!=|=)\s*(.*)$/);
    if (!m) return true;
    const vals = m[3].split('|').map(s => norm(s)), v = rep[m[1]];
    const has = Array.isArray(v) ? v.some(x => vals.includes(norm(x))) : vals.includes(norm(v));
    return m[2] === '=' ? has : !has;
  }

  function champHtml(q, form) {
    const id = `f-${form}-${q.id}`, req = q.obligatoire ? ' <span class="req" aria-hidden="true">*</span>' : '';
    const nm = esc(q.id), ph = q.aide ? ` placeholder="${esc(q.aide)}"` : '', rq = q.obligatoire ? ' aria-required="true"' : '';
    const def = q.defaut != null && q.defaut !== '' ? String(q.defaut) : '';
    const lab = `<label for="${id}">${esc(q.question)}${req}</label>`;
    const opts = q.options || [];
    let inner;
    switch (q.type) {
      case 'texte_long': inner = lab + `<textarea id="${id}" name="${nm}" maxlength="1000"${ph}${rq}>${esc(def)}</textarea>`; break;
      case 'email': inner = lab + `<input id="${id}" name="${nm}" type="email" maxlength="120" autocomplete="email" value="${esc(def)}"${ph}${rq}>`; break;
      case 'telephone': inner = lab + `<input id="${id}" name="${nm}" type="tel" maxlength="30" autocomplete="tel" value="${esc(def)}"${ph}${rq}>`; break;
      case 'nombre': inner = lab + `<input id="${id}" name="${nm}" type="number" inputmode="numeric" min="${q.min}" max="${q.max}" step="1" value="${esc(def)}"${ph}${rq}>`; break;
      case 'date': inner = lab + `<input id="${id}" name="${nm}" type="date" value="${esc(def)}"${rq}>`; break;
      case 'liste': inner = lab + `<select id="${id}" name="${nm}"${rq}><option value="">${esc(t('choisir'))}</option>` +
        opts.map(o => `<option value="${esc(o.v)}"${norm(o.v) === norm(def) ? ' selected' : ''}>${esc(o.l)}</option>`).join('') + '</select>'; break;
      case 'choix': case 'ouinon': case 'cases': case 'pastilles': {
        const multi = choixMultiple(q), pastilles = q.type === 'pastilles';
        const list = q.type === 'ouinon' && !opts.length ? [{ v: 'Oui', l: t('oui') }, { v: 'Non', l: t('non') }] : opts;
        const defs = def.split(';').map(norm);
        inner = `<fieldset class="choice-set${pastilles ? ' pills-set' : ''}"><legend>${esc(q.question)}${req}</legend>${q.aide ? `<p class="q-aide">${esc(q.aide)}</p>` : ''}<div class="choice${pastilles ? ` pills pills-${multi ? 'multi' : 'single'}` : ''}"${pastilles && !multi ? ' role="radiogroup"' : ''}>` +
          list.map(o => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${nm}" value="${esc(o.v)}"${defs.includes(norm(o.v)) && def ? ' checked' : ''}${rq}><span class="opt">${esc(o.l)}</span></label>`).join('') +
          '</div></fieldset>';
        break;
      }
      default: inner = lab + `<input id="${id}" name="${nm}" type="text" maxlength="200" value="${esc(def)}"${ph}${rq}>`;
    }
    return `<div class="q" data-q="${nm}" data-type="${esc(q.type)}"${q.si ? ` data-si="${esc(q.si)}"` : ''}>${inner}</div>`;
  }

  function formHtml(form) {
    const qs = formulaires()[form] || [];
    if (!qs.length) return '';
    const lim = DATA.parametres.date_limite_reponse;
    const intro = form === 'presence' && lim && !String(lim).includes('[') ? `<div class="form-deadline" role="note">
      <span class="form-deadline-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" fill="none" stroke="#d8c3a5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v4M17 3v4M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Z"/></svg></span><span class="form-deadline-text">
      <span class="form-deadline-label">${esc(t('deadline_label'))}</span><strong class="form-deadline-date">${esc(t('deadline_date', { d: lim }))}</strong></span></div>` : '';
    return `<form class="form" data-type="${esc(form)}" novalidate>${intro}
      <div class="form-grid">${qs.map(q => champHtml(q, form)).join('')}</div>
      <p class="form-legende"><span class="req">*</span> ${esc(t('requis'))}</p>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn-gold" type="submit">${esc(t(form === 'presence' ? 'f_valider' : 'f_envoyer'))}</button>
      <p class="form-deja" hidden>${esc(t('deja_repondu'))}</p>
      <p class="form-msg" aria-live="polite"></p>${formOff()}
    </form>`;
  }

  function lireReponses(f) {
    const fd = new FormData(f), qs = formulaires()[f.dataset.type] || [], rep = {};
    qs.forEach(q => { rep[q.id] = choixMultiple(q) ? fd.getAll(q.id) : (fd.get(q.id) ?? ''); });
    return rep;
  }

  /* Affiche / masque les questions conditionnelles + mise en page 2 colonnes */
  function majConditions(f) {
    const rep = lireReponses(f);
    let run = [];
    const flush = () => { run.forEach((el, i) => el.classList.toggle('q-pleine', run.length % 2 === 1 && i === run.length - 1)); run = []; };
    f.querySelectorAll('.q').forEach(el => {
      const ok = condOk(el.dataset.si, rep);
      el.hidden = !ok;
      el.querySelectorAll('input,select,textarea').forEach(i => { i.disabled = !ok; });
      if (!ok) return;
      if (DEMI.includes(el.dataset.type)) { el.classList.remove('q-pleine'); run.push(el); }
      else { el.classList.add('q-pleine'); flush(); }
    });
    flush();
    majPret(f);
  }
  /* V3.18.0 — bouton d'envoi mis en lumière dès que toutes les réponses obligatoires sont renseignées. */
  function majPret(f) {
    const btn = f.querySelector('button[type=submit]'); if (!btn) return;
    const qs = formulaires()[f.dataset.type] || [], rep = lireReponses(f);
    const ok = qs.length > 0 && qs.every(q => !q.obligatoire || !condOk(q.si, rep) || !vide(rep[q.id]));
    btn.classList.toggle('pret', ok);
  }
  function initForms() {
    document.querySelectorAll('form.form').forEach(f => {
      majConditions(f);
      f.addEventListener('change', () => majConditions(f));
      f.addEventListener('input', ev => { ev.target.closest('.q')?.classList.remove('q-err'); majPret(f); });
      f.addEventListener('submit', submitForm);
    });
  }

  function hebergementsHtml() {
    const h = DATA.hebergements.filter(x => x.nom && norm(x.visible) !== 'non');
    if (!h.length) return '';
    return `<div class="rows">${h.map(x => `<article class="row">
      <div class="row-id">${x.type ? `<span class="tag">${esc(x.type)}</span>` : ''}<h3>${esc(x.nom)}</h3>
        ${[x.distance, x.prix].filter(Boolean).length ? `<span class="meta">${[x.distance, x.prix].filter(Boolean).map(esc).join(' · ')}</span>` : ''}</div>
      <p class="row-desc">${x.description ? esc(x.description) : ''}</p>
      ${x.lien ? `<a class="row-lien" href="${esc(x.lien)}" target="_blank" rel="noopener">${esc(t('voir_reserver'))}</a>` : '<span></span>'}
    </article>`).join('')}</div>`;
  }
  function programmeData() {
    const sheet = (DATA.programme || []).filter(x => x && x.titre && !String(x.titre).includes('[à compléter]'));
    const base = sheet.length ? sheet : ((I18N[LANG] && I18N[LANG].programme_items) || I18N.fr.programme_items || []);
    /* V3.20.0 — 7e étape fixe : le lieu du mariage, avec lien vers l'itinéraire. */
    const L = C.programmeLieu || {};
    if (L.actif === false || !L.lien) return base;
    return base.concat([{ titre: t('lieu_titre'), description: t('lieu_desc'), lieuLien: L.lien }]);
  }
  function programmeEntryHtml(x, i) {
     const time = x.heure ? `<span class="programme-time">${esc(x.heure)}</span>` : '';
     const symbols = ['✦', '☀', '✓', '♥', '♫', '☕', '⌖'];
     const number = String(i + 1).padStart(2, '0');
     return `<article class="programme-entry programme-entry-${i + 1}${x.lieuLien ? ' programme-entry-lieu' : ''}" style="--programme-order:${i}">
       <span class="programme-marker" aria-hidden="true"><span class="programme-symbol">${symbols[i] || '✦'}</span><small>${number}</small></span>
       <div class="programme-entry-copy">${time}<h3>${esc(x.titre)}</h3>${x.lieu ? `<p class="programme-place">⌖ ${esc(x.lieu)}</p>` : ''}<div class="programme-description">${md(x.description || '')}</div>${x.lieuLien ? `<a class="programme-lieu-btn" href="${esc(x.lieuLien)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t('lieu_aria'))}"><span class="pl-ico" aria-hidden="true">🧭</span>${esc(t('lieu_btn'))}<span aria-hidden="true">→</span></a>` : ''}</div>
     </article>`;
   }
  function renderProgrammeIntro() {
    const list = programmeData(), split = Math.ceil(list.length / 2);
    $('#programmeCol1').innerHTML = list.slice(0, split).map((x, i) => programmeEntryHtml(x, i)).join('');
    $('#programmeCol2').innerHTML = list.slice(split).map((x, i) => programmeEntryHtml(x, i + split)).join('');
  }
  function renderMemoryRibbon() {
    const own = photos('bandeau');
    const box = $('#souvenirs');
    if (!box) return;
    box.hidden = !own.length;
    $('#memoryRibbonTrack').innerHTML = own.length ? stripTrack(own) : '';
  }

  function programmeHtml() {
    const p = DATA.programme.filter(x => x.titre);
    if (!p.length) return '';
    return `<ol class="timeline">${p.map(x => `<li><div class="tl-time">${esc(x.heure)}</div>
      <div class="tl-title">${esc(x.titre)}</div>${x.lieu ? `<div class="tl-place">📍 ${esc(x.lieu)}</div>` : ''}
      ${x.description ? `<div>${esc(x.description)}</div>` : ''}</li>`).join('')}</ol>`;
  }

  const stagePageNav = () => "";
  const ROMAN_CHAPTERS = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  const chapterLabel = number => `${t('chapter')} ${ROMAN_CHAPTERS[number - 1] || number}`;

  function renderSections() {
    $('#sections').innerHTML = DATA.etapes.map((e, i) => {
      const st = statut(e), locked = st === 'verrouille';
      let body;
      if (locked) {
        body = `<div><div class="lock-ico">🔒</div><strong>${esc(t('verrouille'))}</strong><br>${esc(e.indice || t('bientot'))}</div>`;
      } else {
        body = md(e.contenu || '');
        const ty = norm(e.type);
        if (ty === 'presence') body += formHtml('presence');
        if (ty === 'hebergement') body += hebergementsHtml() + stripHtml(photos('hebergement')) + formHtml('hebergement');
        if (ty.startsWith('formulaire')) body += formHtml(ty.split(':')[1]?.trim() || '');
        if (ty === 'plan') body += photosHtml('plan');
        if (ty === 'programme') body += programmeHtml();
        body += photosHtml(e.id) + linkHtml(e);
      }
      return `<section class="stage ${locked ? 'locked' : ''}${st === 'nouveau' ? ' is-new' : ''}" id="${esc(e.id)}">
        <header class="stage-head">
          <div class="stage-title-block">
            <span class="eyebrow stage-chapter">${esc(chapterLabel(i + 3))}</span>
            <h2>${esc(e.titre)}</h2>
            ${e.sous_titre ? `<p class="stage-sub">${esc(e.sous_titre)}</p>` : ''}
            <div class="stage-cp">${[e.cp, e.lieu, kmTxt(e)].filter(Boolean).map(esc).concat(dplusTxt(e) ? [`<span class="dplus">${esc(dplusTxt(e))}</span>`] : []).join('\u00A0· ')}</div>
          </div>
          ${st === 'nouveau' ? `<span class="badge badge-coin" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}
        </header>
        ${st === 'nouveau' ? `<span class="badge stage-new badge-inline">${esc(t('nouveau'))}</span>` : ''}
        <div class="stage-body">${body}</div>
        ${stagePageNav(i)}
      </section>`;
    }).join('');
    initForms();
    majDossardSection();
    majTamponsSections();
  }

  function hasGalerie() { return photos('galerie').length > 0; }
  function renderGalerie() {
    if (!hasGalerie()) return;
    $('#galerie').hidden = false;
    $('#galerieGrid').innerHTML = photos('galerie').map(u => imgTag(u)).join('');
  }

  /* ---------- Envoi des formulaires ---------- */
  async function submitForm(ev) {
    ev.preventDefault();
    const f = ev.currentTarget, msg = f.querySelector('.form-msg'), btn = f.querySelector('button[type=submit]');
    const form = f.dataset.type, qs = formulaires()[form] || [];
    const label = btn.textContent;
    msg.className = 'form-msg';
    f.querySelectorAll('.q-err').forEach(el => el.classList.remove('q-err'));
    const rep = lireReponses(f), envoi = {};
    const err = (txt, q) => {
      msg.textContent = txt; msg.classList.add('err');
      const el = q && f.querySelector(`.q[data-q="${CSS.escape(q.id)}"]`);
      if (el) { el.classList.add('q-err'); el.querySelector('input,select,textarea')?.focus(); }
    };
    for (const q of qs) {
      if (!condOk(q.si, rep)) continue;               // question masquée : ignorée
      let v = rep[q.id];
      if (q.obligatoire && vide(v)) return err(t('e_requis', { q: q.question }), q);
      if (vide(v)) { envoi[q.id] = choixMultiple(q) ? [] : ''; continue; }
      if (q.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return err(t('e_email'), q);
      if (q.type === 'nombre') {
        const n = Number(v);
        if (!Number.isFinite(n) || n < q.min || n > q.max) return err(t('e_nombre', { q: q.question, min: q.min, max: q.max }), q);
        v = Math.round(n);
      }
      envoi[q.id] = v;
    }
    if (!C.apiUrl) return err(t('e_demo'));
    btn.disabled = true; btn.textContent = t('envoi');
    try {
        const deja = formsFaits()[form];
        const jeton = deja && deja.j && !String(deja.j).startsWith('d:') ? deja.j : nouveauJeton();   // même appareil = même jeton
        const body = { type: form, langue: LANG, jeton, website: new FormData(f).get('website') || '', reponses: envoi };
      const r = await fetch(C.apiUrl, { method: 'POST', body: JSON.stringify(body) });
      const res = await r.json();
      if (!res.ok) throw new Error(res.error || 'Erreur');
        f.reset(); majConditions(f);
        /* Mémoire de l'appareil : réponses courtes (choix) pour les déblocages conditionnels */
        const courtes = {};
        qs.forEach(q => { if (['choix', 'ouinon', 'liste', 'cases', 'pastilles'].includes(q.type) && envoi[q.id] !== undefined) courtes[q.id] = envoi[q.id]; });
        marquerForm(form, jeton, courtes);
        let texte;
        if (form === 'presence' && res.dossard) {
          const d = { num: res.dossard, nom: String(envoi.nom || '').trim(), j: jeton };
          localStorage.setItem(DOSSARD_KEY, JSON.stringify(d)); showDossard(d);
          texte = t('ok_dossard', { n: String(res.dossard).padStart(3, '0') });
          toast(t('toast_dossard'), 5000);
          coachEvent('dossard', { n: res.dossard });
        } else {
          if (form === 'presence') { localStorage.removeItem(DOSSARD_KEY); hideDossard(); }   // réponse « Non » : pas de dossard
          texte = form === 'hebergement' ? t('ok') + ' ' + t('ok_matos') : t('ok');
          if (form === 'hebergement') coachEvent('hebergement');          // V3.28.0 — confirmation par Merlin
        }
          msg.textContent = texte; msg.classList.add('ok');
          majTamponsSections();
        /* Une section dépend de ce formulaire ? On la débloque tout de suite */
        if (RAW && rerenderSiDeblocage()) {
          const nf = document.querySelector(`form.form[data-type="${CSS.escape(form)}"] .form-msg`);
          if (nf) { nf.textContent = texte; nf.className = 'form-msg ok'; }
        }
    } catch (e) {
      err(String(e.message || '').startsWith('requis:') ? t('e_requis', { q: e.message.slice(7) }) : t('e_envoi'));
    } finally { btn.disabled = false; btn.textContent = label; }
  }

  /* ---------- Visionneuse : flèches, clavier, glisser du doigt ---------- */
  let lbList = [], lbIdx = 0;
  function lbShow(i) {
    if (!lbList.length) return;
    lbIdx = (i + lbList.length) % lbList.length;
    $('#lbImg').src = sized(lbList[lbIdx], 2400);
    const multi = lbList.length > 1;
    $('#lbPrev').hidden = !multi; $('#lbNext').hidden = !multi;
    $('#lbCount').textContent = multi ? `${lbIdx + 1} / ${lbList.length}` : '';
    if (multi) [lbIdx - 1, lbIdx + 1].forEach(k => { const im = new Image(); im.src = sized(lbList[(k + lbList.length) % lbList.length], 2400); });
  }
  function initLightbox() {
    document.addEventListener('click', e => {
      const img = e.target.closest('img[data-zoom]'); if (!img) return;
      const zone = img.closest('.strip-track, .stage-photos, .grid') || img.parentElement;
      const full = el => el.dataset.full || el.src;
      lbList = [...new Set([...zone.querySelectorAll('img[data-zoom]')].map(full))];   // bandeaux : photos dédoublonnées
      $('#lightbox').hidden = false; document.body.style.overflow = 'hidden';
      lbShow(Math.max(0, lbList.indexOf(full(img))));
    });
    const closeLb = () => { $('#lightbox').hidden = true; $('#lbImg').src = ''; document.body.style.overflow = ''; };
    $('#lbClose').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', ev => { ev.stopPropagation(); lbShow(lbIdx - 1); });
    $('#lbNext').addEventListener('click', ev => { ev.stopPropagation(); lbShow(lbIdx + 1); });
    $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') closeLb(); });
    addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (!$('#lightbox').hidden) closeLb(); $('#iosModal').hidden = true; }
      if ($('#lightbox').hidden) return;
      if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    });
    let x0 = null, y0 = null;
    $('#lightbox').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    $('#lightbox').addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------- Navigation interne sans « #ancre » dans l'adresse ---------- */
  function goTo(id) {
     if (id === 'bookCover') { window.BroceliandeCover?.reopen(); return; }
     if (id === 'top') return scrollTo({ top: 0, behavior: 'smooth' });
     const target = document.getElementById(id); if (!target) return;
     const navHeight = document.getElementById('nav')?.getBoundingClientRect().height || 0;
     const breathingRoom = matchMedia('(max-width:600px)').matches ? 10 : 18;
     const top = Math.max(0, target.getBoundingClientRect().top + scrollY - navHeight - breathingRoom);
     scrollTo({ top, behavior: 'smooth' });
   }
  function initAnchors() {
    document.addEventListener('click', ev => {
      const coverButton = ev.target.closest('[data-book-cover]');
      if (coverButton) { ev.preventDefault(); window.BroceliandeCover?.reopen(); return; }
      const a = ev.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href').slice(1); if (!id) return;
      ev.preventDefault(); goTo(id);
    });
  }

  /* ---------- Rendu complet (rejouable sans doublon) ---------- */
  const formulaireEnCours = () => [...document.querySelectorAll('form.form')].some(f =>
    [...f.elements].some(el => (el.type === 'radio' || el.type === 'checkbox') ? el.checked !== el.defaultChecked
      : (el.name && el.name !== 'website' && 'defaultValue' in el && el.value !== el.defaultValue)));
    function renderAll(d, maj, force) {
      const sig = JSON.stringify(d);
      if (sig === DATA_SIG && !force) return false;
      if (maj && formulaireEnCours()) return false;    // l'invité remplit un formulaire : on ne touche à rien
      RAW = d; DATA_SIG = sig; DATA = prepare(JSON.parse(sig));
    renderCoverSettings(); renderHero(); renderProgrammeIntro(); renderMemoryRibbon(); renderNav(); renderProgress(); renderPanel(); renderParchmentMap(); renderSections(); renderGalerie(); initScrollSpy(); initStrips();
    appliquerCorrectionsPage(false);
    motsComposesInsecables(); emojisDroits(); appliquerTypographieStudio(); ajusterLignes(); ajusterInscriptionCouverturePc();
    document.body.classList.remove('chargement');
    return true;
  }

    /* Re-calcule les déblocages personnels ; re-dessine seulement si quelque chose change */
    function rerenderSiDeblocage() {
      const avant = DATA.etapes.map(e => e.id + ':' + statut(e)).join('|');
      const apres = prepare(JSON.parse(JSON.stringify(RAW))).etapes.map(e => e.id + ':' + statut(e)).join('|');
      if (avant === apres) return false;
      renderAll(RAW, false, true);
      setTimeout(announceNew, 1800);
      return true;
    }

    /* Vérifie auprès du Sheet que les réponses mémorisées sur l'appareil existent encore
       (réponses effacées dans le Sheet → dossard et déblocages retirés de l'appareil) */
    async function verifierMemoire() {
      if (!C.apiUrl) return;
      const f = formsFaits(), dos = lireJSON(DOSSARD_KEY, null), q = {};
      Object.keys(f).forEach(k => { if (f[k] && f[k].j) q[k] = f[k].j; });
      if (dos && !q.presence) q.presence = dos.j || ('d:' + dos.num + ':' + (dos.nom || ''));   // dossard d'avant la V1.9
      if (!Object.keys(q).length) return;
      try {
        const r = await fetch(C.apiUrl + (C.apiUrl.includes('?') ? '&' : '?') + 'action=verif&j=' + encodeURIComponent(JSON.stringify(q)) + '&t=' + Date.now());
        const res = await r.json();
        if (!res || res.ok !== true || !res.forms) return;          // pas de réponse fiable : on ne touche à rien
        const ff = formsFaits();
        Object.keys(q).forEach(k => {
          if (res.forms[k] === false) delete ff[k];
          else if (res.forms[k] === true && !ff[k]) ff[k] = { j: q[k], r: k === 'presence' ? { presence: 'Oui' } : {} };
        });
        localStorage.setItem(FORMS_KEY, JSON.stringify(ff));
        majTamponsSections();
        if (res.dossard && res.dossard.num) {
          const d = { num: res.dossard.num, nom: res.dossard.nom || (dos && dos.nom) || '', j: ff.presence && ff.presence.j };
          localStorage.setItem(DOSSARD_KEY, JSON.stringify(d)); showDossard(d);
        } else { localStorage.removeItem(DOSSARD_KEY); hideDossard(); }
        if (RAW) rerenderSiDeblocage();
      } catch (e) {}
    }

    /* ---------- Démarrage ---------- */
  /* ---------- Coach Merlin : AUCUN fichier Coach chargé au démarrage ----------
     Le module (assets/coach/coach.js + coach.webp) n'est téléchargé qu'au moment
     de la 1re apparition (25-50 s après l'ouverture, navigateur au repos) ou après une action de l'invité. */
  const T0 = performance.now();
  let coachProm = null, coachPlanifie = false, coachPending = null;
  function coachCfg() {
    const p = (DATA && DATA.parametres) || {}, d = C.coach || {};
    const v = (k, def) => { const n = num(p['coach_' + k]); return n === null ? def : n; };
    const b = (k, def) => { const x = norm(p['coach_' + k]); return x ? ['oui', '1', 'true', 'vrai', 'yes', 'si'].includes(x) : def; };
    return { active: b('active', d.active !== false), mobile: b('mobile', d.mobile !== false), evenements: b('evenements', d.evenements !== false),
      delaiMin: v('delai_min', d.delaiMin ?? 25), delaiMax: v('delai_max', d.delaiMax ?? 50),
      intervalleMin: v('intervalle_min', d.intervalleMin ?? 120), intervalleMax: v('intervalle_max', d.intervalleMax ?? 300),
      maxVisite: v('max_visite', d.maxVisite ?? 3), taillePc: v('taille_pc', d.taillePc ?? 230), tailleMobile: v('taille_mobile', d.tailleMobile ?? 160),
      textePc: typoValeur('coach','pc'), texteTablette: typoValeur('coach','tablette'), texteMobile: typoValeur('coach','mobile') };
  }
  const coachParam = () => new URLSearchParams(location.search).get('coach');
  const coachOff = () => localStorage.getItem('utmb_coach_off') === '1';
  function coachPossible(cfg) {
    if (!cfg.active || coachOff() || coachParam() === '0') return false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!cfg.mobile && matchMedia('(max-width:820px)').matches) return false;
    return true;
  }
  function chargerCoach() {
    if (coachProm) return coachProm;
    coachProm = new Promise((ok, ko) => {
      const s = document.createElement('script'); s.src = 'assets/coach/coach.js?v=' + C.version; s.async = true;
      s.onload = () => {
        if (!window.UTMB_COACH) return ko();
        window.UTMB_COACH.init({ lang: LANG, cfg: coachCfg(), goTo, onToggle: majCoachToggle });
        ok(window.UTMB_COACH);
      };
      s.onerror = () => { coachProm = null; ko(); };
      document.head.appendChild(s);
    });
    return coachProm;
  }
  const auRepos = fn => ('requestIdleCallback' in window) ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 300);
  const alea = (a, b) => (a + Math.random() * Math.max(0, b - a)) * 1000;
  /* V3.15.0 — Coach n'apparaît jamais pendant le prologue de Merlin.
     S'il devait apparaître pendant celui-ci, il attend la fin du prologue + le délai indiqué. */
  function apresPrologue(fn, delaiMs) {
    const P = window.BroceliandePrologue;
    if (!P || !P.enCours()) return fn();
    addEventListener('broceliande:prologue-fin', () => setTimeout(fn, delaiMs || 0), { once: true });
  }
  function planifierCoach() {
    majCoachToggle();
    if (coachParam() === 'demo') {                       // contrôle qualité : les 7 animations à la suite
      setTimeout(() => chargerCoach().then(m => m.demo()).catch(() => {}), 3000);
      return;
    }
    if (coachPlanifie) return;
    const cfg = coachCfg();
    if (!coachPossible(cfg)) return;
    coachPlanifie = true;
    setTimeout(() => apresPrologue(() => auRepos(() => chargerCoach().then(m => {
      if (coachPending) { const p = coachPending; coachPending = null; m.evenement(p.type, p.info); m.start(alea(cfg.intervalleMin, cfg.intervalleMax) / 1000); }
      else m.start();
    }).catch(() => {})), alea(cfg.delaiMin, cfg.delaiMax)), alea(cfg.delaiMin, cfg.delaiMax));
  }
  function coachEvent(type, info) {
    const cfg = coachCfg();
    if (!coachPossible(cfg) || !cfg.evenements) return;
    const age = performance.now() - T0;
    /* Pendant les 15 premières secondes : l'événement attend la 1re apparition programmée (aucun chargement au démarrage) */
    if (age < 15000 && !coachProm) { coachPending = { type, info }; return; }
    apresPrologue(() => auRepos(() => chargerCoach().then(m => m.evenement(type, info)).catch(() => {})), 4000);
  }
  function majCoachToggle() {
    const btn = $('#coachToggle'); if (!btn) return;
    const cfg = coachCfg();
    btn.hidden = !cfg.active || matchMedia('(prefers-reduced-motion: reduce)').matches;
    btn.textContent = t(coachOff() ? 'coach_on' : 'coach_off');
    const emb = $('#coachEmbeter');
    if (emb) { emb.hidden = btn.hidden; emb.textContent = t('coach_embeter'); }
  }
  function initCoachToggle() {
    /* V3.18.0 — « Embêter le coach » : une animation tirée au sort, même si Coach est masqué. */
    const emb = $('#coachEmbeter');
    if (emb) emb.addEventListener('click', () => { chargerCoach().then(m => m.embeter && m.embeter()).catch(() => {}); });
    const btn = $('#coachToggle'); if (!btn) return;
    btn.addEventListener('click', () => {
      if (coachOff()) {
        localStorage.removeItem('utmb_coach_off'); majCoachToggle();
        chargerCoach().then(m => m.coucou()).catch(() => {});
        coachPlanifie = false; planifierCoach();
      } else {
        localStorage.setItem('utmb_coach_off', '1'); majCoachToggle();
        if (window.UTMB_COACH) window.UTMB_COACH.masquer();
      }
    });
  }

  async function start() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const y = sessionStorage.getItem(SCROLL_KEY);
    if (y === null) {                                 // lancement normal : toujours sur l'accueil
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      scrollTo(0, 0);
    }
    applyStaticI18n();
    renderHeroInstant();                              // titres + compte à rebours tout de suite
    initInstall(); initLightbox(); initAnchors(); initCoachToggle();
    const mobileQuery = matchMedia('(max-width:600px)');
    const refreshMobileStageWindow = () => updateMobileStageWindow(false);
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', refreshMobileStageWindow);
    else if (mobileQuery.addListener) mobileQuery.addListener(refreshMobileStageWindow);
    const nav = $('#nav'), upd = () => nav.classList.toggle('scrolled', scrollY > 60);
    addEventListener('scroll', upd, { passive: true }); upd();
    addEventListener('resize', programmerTypographie, { passive: true });
    /* V3.17.0 — Liste → carte : l'étape est sélectionnée sur la carte ; si la carte n'est pas
       entièrement visible (mobile), la page défile jusqu'à elle. Carte → section : la pastille
       est mise en évidence puis la page descend jusqu'à la section (même verrouillée). */
    $('#parcours').addEventListener('click', ev => {
      const stage = ev.target.closest('[data-map-stage]');
      if (stage) {
        const id = stage.dataset.mapStage, reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
        selectStage(id, false, true);
        if (stage.closest('#mapMarkers')) { setTimeout(() => goTo(id), reduit ? 0 : 160); return; }
        const carte = document.getElementById('parchmentMap');
        if (!carte) return;
        const r = carte.getBoundingClientRect(), navH = document.getElementById('nav')?.getBoundingClientRect().height || 0;
        if (r.top >= navH - 2 && r.bottom <= innerHeight + 2) return;            // carte déjà à l'écran (PC)
        setTimeout(() => {
          const marge = (innerHeight - navH - r.height) / 2;                     // carte centrée si elle tient à l'écran
          const top = r.top + scrollY - navH - Math.max(8, marge);
          scrollTo({ top: Math.max(0, top), behavior: reduit ? 'auto' : 'smooth' });
        }, reduit ? 0 : 120);
        return;
      }
      const open = ev.target.closest('[data-map-go]');
      if (open) goTo(open.dataset.mapGo);
    });

    const cache = readCache();                         // permet aussi de corriger immédiatement l'écran d'accès
    if (cache) activerCorrections(cache.corrections || []);
    const frais = fetchData();                        // la requête part tout de suite, même pendant le code d'accès
    frais.then(d => { if (d) activerCorrections(d.corrections || []); }).catch(() => {});
    await gate();
    if (cache) { renderAll(cache); announceNew(); }   // visite suivante : tout s'affiche instantanément
    const d = await frais;
    if (d) { const premier = !DATA; renderAll(d, !premier); if (premier) announceNew(); }
    else if (!DATA) { renderAll(C.demo); announceNew(); }

      if (y !== null) { sessionStorage.removeItem(SCROLL_KEY); setTimeout(() => scrollTo({ top: +y, behavior: 'instant' }), 80); }
      verifierMemoire();
      planifierCoach();
  }
  start();
})();
